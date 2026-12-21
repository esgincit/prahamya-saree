import { NextResponse, after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { consumeAuthToken } from "@/lib/auth-tokens";
import { sendPasswordChangedNotification } from "@/lib/email/notifications";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { token?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const token = String(body.token ?? "").trim();
  const password = String(body.password ?? "");

  if (!token) return NextResponse.json({ error: "Password reset link is missing." }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters long." }, { status: 400 });
  if (password.length > 72) return NextResponse.json({ error: "Password is too long (maximum 72 characters)." }, { status: 400 });

  try {
    const row = await consumeAuthToken("password_reset", token);
    if (!row) {
      return NextResponse.json(
        { error: "This password reset link is invalid, expired or has already been used. Please request a new one." },
        { status: 400 },
      );
    }

    const admin = createAdminClient();
    const { error: updErr } = await admin.auth.admin.updateUserById(row.user_id, { password, email_confirm: true });
    if (updErr) {
      console.error("[POST /api/auth/reset-password] update:", updErr.message);
      return NextResponse.json({ error: "We couldn't update your password right now. Please request a new reset link." }, { status: 500 });
    }

    // Password reset also proves inbox ownership; invalidate any other reset links.
    await admin.from("profiles").update({ email_verified: true }).eq("id", row.user_id);
    await admin
      .from("auth_email_tokens")
      .update({ used_at: new Date().toISOString() })
      .eq("user_id", row.user_id)
      .eq("purpose", "password_reset")
      .is("used_at", null);

    const { data: profile } = await admin.from("profiles").select("full_name").eq("id", row.user_id).maybeSingle();
    const name = (profile?.full_name as string) || "Friend";
    after(async () => {
      try {
        await sendPasswordChangedNotification(row.email, name);
      } catch (err) {
        console.error("[reset-password] confirmation email:", (err as Error).message);
      }
    });

    return NextResponse.json({
      ok: true,
      email: row.email,
      message: "Your password has been updated. You can sign in with your new password now.",
    });
  } catch (err) {
    console.error("[POST /api/auth/reset-password]", (err as Error).message);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
