"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Loader2, MailCheck } from "lucide-react";
import { AuthNotice } from "./AuthLayout";

export function ForgotPasswordClient() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "We couldn't send the reset email right now. Please try again.");
      } else {
        setMessage(data.message || "If an account exists for this email, a password reset link is on its way.");
        setSent(true);
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="py-4 text-center sm:py-8">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#eaf3ed] text-forest">
          <MailCheck size={30} strokeWidth={1.5} />
        </span>
        <p className="eyebrow eyebrow-dark mt-5">Check your inbox</p>
        <h2 className="mt-2 font-display text-[34px] leading-tight text-wine">Reset link on its way.</h2>
        <p className="mx-auto mt-3 max-w-[400px] text-[13.5px] leading-relaxed text-muted">{message}</p>
        <div className="mx-auto mt-5 max-w-[380px]">
          <AuthNotice tone="info">
            The link is valid for <strong>60 minutes</strong> and can be used once. Can&apos;t find it? Check spam / promotions, or wait a minute and request another.
          </AuthNotice>
        </div>
        <div className="mx-auto mt-6 flex max-w-[340px] flex-col gap-3">
          <Link href="/account" className="btn btn-wine w-full">Back to Sign In <ArrowRight size={14} /></Link>
          <button type="button" onClick={() => { setSent(false); setError(null); }} className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted underline underline-offset-4 hover:text-wine">
            Use a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="eyebrow eyebrow-dark">Forgot password</p>
      <h2 className="mt-2 font-display text-[34px] leading-tight text-wine">Reset your password.</h2>
      <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
        Enter the email address linked to your Prahamya account and we&apos;ll send you a secure link to choose a new password.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div>
          <label className="field-label" htmlFor="fp-email">Email address</label>
          <input id="fp-email" type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" autoFocus />
        </div>
        {error && <AuthNotice tone="error">{error}</AuthNotice>}
        <button type="submit" disabled={loading} className="btn btn-wine w-full">
          {loading ? <Loader2 size={15} className="animate-spin" /> : null}
          {loading ? "Sending reset link…" : "Send Password Reset Link"}
        </button>
        <Link href="/account" className="flex items-center justify-center gap-2 pt-1 text-[11.5px] font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:text-wine">
          <ArrowLeft size={13} /> Back to sign in
        </Link>
      </form>
    </div>
  );
}
