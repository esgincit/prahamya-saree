"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // If an admin is already signed in, go straight to the console
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setChecking(false);
      return;
    }
    (async () => {
      try {
        const { data } = await supabase.auth.getUser();
        if (data.user) {
          const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
          if (profile?.role === "admin") {
            router.replace("/admin");
            return;
          }
        }
      } catch {
        /* ignore */
      }
      setChecking(false);
    })();
  }, [router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Please enter your admin email and password.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }
    setBusy(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (signInError || !data.user) {
        setError(signInError?.message === "Invalid login credentials" ? "Incorrect email or password." : signInError?.message || "Sign in failed.");
        setBusy(false);
        return;
      }
      // Role check via the user's own profile (RLS allows reading own profile)
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();
      if (profileError || profile?.role !== "admin") {
        await supabase.auth.signOut();
        setError("This account does not have admin access. Please use an administrator account.");
        setBusy(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#f7f2ea] lg:grid-cols-[1.02fr_0.98fr]">
      {/* Visual side */}
      <div className="relative hidden overflow-hidden bg-[#22070f] text-[#f7ead7] lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Image src="/images/products/29049336.jpg" alt="Prahamya handwoven saree" fill priority sizes="50vw" className="object-cover object-[center_22%] opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1b050b]/70 via-[#22070f]/75 to-[#1b050b]/95" />
        <div className="relative">
          <span className="relative block h-[92px] w-[138px] overflow-hidden rounded-[3px] border border-gold/40 bg-[#1d050b]">
            <Image src="/images/logo.webp" alt="Prahamya — Authentrix Sarees" fill sizes="138px" className="object-contain" priority />
          </span>
        </div>
        <div className="relative max-w-[480px]">
          <p className="eyebrow">The Atelier Console</p>
          <h1 className="mt-4 font-display text-[46px] leading-[1.02] text-[#fcf2e2] xl:text-[54px]">
            Every weave, every order, <em className="font-normal text-gold-light">in your hands.</em>
          </h1>
          <p className="mt-5 max-w-[420px] text-[14.5px] font-light leading-[1.9] text-[#e9dccb]/80">
            Manage your storefront, inventory, orders and customer appointments — all in real time, from one calm console.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-[11px] uppercase tracking-[0.16em] text-gold-pale/70">
            <span className="flex items-center gap-2"><Sparkles size={12} className="text-gold" /> Live inventory</span>
            <span className="flex items-center gap-2"><Sparkles size={12} className="text-gold" /> Realtime orders</span>
            <span className="flex items-center gap-2"><Sparkles size={12} className="text-gold" /> Full control</span>
          </div>
        </div>
        <p className="relative text-[11px] text-gold-pale/50">© {new Date().getFullYear()} Prahamya · Authentrix Sarees</p>
      </div>

      {/* Form side */}
      <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-[420px]">
          <Link href="/" className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-wine">
            <ArrowLeft size={13} /> Back to storefront
          </Link>

          <span className="mt-8 flex h-12 w-12 items-center justify-center rounded-full border border-gold/45 bg-[#fbf4e8] text-gold">
            <ShieldCheck size={21} strokeWidth={1.5} />
          </span>
          <p className="eyebrow eyebrow-dark mt-5">Restricted access</p>
          <h2 className="mt-2 font-display text-[40px] leading-none text-wine">Admin Sign In</h2>
          <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
            Sign in with your Prahamya administrator credentials to open the atelier console.
          </p>

          {checking ? (
            <div className="flex items-center gap-2.5 py-12 text-[13px] text-muted">
              <Loader2 size={16} className="animate-spin text-gold" /> Checking your session…
            </div>
          ) : (
            <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
              <div>
                <label className="field-label" htmlFor="admin-email">Admin email</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@prahamya.com"
                    className="field !pl-10"
                    autoComplete="username"
                    autoFocus
                  />
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="admin-pass">Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    id="admin-pass"
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="field !pl-10 !pr-11"
                    autoComplete="current-password"
                  />
                  <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-wine" aria-label={showPass ? "Hide password" : "Show password"}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && <p className="border border-[#eccaca] bg-[#fbf1f1] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#8f2c2c]">{error}</p>}

              <button type="submit" disabled={busy} className="btn btn-wine w-full">
                {busy ? <Loader2 size={15} className="animate-spin" /> : <Lock size={14} />}
                {busy ? "Signing you in…" : "Enter the Console"}
              </button>
              <p className="text-center text-[11.5px] leading-relaxed text-muted">
                Protected by Supabase Auth &amp; row-level security. Only accounts with the <span className="font-medium text-ink">admin</span> role can enter.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
