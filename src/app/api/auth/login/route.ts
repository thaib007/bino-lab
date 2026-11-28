import { db } from "@/db";
import { ensureAuthSchema } from "@/db/ensure-auth";
import { users } from "@/db/schema";
import { toPublicUser } from "@/lib/current-user";
import { verifyPassword } from "@/lib/password";
import { setSessionCookie } from "@/lib/session";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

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
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const user = rows[0];
    if (!user?.passwordHash || !(await verifyPassword(password, user.passwordHash))) {
      return Response.json(
        { success: false, error: "Email or password is incorrect" },
        { status: 401 },
      );
    }
    await setSessionCookie(user.id);
    return Response.json({ success: true, user: toPublicUser(user) });
  } catch (error) {
    console.error("Login failed", error);
    return Response.json({ success: false, error: "Could not sign in" }, { status: 500 });
  }
}
