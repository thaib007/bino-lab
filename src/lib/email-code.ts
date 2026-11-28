import { createHmac, randomInt, timingSafeEqual } from "crypto";
import { getPool } from "@/db";
import { ensureAuthSchema } from "@/db/ensure-auth";

const TEN_MINUTES = 10 * 60 * 1000;
const RESEND_GAP_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

export type CodePurpose = "register" | "login";

export type RegisterPayload = {
  name: string;
  passwordHash: string;
  grade: string;
  institution: string;
};

function authSecret() {
  return process.env.AUTH_SECRET || "bigyanlab-dev-only-change-in-production";
}

function hashCode(purpose: CodePurpose, email: string, code: string) {
  return createHmac("sha256", authSecret()).update(`${purpose}:${email}:${code}`).digest("hex");
}

function codesMatch(given: string, expected: string) {
  const left = Buffer.from(given);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function normalizeEmail(value: unknown) {
  return String(value ?? "").trim().toLowerCase().slice(0, 160);
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function issueEmailCode(
  purpose: CodePurpose,
  email: string,
  payload: RegisterPayload | null,
) {
  await ensureAuthSchema();
  const pool = getPool();
  const recent = await pool.query<{ created_at: Date }>(
    `SELECT created_at FROM email_codes WHERE email = $1 AND purpose = $2 ORDER BY created_at DESC LIMIT 1`,
    [email, purpose],
  );
  const createdAt = recent.rows[0]?.created_at;
  if (createdAt && Date.now() - new Date(createdAt).getTime() < RESEND_GAP_MS) {
    return { ok: false as const, error: "Wait a minute before asking for another code", status: 429 };
  }

  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  await pool.query(`DELETE FROM email_codes WHERE email = $1 AND purpose = $2`, [email, purpose]);
  await pool.query(
    `INSERT INTO email_codes (email, purpose, code_hash, payload, expires_at)
     VALUES ($1, $2, $3, $4::jsonb, $5)`,
    [email, purpose, hashCode(purpose, email, code), payload ? JSON.stringify(payload) : null, new Date(Date.now() + TEN_MINUTES)],
  );
  return { ok: true as const, code };
}

export async function clearEmailCode(purpose: CodePurpose, email: string) {
  await getPool().query(`DELETE FROM email_codes WHERE email = $1 AND purpose = $2`, [email, purpose]);
}

export async function consumeEmailCode(purpose: CodePurpose, email: string, code: string) {
  await ensureAuthSchema();
  const normalized = String(code ?? "").trim();
  if (!/^\d{6}$/.test(normalized)) {
    return { ok: false as const, error: "Enter the 6-digit code from your email", status: 400 };
  }

  const pool = getPool();
  const found = await pool.query<{
    id: number;
    code_hash: string;
    payload: RegisterPayload | string | null;
    attempts: number;
    expires_at: Date;
  }>(
    `SELECT id, code_hash, payload, attempts, expires_at
     FROM email_codes WHERE email = $1 AND purpose = $2
     ORDER BY created_at DESC LIMIT 1`,
    [email, purpose],
  );
  const row = found.rows[0];
  if (!row || new Date(row.expires_at).getTime() < Date.now() || row.attempts >= MAX_ATTEMPTS) {
    if (row) await pool.query(`DELETE FROM email_codes WHERE id = $1`, [row.id]);
    return { ok: false as const, error: "The code is incorrect or expired", status: 401 };
  }

  if (!codesMatch(hashCode(purpose, email, normalized), row.code_hash)) {
    const attempts = row.attempts + 1;
    if (attempts >= MAX_ATTEMPTS) {
      await pool.query(`DELETE FROM email_codes WHERE id = $1`, [row.id]);
    } else {
      await pool.query(`UPDATE email_codes SET attempts = $2 WHERE id = $1`, [row.id, attempts]);
    }
    return { ok: false as const, error: "The code is incorrect or expired", status: 401 };
  }

  await pool.query(`DELETE FROM email_codes WHERE id = $1`, [row.id]);
  const payload =
    typeof row.payload === "string"
      ? (JSON.parse(row.payload) as RegisterPayload)
      : row.payload;
  return { ok: true as const, payload };
}
