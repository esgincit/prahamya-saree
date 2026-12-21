import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cooldownRemaining, generateLinkToken, issueAuthToken } from "@/lib/auth-tokens";
import { sendEmail } from "@/lib/email/mailer";
import { getSiteUrl, verificationEmail } from "@/lib/email/templates";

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

  const generic = { ok: true, message: "If this email needs verification, a fresh link is on its way. Please check your inbox and spam folder." };

  try {
    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("id, full_name, email_verified")
      .eq("email", email)
      .maybeSingle();

    if (!profile || profile.email_verified) return NextResponse.json(generic);

    const wait = await cooldownRemaining(profile.id as string, "verify_email");
    if (wait > 0) {
      return NextResponse.json(
        { error: `Please wait ${wait} seconds before requesting another verification email.`, code: "cooldown", retryAfter: wait },
        { status: 429 },
      );
    }

    const raw = generateLinkToken();
    await issueAuthToken({ userId: profile.id as string, email, purpose: "verify_email", ttlMinutes: 24 * 60, raw });
    const verifyUrl = `${getSiteUrl()}/verify-email?token=${encodeURIComponent(raw)}`;
    const tpl = verificationEmail({ name: (profile.full_name as string) || "Friend", url: verifyUrl, expiresHours: 24 });
    const sent = await sendEmail({ to: email, ...tpl });
    if (!sent.ok) {
      return NextResponse.json({ error: "We couldn't send the verification email right now. Please try again in a minute." }, { status: 502 });
    }
    return NextResponse.json(generic);
  } catch (err) {
    console.error("[POST /api/auth/resend-verification]", (err as Error).message);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
