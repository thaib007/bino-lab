import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "binolab_session";
const FOURTEEN_DAYS = 60 * 60 * 24 * 14;

const DEV_ONLY_SECRET = "binolab-dev-only-change-in-production";
const PUBLIC_PLACEHOLDER = "change-me-to-a-long-random-string";

export function authSecret() {
  const configured = process.env.AUTH_SECRET?.trim() ?? "";
  const strong =
    configured.length >= 32 &&
    configured !== DEV_ONLY_SECRET &&
    configured !== PUBLIC_PLACEHOLDER;
  if (process.env.NODE_ENV === "production") {
    if (!strong) throw new Error("Auth is not configured");
    return configured;
  }
  return strong ? configured : DEV_ONLY_SECRET;
}

function sign(payload: string) {
  return createHmac("sha256", authSecret()).update(payload).digest("base64url");
}

export function createSessionToken(userId: number) {
  const payload = Buffer.from(
    JSON.stringify({ userId, exp: Date.now() + FOURTEEN_DAYS * 1000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function readSessionToken(token: string | undefined | null) {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      userId?: number;
      exp?: number;
    };
    if (!data.userId || !data.exp || data.exp < Date.now()) return null;
    return data.userId;
  } catch {
    return null;
  }
}

export async function readSessionUserId() {
  const jar = await cookies();
  return readSessionToken(jar.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie(userId: number) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, createSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: FOURTEEN_DAYS,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
