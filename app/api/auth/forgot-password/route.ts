import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cooldownRemaining, generateLinkToken, issueAuthToken } from "@/lib/auth-tokens";
import { sendEmail } from "@/lib/email/mailer";
import { getSiteUrl, passwordResetEmail } from "@/lib/email/templates";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: { email?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });

  const generic = {
    ok: true,
    message: "If an account exists for this email, a password reset link is on its way. Please check your inbox and spam folder.",
  };

  try {
    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("id, full_name")
      .eq("email", email)
      .maybeSingle();

    if (!profile) return NextResponse.json(generic);

    const wait = await cooldownRemaining(profile.id as string, "password_reset");
    if (wait > 0) {
      return NextResponse.json(
        { error: `A reset email was just sent. Please wait ${wait} seconds before requesting another.`, code: "cooldown", retryAfter: wait },
        { status: 429 },
      );
    }

    const raw = generateLinkToken();
    await issueAuthToken({ userId: profile.id as string, email, purpose: "password_reset", ttlMinutes: 60, raw });
    const resetUrl = `${getSiteUrl()}/reset-password?token=${encodeURIComponent(raw)}`;
    const tpl = passwordResetEmail({ name: (profile.full_name as string) || "Friend", url: resetUrl, expiresMinutes: 60 });
    const sent = await sendEmail({ to: email, ...tpl });
    if (!sent.ok) {
      return NextResponse.json({ error: "We couldn't send the password reset email right now. Please try again in a minute." }, { status: 502 });
    }
    return NextResponse.json(generic);
  } catch (err) {
    console.error("[POST /api/auth/forgot-password]", (err as Error).message);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
