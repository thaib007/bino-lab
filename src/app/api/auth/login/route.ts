import { db } from "@/db";
import { users } from "@/db/schema";
import { toPublicUser } from "@/lib/current-user";
import { consumeEmailCode, isValidEmail, normalizeEmail } from "@/lib/email-code";
import { limitedResponse, requestAddress, takeRateLimit } from "@/lib/rate-limit";
import { setSessionCookie } from "@/lib/session";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ipLimit = takeRateLimit(`confirm-ip:${requestAddress(req)}`, 30);
    if (!ipLimit.ok) return limitedResponse(ipLimit.retryAfter);

    if (!process.env.DATABASE_URL) {
      return Response.json(
        { success: false, error: "Accounts are temporarily unavailable" },
        { status: 503 },
      );
    }
    const body = await req.json();
    const email = normalizeEmail(body.email);
    if (!email || !isValidEmail(email)) {
      return Response.json({ success: false, error: "Email is required" }, { status: 400 });
    }
    const emailLimit = takeRateLimit(`confirm-email:${email}`, 10);
    if (!emailLimit.ok) return limitedResponse(emailLimit.retryAfter);

    const consumed = await consumeEmailCode("login", email, String(body.code ?? ""));
    if (!consumed.ok) {
      return Response.json({ success: false, error: consumed.error }, { status: consumed.status });
    }

    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const user = rows[0];
    if (!user?.passwordHash) {
      return Response.json(
        { success: false, error: "Email or password is incorrect" },
        { status: 401 },
      );
    }
    await setSessionCookie(user.id);
    return Response.json({ success: true, user: toPublicUser(user) });
  } catch (error) {
    console.error("Login failed", error instanceof Error ? error.name : "error");
    return Response.json({ success: false, error: "Could not sign in" }, { status: 500 });
  }
}
