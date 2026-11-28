import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { readSessionUserId } from "@/lib/session";

export async function currentStudent() {
  const userId = await readSessionUserId();
  if (!userId) return null;
  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return rows[0] ?? null;
}

export function toPublicUser<T extends { passwordHash?: string | null }>(user: T) {
  const { passwordHash: _hidden, ...rest } = user;
  return rest;
}

export function loginRequired() {
  return Response.json(
    { success: false, authenticated: false, error: "Login required" },
    { status: 401 },
  );
}
