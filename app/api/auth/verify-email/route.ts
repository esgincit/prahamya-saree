import { NextResponse, after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { consumeAuthToken } from "@/lib/auth-tokens";
import { sendWelcomeNotification } from "@/lib/email/notifications";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { token?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const token = String(body.token ?? "").trim();
  if (!token) return NextResponse.json({ error: "Verification link is missing." }, { status: 400 });

  try {
    const row = await consumeAuthToken("verify_email", token);
    if (!row) {
      return NextResponse.json(
        { error: "This verification link is invalid, expired or has already been used. You can request a fresh link from the sign-in screen." },
        { status: 400 },
      );
    }

    const admin = createAdminClient();
    const { error: confirmErr } = await admin.auth.admin.updateUserById(row.user_id, { email_confirm: true });
    if (confirmErr) {
      console.error("[POST /api/auth/verify-email] confirm:", confirmErr.message);
      return NextResponse.json({ error: "We couldn't verify your email right now. Please try again." }, { status: 500 });
    }

    await admin.from("profiles").update({ email_verified: true }).eq("id", row.user_id);
    const { data: profile } = await admin.from("profiles").select("full_name").eq("id", row.user_id).maybeSingle();
    const name = (profile?.full_name as string) || "Friend";

    // Send a welcome email after responding — verification must not fail if SMTP hiccups.
    after(async () => {
      try {
        await sendWelcomeNotification(row.email, name);
      } catch (err) {
        console.error("[verify-email] welcome email:", (err as Error).message);
      }
    });

    return NextResponse.json({
      ok: true,
      email: row.email,
      message: "Your email is verified. You can sign in to your Prahamya account now.",
    });
  } catch (err) {
    console.error("[POST /api/auth/verify-email]", (err as Error).message);
    return NextResponse.json({ error: "Something went wrong while verifying your email. Please try again." }, { status: 500 });
  }
}
