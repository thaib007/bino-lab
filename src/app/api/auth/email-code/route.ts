import { db } from "@/db";
import { ensureAuthSchema } from "@/db/ensure-auth";
import { users } from "@/db/schema";
import { clearEmailCode, isValidEmail, issueEmailCode, normalizeEmail } from "@/lib/email-code";
import { mailIsConfigured, sendAuthCode } from "@/lib/mail";
import { hashPassword, verifyPassword } from "@/lib/password";
import { limitedResponse, requestAddress, takeRateLimit } from "@/lib/rate-limit";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const GRADES = ["Class 9", "Class 10", "Class 11", "Class 12"];

function clean(value: unknown, max: number) {
  return String(value ?? "").trim().slice(0, max);
}

export async function POST(req: Request) {
  try {
    const ipLimit = takeRateLimit(`send-ip:${requestAddress(req)}`, 20);
    if (!ipLimit.ok) return limitedResponse(ipLimit.retryAfter);

    if (!process.env.DATABASE_URL) {
      return Response.json(
        { success: false, error: "Accounts are temporarily unavailable" },
        { status: 503 },
      );
    }
    if (!mailIsConfigured()) {
      return Response.json(
        { success: false, error: "Could not send the email right now" },
        { status: 503 },
      );
    }

    await ensureAuthSchema();
    const body = await req.json();
    const purpose = body.purpose === "register" ? "register" : body.purpose === "login" ? "login" : "";
    const email = normalizeEmail(body.email);
    const password = String(body.password ?? "");

    if (!purpose) {
      return Response.json({ success: false, error: "Enter a valid email" }, { status: 400 });
    }
    if (!email) {
      return Response.json({ success: false, error: "Email is required" }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return Response.json({ success: false, error: "Enter a valid email" }, { status: 400 });
    }
    const emailLimit = takeRateLimit(`send-email:${email}`, 5);
    if (!emailLimit.ok) return limitedResponse(emailLimit.retryAfter);
    if (password.length < 8 || password.length > 128) {
      return Response.json(
        { success: false, error: "Password must be 8 to 128 characters" },
        { status: 400 },
      );
    }

    if (purpose === "login") {
      const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
      const user = rows[0];
      if (!user?.passwordHash || !(await verifyPassword(password, user.passwordHash))) {
        return Response.json(
          { success: false, error: "Email or password is incorrect" },
          { status: 401 },
        );
      }
      const issued = await issueEmailCode("login", email, null);
      if (!issued.ok) {
        return Response.json({ success: false, error: issued.error }, { status: issued.status });
      }
      try {
        await sendAuthCode(email, issued.code, "login");
      } catch (error) {
        await clearEmailCode("login", email);
        throw error;
      }
      return Response.json({ success: true, step: "code" });
    }

    const name = clean(body.name, 80);
    const grade = GRADES.includes(body.grade) ? body.grade : "Class 10";
    const institution = clean(body.institution, 120);
    if (name.length < 2) {
      return Response.json({ success: false, error: "Name is too short" }, { status: 400 });
    }
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return Response.json(
        { success: false, error: "An account with this email already exists" },
        { status: 409 },
      );
    }

    const issued = await issueEmailCode("register", email, {
      name,
      passwordHash: await hashPassword(password),
      grade,
      institution,
    });
    if (!issued.ok) {
      return Response.json({ success: false, error: issued.error }, { status: issued.status });
    }
    try {
      await sendAuthCode(email, issued.code, "register");
    } catch (error) {
      await clearEmailCode("register", email);
      throw error;
    }
    return Response.json({ success: true, step: "code" });
  } catch (error) {
    console.error("Could not send email code", error instanceof Error ? error.name : "error");
    return Response.json({ success: false, error: "Could not send the email code" }, { status: 500 });
  }
}
