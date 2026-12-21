import "server-only";
import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { createAdminClient } from "./supabase/admin";

export type AuthTokenPurpose = "verify_email" | "password_reset" | "signin_code";

function signingSecret(): string {
  return process.env.EMAIL_TOKEN_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "prahamya-local-email-token-secret";
}

/** Keyed hash so database contents alone cannot be used to guess codes or links. */
export function hashAuthToken(purpose: AuthTokenPurpose, email: string, raw: string): string {
  // 6-digit codes are low entropy, so they are bound to the account's email.
  // Link tokens carry 256 bits of randomness and can be looked up directly.
  const material =
    purpose === "signin_code"
      ? `signin_code:${email.trim().toLowerCase()}:${raw.trim()}`
      : `${purpose}:${raw.trim()}`;
  return createHmac("sha256", signingSecret()).update(material).digest("hex");
}

export function generateLinkToken(): string {
  return randomBytes(32).toString("hex");
}

export function generateSigninCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export interface IssuedToken {
  id: string;
  raw: string;
  expiresAt: string;
}

/** Creates a fresh one-time token, invalidating earlier unused tokens of the same purpose. */
export async function issueAuthToken(opts: {
  userId: string;
  email: string;
  purpose: AuthTokenPurpose;
  ttlMinutes: number;
  raw?: string;
}): Promise<IssuedToken> {
  const admin = createAdminClient();
  const email = opts.email.trim().toLowerCase();
  const raw = opts.raw ?? generateLinkToken();
  const expiresAt = new Date(Date.now() + opts.ttlMinutes * 60 * 1000).toISOString();

  await admin
    .from("auth_email_tokens")
    .update({ used_at: new Date().toISOString() })
    .eq("user_id", opts.userId)
    .eq("purpose", opts.purpose)
    .is("used_at", null);

  const { data, error } = await admin
    .from("auth_email_tokens")
    .insert({
      user_id: opts.userId,
      email,
      purpose: opts.purpose,
      token_hash: hashAuthToken(opts.purpose, email, raw),
      expires_at: expiresAt,
    })
    .select("id")
    .single();
  if (error) throw new Error(`Could not create ${opts.purpose} token: ${error.message}`);

  return { id: data.id as string, raw, expiresAt };
}

/** Seconds remaining before another token of this purpose may be issued (0 = allowed now). */
export async function cooldownRemaining(userId: string, purpose: AuthTokenPurpose, cooldownSeconds = 45): Promise<number> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("auth_email_tokens")
    .select("created_at")
    .eq("user_id", userId)
    .eq("purpose", purpose)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data?.created_at) return 0;
  const elapsed = Math.floor((Date.now() - new Date(data.created_at as string).getTime()) / 1000);
  return Math.max(0, cooldownSeconds - elapsed);
}

export interface ConsumedToken {
  id: string;
  user_id: string;
  email: string;
  purpose: AuthTokenPurpose;
}

/** Validates and atomically marks a one-time link token as used. */
export async function consumeAuthToken(purpose: AuthTokenPurpose, raw: string): Promise<ConsumedToken | null> {
  if (!raw || raw.length < 16) return null;
  const admin = createAdminClient();
  const tokenHash = hashAuthToken(purpose, "", raw);
  const { data: row, error } = await admin
    .from("auth_email_tokens")
    .select("id")
    .eq("purpose", purpose)
    .eq("token_hash", tokenHash)
    .is("used_at", null)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (error || !row) return null;

  const { data: updated, error: updErr } = await admin
    .from("auth_email_tokens")
    .update({ used_at: new Date().toISOString() })
    .eq("id", row.id)
    .is("used_at", null)
    .select("id, user_id, email, purpose")
    .maybeSingle();
  if (updErr || !updated) return null;
  return updated as ConsumedToken;
}

export type VerifyCodeResult =
  | { ok: true; token: ConsumedToken }
  | { ok: false; reason: "expired" | "locked" | "invalid"; attemptsLeft?: number };

/** Validates a 6-digit passwordless sign-in code with attempt limiting. */
export async function verifySigninCode(opts: { userId: string; email: string; code: string }): Promise<VerifyCodeResult> {
  const admin = createAdminClient();
  const email = opts.email.trim().toLowerCase();
  const { data: row } = await admin
    .from("auth_email_tokens")
    .select("id, user_id, email, purpose, token_hash, attempts, expires_at")
    .eq("user_id", opts.userId)
    .eq("purpose", "signin_code")
    .is("used_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!row) return { ok: false, reason: "expired" };
  if (new Date(row.expires_at as string).getTime() < Date.now()) return { ok: false, reason: "expired" };
  if (Number(row.attempts) >= 5) return { ok: false, reason: "locked" };

  const expected = Buffer.from(hashAuthToken("signin_code", email, opts.code), "hex");
  const stored = Buffer.from(String(row.token_hash), "hex");
  const matches = expected.length === stored.length && timingSafeEqual(expected, stored);

  if (!matches) {
    const attempts = Number(row.attempts) + 1;
    await admin.from("auth_email_tokens").update({ attempts }).eq("id", row.id);
    if (attempts >= 5) return { ok: false, reason: "locked" };
    return { ok: false, reason: "invalid", attemptsLeft: 5 - attempts };
  }

  const { data: updated } = await admin
    .from("auth_email_tokens")
    .update({ used_at: new Date().toISOString(), attempts: Number(row.attempts) + 1 })
    .eq("id", row.id)
    .is("used_at", null)
    .select("id, user_id, email, purpose")
    .maybeSingle();
  if (!updated) return { ok: false, reason: "expired" };
  return { ok: true, token: updated as ConsumedToken };
}
