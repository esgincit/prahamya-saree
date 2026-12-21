"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { AuthNotice } from "./AuthLayout";

export function ResetPasswordClient() {
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") || "");
  }, []);

  const rules = [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "Not longer than 72 characters", ok: password.length <= 72 },
    { label: "Passwords match", ok: password.length > 0 && password === confirm },
  ];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) return setError("This reset link is missing its token. Please request a new link from the forgot password page.");
    if (password.length < 8) return setError("Password must be at least 8 characters long.");
    if (password.length > 72) return setError("Password is too long (maximum 72 characters).");
    if (password !== confirm) return setError("The two passwords don't match. Please re-enter them.");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "We couldn't reset your password. Please request a new reset link.");
      } else {
        setDone(true);
        setPassword("");
        setConfirm("");
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="py-4 text-center sm:py-8">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#eaf3ed] text-forest">
          <CheckCircle2 size={30} strokeWidth={1.5} />
        </span>
        <p className="eyebrow eyebrow-dark mt-5">Password updated</p>
        <h2 className="mt-2 font-display text-[36px] leading-tight text-wine">You&apos;re all set.</h2>
        <p className="mx-auto mt-3 max-w-[400px] text-[13.5px] leading-relaxed text-muted">
          Your Prahamya password has been changed securely. A confirmation email is on its way to your inbox. You can now sign in with your new password.
        </p>
        <div className="mx-auto mt-6 flex max-w-[340px] flex-col gap-3">
          <Link href="/account" className="btn btn-wine w-full">Sign In with New Password <ArrowRight size={14} /></Link>
          <Link href="/shop" className="btn btn-outline w-full">Explore Sarees</Link>
        </div>
      </div>
    );
  }

  if (token === null) {
    return (
      <div className="flex items-center justify-center gap-2.5 py-16 text-[13px] text-muted">
        <Loader2 size={16} className="animate-spin text-gold" /> Preparing your secure form…
      </div>
    );
  }

  if (token === "") {
    return (
      <div className="py-4 text-center sm:py-8">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fbf1f1] text-[#9b3b3b]"><KeyRound size={28} strokeWidth={1.5} /></span>
        <p className="eyebrow eyebrow-dark mt-5">Missing reset token</p>
        <h2 className="mt-2 font-display text-[34px] leading-tight text-wine">This reset link isn&apos;t complete.</h2>
        <p className="mx-auto mt-3 max-w-[400px] text-[13.5px] leading-relaxed text-muted">
          Please open the full reset link from your email, or request a fresh one — links are valid for 60 minutes.
        </p>
        <div className="mx-auto mt-6 max-w-[340px]">
          <Link href="/forgot-password" className="btn btn-wine w-full">Request a New Link <ArrowRight size={14} /></Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="eyebrow eyebrow-dark">Choose a new password</p>
      <h2 className="mt-2 font-display text-[34px] leading-tight text-wine">Secure your account.</h2>
      <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
        Create a new password for your Prahamya account. Once saved, this reset link cannot be used again.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div>
          <label className="field-label" htmlFor="rp-pass">New password</label>
          <div className="relative">
            <input
              id="rp-pass"
              type={showPass ? "text" : "password"}
              className="field !pr-11"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              autoFocus
            />
            <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-wine" aria-label={showPass ? "Hide password" : "Show password"}>
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <div>
          <label className="field-label" htmlFor="rp-confirm">Confirm new password</label>
          <input
            id="rp-confirm"
            type={showPass ? "text" : "password"}
            className="field"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter your new password"
            autoComplete="new-password"
          />
        </div>
        <ul className="grid gap-1.5">
          {rules.map((r) => (
            <li key={r.label} className={`flex items-center gap-2 text-[12px] ${r.ok ? "text-forest" : "text-muted"}`}>
              <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${r.ok ? "border-forest bg-forest text-white" : "border-[#d5c7b3]"}`}>
                {r.ok && <CheckCircle2 size={11} />}
              </span>
              {r.label}
            </li>
          ))}
        </ul>
        {error && <AuthNotice tone="error">{error}</AuthNotice>}
        <button type="submit" disabled={loading} className="btn btn-wine w-full">
          {loading ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />}
          {loading ? "Updating your password…" : "Save New Password"}
        </button>
        <p className="text-center text-[11.5px] text-muted">
          Remembered it instead? <Link href="/account" className="font-medium text-wine underline decoration-gold underline-offset-4">Back to sign in</Link>
        </p>
      </form>
    </div>
  );
}
