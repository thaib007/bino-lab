import { db } from "@/db";
import { users } from "@/db/schema";
import { toPublicUser } from "@/lib/current-user";
import { consumeEmailCode, isValidEmail, normalizeEmail } from "@/lib/email-code";
import { limitedResponse, requestAddress, takeRateLimit } from "@/lib/rate-limit";
import { setSessionCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

function isUniqueViolation(error: unknown) {
  const seen = new Set<unknown>();
  let current: unknown = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    if ("code" in current && (current as { code?: unknown }).code === "23505") return true;
    current = "cause" in current ? (current as { cause?: unknown }).cause : undefined;
  }
  return false;
}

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

    const consumed = await consumeEmailCode("register", email, String(body.code ?? ""));
    if (!consumed.ok) {
      return Response.json({ success: false, error: consumed.error }, { status: consumed.status });
    }
    const payload = consumed.payload;
    if (!payload?.name || !payload.passwordHash) {
      return Response.json({ success: false, error: "The code is incorrect or expired" }, { status: 401 });
    }

    const [created] = await db
      .insert(users)
      .values({
        name: payload.name,
        email,
        passwordHash: payload.passwordHash,
        grade: payload.grade || "Class 10",
        institution: payload.institution || "",
        xp: 0,
        streakDays: 0,
        level: "শিক্ষানবিস বিজ্ঞানী (Junior Apprentice)",
        language: "bn",
        role: "student",
      })
      .returning();

    await setSessionCookie(created.id);
    return Response.json({ success: true, user: toPublicUser(created) });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return Response.json(
        { success: false, error: "An account with this email already exists" },
        { status: 409 },
      );
    }
    console.error("Register failed", error instanceof Error ? error.name : "error");
    return Response.json({ success: false, error: "Could not create the account" }, { status: 500 });
  }
}
