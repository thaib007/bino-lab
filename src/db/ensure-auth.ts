import { getPool } from "@/db";

let ready: Promise<void> | null = null;

export function ensureAuthSchema() {
  ready ??= getPool()
    .query(`
      CREATE TABLE IF NOT EXISTS users (
        id serial PRIMARY KEY,
        name text NOT NULL,
        email text NOT NULL UNIQUE,
        password_hash text,
        role text DEFAULT 'student',
        grade text DEFAULT 'Class 10',
        institution text DEFAULT '',
        xp integer DEFAULT 0,
        streak_days integer DEFAULT 0,
        level text DEFAULT 'শিক্ষানবিস বিজ্ঞানী (Junior Apprentice)',
        language text DEFAULT 'bn',
        parent_email text,
        teacher_code text,
        created_at timestamp DEFAULT now() NOT NULL,
        updated_at timestamp DEFAULT now() NOT NULL
      );
      ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash text;
      CREATE TABLE IF NOT EXISTS email_codes (
        id serial PRIMARY KEY,
        email text NOT NULL,
        purpose text NOT NULL,
        code_hash text NOT NULL,
        payload jsonb,
        attempts integer DEFAULT 0 NOT NULL,
        expires_at timestamp NOT NULL,
        created_at timestamp DEFAULT now() NOT NULL
      );
      CREATE INDEX IF NOT EXISTS email_codes_lookup ON email_codes (email, purpose, created_at DESC);
    `)
    .then(() => undefined);
  return ready;
}
