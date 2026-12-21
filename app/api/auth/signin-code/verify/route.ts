import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifySigninCode } from "@/lib/auth-tokens";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { email?: string; code?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const email = String(body.email ?? "").trim().toLowerCase();
  const code = String(body.code ?? "").replace(/\D/g, "");
  if (!email || code.length !== 6) {
    return NextResponse.json({ error: "Please enter the 6-digit code from your email." }, { status: 400 });
  }

  try {
    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("id, email_verified")
      .eq("email", email)
      .maybeSingle();

    const invalidMsg = "That code is invalid or has expired. Please request a new sign-in code.";
    if (!profile || !profile.email_verified) {
      return NextResponse.json({ error: invalidMsg }, { status: 400 });
    }

    const result = await verifySigninCode({ userId: profile.id as string, email, code });
    if (!result.ok) {
      if (result.reason === "expired") {
        return NextResponse.json({ error: "That code has expired. Please request a new sign-in code." }, { status: 400 });
      }
      if (result.reason === "locked") {
        return NextResponse.json({ error: "Too many incorrect attempts. Please request a new sign-in code." }, { status: 429 });
      }
      return NextResponse.json(
        { error: `That code doesn't look right. ${result.attemptsLeft} attempt${result.attemptsLeft === 1 ? "" : "s"} remaining.` },
        { status: 400 },
      );
    }

    // The code is verified. Mint a short-lived Supabase magic-link token hash
    // that the browser exchanges for a real Supabase session via verifyOtp.
    const { data: linkData, error: linkErr } = await admin.auth.admin.generateLink({ type: "magiclink", email });
    const hashedToken = (linkData as { properties?: { hashed_token?: string } } | null)?.properties?.hashed_token;
    if (linkErr || !hashedToken) {
      console.error("[POST /api/auth/signin-code/verify] generateLink:", linkErr?.message || "missing hashed_token");
      return NextResponse.json({ error: "We couldn't complete your sign-in right now. Please try again." }, { status: 500 });
    }

    return NextResponse.json({ ok: true, email, token_hash: hashedToken });
  } catch (err) {
    console.error("[POST /api/auth/signin-code/verify]", (err as Error).message);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
