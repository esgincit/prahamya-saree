import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cooldownRemaining, generateLinkToken, issueAuthToken } from "@/lib/auth-tokens";
import { sendEmail } from "@/lib/email/mailer";
import { getSiteUrl, verificationEmail } from "@/lib/email/templates";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: { name?: string; email?: string; phone?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const phone = String(body.phone ?? "").trim();
  const password = String(body.password ?? "");

  if (name.length < 2) return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters long." }, { status: 400 });
  if (password.length > 72) return NextResponse.json({ error: "Password is too long (maximum 72 characters)." }, { status: 400 });

  const admin = createAdminClient();

  try {
    const { data: existing } = await admin
      .from("profiles")
      .select("id, email, email_verified")
      .eq("email", email)
      .maybeSingle();

    let userId: string;
    let resent = false;

    if (existing) {
      if (existing.email_verified) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please sign in or reset your password.", code: "already_registered" },
          { status: 409 },
        );
      }
      const wait = await cooldownRemaining(existing.id as string, "verify_email");
      if (wait > 0) {
        return NextResponse.json(
          { error: `We just sent you a verification email. Please wait ${wait} seconds before requesting another.`, code: "cooldown", retryAfter: wait },
          { status: 429 },
        );
      }
      // Re-signup before verifying: let the owner of the inbox update their details.
      const { error: updateErr } = await admin.auth.admin.updateUserById(existing.id as string, {
        password,
        email_confirm: false,
        user_metadata: { full_name: name, phone },
      });
      if (updateErr) return NextResponse.json({ error: "We couldn't update your signup details. Please try again." }, { status: 400 });
      await admin.from("profiles").update({ full_name: name, phone, email_verified: false }).eq("id", existing.id);
      userId = existing.id as string;
      resent = true;
    } else {
      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: false,
        user_metadata: { full_name: name, phone },
      });
      if (createErr || !created?.user) {
        const msg = createErr?.message || "Could not create your account.";
        const friendly = /already|registered|exists/i.test(msg)
          ? "An account with this email already exists. Please sign in instead."
          : msg;
        return NextResponse.json({ error: friendly }, { status: 400 });
      }
      userId = created.user.id;
      // Ensure the profile row reflects the signup details and is unverified.
      await admin.from("profiles").upsert(
        { id: userId, email, full_name: name, phone, role: "customer", email_verified: false },
        { onConflict: "id" },
      );
    }

    const raw = generateLinkToken();
    await issueAuthToken({ userId, email, purpose: "verify_email", ttlMinutes: 24 * 60, raw });
    const verifyUrl = `${getSiteUrl()}/verify-email?token=${encodeURIComponent(raw)}`;
    const tpl = verificationEmail({ name, url: verifyUrl, expiresHours: 24 });
    const sent = await sendEmail({ to: email, ...tpl });
    if (!sent.ok) {
      return NextResponse.json(
        { error: "Your account is saved, but we couldn't send the verification email right now. Please try again in a minute." },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        needsVerification: true,
        resent,
        email,
        message: resent
          ? "We've sent a fresh verification link to your email."
          : "Almost there! We've sent a verification link to your email. Please verify it before signing in.",
      },
      { status: resent ? 200 : 201 },
    );
  } catch (err) {
    console.error("[POST /api/auth/signup]", (err as Error).message);
    return NextResponse.json({ error: "Something went wrong while creating your account. Please try again." }, { status: 500 });
  }
}
