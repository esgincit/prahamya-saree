import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cooldownRemaining, generateSigninCode, issueAuthToken } from "@/lib/auth-tokens";
import { sendEmail } from "@/lib/email/mailer";
import { signinCodeEmail } from "@/lib/email/templates";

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
    message: "If an account exists for this email, a 6-digit sign-in code is on its way. It expires in 10 minutes.",
  };

  try {
    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("id, full_name, email_verified")
      .eq("email", email)
      .maybeSingle();

    if (!profile) return NextResponse.json(generic);

    if (!profile.email_verified) {
      return NextResponse.json(
        {
          error: "Please verify your email first. Use “Resend verification email” on the sign-in form, then try again.",
          code: "email_unverified",
        },
        { status: 400 },
      );
    }

    const wait = await cooldownRemaining(profile.id as string, "signin_code");
    if (wait > 0) {
      return NextResponse.json(
        { error: `A sign-in code was just sent. Please wait ${wait} seconds before requesting another.`, code: "cooldown", retryAfter: wait },
        { status: 429 },
      );
    }

    const code = generateSigninCode();
    await issueAuthToken({ userId: profile.id as string, email, purpose: "signin_code", ttlMinutes: 10, raw: code });
    const tpl = signinCodeEmail({ name: (profile.full_name as string) || "Friend", code, expiresMinutes: 10 });
    const sent = await sendEmail({ to: email, ...tpl });
    if (!sent.ok) {
      return NextResponse.json({ error: "We couldn't send the sign-in code right now. Please try again or use your password." }, { status: 502 });
    }
    return NextResponse.json(generic);
  } catch (err) {
    console.error("[POST /api/auth/signin-code/request]", (err as Error).message);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
