import { db } from "@/db";
import { ensureAuthSchema } from "@/db/ensure-auth";
import { users } from "@/db/schema";
import { toPublicUser } from "@/lib/current-user";
import { hashPassword } from "@/lib/password";
import { setSessionCookie } from "@/lib/session";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const GRADES = ["Class 9", "Class 10", "Class 11", "Class 12"];

function clean(value: unknown, max: number) {
  return String(value ?? "").trim().slice(0, max);
}

export async function POST(req: Request) {
  try {
    if (!process.env.DATABASE_URL) {
      return Response.json(
        { success: false, error: "DATABASE_URL is not configured" },
        { status: 503 },
      );
    }
    await ensureAuthSchema();
    const body = await req.json();
    const name = clean(body.name, 80);
    const email = clean(body.email, 160).toLowerCase();
    const password = String(body.password ?? "");
    const grade = GRADES.includes(body.grade) ? body.grade : "Class 10";
    const institution = clean(body.institution, 120);

    if (name.length < 2) {
      return Response.json({ success: false, error: "Name is too short" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ success: false, error: "Enter a valid email" }, { status: 400 });
    }
    if (password.length < 8 || password.length > 128) {
      return Response.json(
        { success: false, error: "Password must be 8 to 128 characters" },
        { status: 400 },
      );
    }

    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return Response.json(
        { success: false, error: "An account with this email already exists" },
        { status: 409 },
      );
    }

    const [created] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash: await hashPassword(password),
        grade,
        institution,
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
    console.error("Register failed", error);
    return Response.json({ success: false, error: "Could not create the account" }, { status: 500 });
  }
}
