"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, MailCheck, ShieldCheck, XCircle } from "lucide-react";

type State = "idle" | "loading" | "success" | "error";

export function VerifyEmailClient() {
  const [state, setState] = useState<State>("idle");
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("token") || "";
    if (!t) {
      setState("error");
      setMessage("This verification link is missing its token. Please use the full link from your email or request a new one.");
      return;
    }
    setToken(t);
  }, []);

  const verify = async () => {
    if (!token) return;
    setState("loading");
    setMessage("");
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (res.ok) {
        setState("success");
        setEmail(data.email || "");
        setMessage(data.message || "Your email is verified.");
      } else {
        setState("error");
        setMessage(data.error || "This verification link is invalid or has expired.");
      }
    } catch {
      setState("error");
      setMessage("Network error while verifying your email. Please check your connection and try again.");
    }
  };

  return (
    <div className="py-4 text-center sm:py-8">
      {state === "idle" && (
        <>
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-[#fbf5ea] text-gold">
            <MailCheck size={30} strokeWidth={1.5} />
          </span>
          <p className="eyebrow eyebrow-dark mt-5">One last step</p>
          <h2 className="mt-2 font-display text-[36px] leading-tight text-wine">Confirm your email address.</h2>
          <p className="mx-auto mt-3 max-w-[380px] text-[13.5px] leading-relaxed text-muted">
            Click the button below to verify your email and activate your Prahamya account. This link works only once.
          </p>
          <div className="mx-auto mt-6 flex max-w-[320px] flex-col gap-3">
            <button type="button" onClick={() => void verify()} className="btn btn-wine w-full">
              <ShieldCheck size={15} /> Verify My Email
            </button>
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-[11.5px] text-muted">
            <CheckCircle2 size={13} className="text-gold" /> Secure one-time link · expires in 24 hours
          </p>
        </>
      )}

      {state === "loading" && (
        <>
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-[#fbf5ea] text-gold">
            <Loader2 size={28} className="animate-spin" />
          </span>
          <h2 className="mt-5 font-display text-[34px] leading-tight text-wine">Verifying your email…</h2>
          <p className="mt-2 text-[13.5px] text-muted">One moment while we confirm your verification link.</p>
        </>
      )}

      {state === "success" && (
        <>
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#eaf3ed] text-forest">
            <MailCheck size={30} strokeWidth={1.5} />
          </span>
          <p className="eyebrow eyebrow-dark mt-5">Email verified</p>
          <h2 className="mt-2 font-display text-[36px] leading-tight text-wine">Welcome to the circle.</h2>
          <p className="mx-auto mt-3 max-w-[400px] text-[13.5px] leading-relaxed text-muted">
            {message}
            {email && (
              <>
                {" "}A welcome email is on its way to <strong className="font-medium text-ink">{email}</strong>.
              </>
            )}
          </p>
          <div className="mx-auto mt-6 flex max-w-[340px] flex-col gap-3">
            <Link href="/account?verified=1" className="btn btn-wine w-full">Sign In to Your Account <ArrowRight size={14} /></Link>
            <Link href="/shop" className="btn btn-outline w-full">Explore Sarees</Link>
          </div>
        </>
      )}

      {state === "error" && (
        <>
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fbf1f1] text-[#9b3b3b]">
            <XCircle size={30} strokeWidth={1.5} />
          </span>
          <p className="eyebrow eyebrow-dark mt-5">Link not valid</p>
          <h2 className="mt-2 font-display text-[34px] leading-tight text-wine">We couldn&apos;t verify this link.</h2>
          <p className="mx-auto mt-3 max-w-[400px] text-[13.5px] leading-relaxed text-muted">{message}</p>
          <div className="mx-auto mt-6 flex max-w-[340px] flex-col gap-3">
            <Link href="/account" className="btn btn-wine w-full">Go to Sign In &amp; Resend Link <ArrowRight size={14} /></Link>
            <p className="flex items-center justify-center gap-2 text-[11.5px] text-muted"><CheckCircle2 size={13} className="text-gold" /> Links expire after 24 hours or once used</p>
          </div>
        </>
      )}
    </div>
  );
}
