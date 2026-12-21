import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/mailer";
import { signinAlertEmail } from "@/lib/email/templates";

export const dynamic = "force-dynamic";

function describeDevice(ua: string): string {
  const browser = /Edg\//.test(ua)
    ? "Microsoft Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Chrome\//.test(ua)
        ? "Google Chrome"
        : /Firefox\//.test(ua)
          ? "Mozilla Firefox"
          : /Safari\//.test(ua)
            ? "Safari"
            : "A web browser";
  const os = /Windows/.test(ua)
    ? "Windows"
    : /Android/.test(ua)
      ? "Android"
      : /iPhone|iPad|iPod/.test(ua)
        ? "iOS"
        : /Mac OS X|Macintosh/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "an unknown device";
  return `${browser} on ${os}`;
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("full_name, email_verified")
      .eq("id", user.id)
      .maybeSingle();
    if (!profile?.email_verified) return NextResponse.json({ ok: true, skipped: true });

    const ua = request.headers.get("user-agent") || "";
    const device = describeDevice(ua);
    const time = `${new Date().toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    })} IST`;

    const tpl = signinAlertEmail({ name: (profile.full_name as string) || "Friend", time, device });
    const sent = await sendEmail({ to: user.email, ...tpl });
    if (!sent.ok) return NextResponse.json({ ok: false, error: "Could not send sign-in alert." }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[POST /api/auth/signin-notify]", (err as Error).message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
