"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MailCheck,
  Package,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Truck,
  User as UserIcon,
} from "lucide-react";
import { cn, formatDate, formatINR } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { ORDER_STATUS_META, type Order, type OrderStatus } from "@/lib/types";
import { OrderRating } from "../orders/OrderRating";

type Mode = "signin" | "signup" | "code";

interface AccountOrder extends Order {
  items: NonNullable<Order["items"]>;
}

interface AuthUser {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
}

export function AccountClient() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  // Verification / passwordless-code states
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [codeEmail, setCodeEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [codeBusy, setCodeBusy] = useState(false);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const res = await fetch("/api/account/orders", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders ?? []);
      }
    } catch {
      /* ignore */
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setReady(true);
      return;
    }
    supabase.auth.getUser().then(({ data }: { data: { user: AuthUser | null } }) => {
      setUser(data.user ?? null);
      setReady(true);
      if (data.user) void loadOrders();
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event: string, session: { user: AuthUser | null } | null) => {
      setUser(session?.user ?? null);
      if (session?.user) void loadOrders();
      else setOrders([]);
    });
    return () => sub.subscription.unsubscribe();
  }, [loadOrders]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("verified") === "1") {
      setMessage({ ok: true, text: "Your email is verified! Sign in with your password or a sign-in code to continue." });
    } else if (params.get("reset") === "1") {
      setMessage({ ok: true, text: "Your password was updated. Sign in with your new password." });
    }
    if (params.has("verified") || params.has("reset")) {
      window.history.replaceState({}, "", "/account");
    }
  }, []);

  const notifySignin = async () => {
    try {
      await fetch("/api/auth/signin-notify", { method: "POST" });
    } catch {
      /* security alert email is best-effort */
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setMessage({ ok: false, text: "Account sign-in is not configured yet." });
      return;
    }
    setMessage(null);
    if (mode === "signup" && name.trim().length < 2) {
      setMessage({ ok: false, text: "Please enter your full name." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setMessage({ ok: false, text: "Please enter a valid email address." });
      return;
    }
    if (password.length < 8) {
      setMessage({ ok: false, text: "Password must be at least 8 characters long." });
      return;
    }
    if (password.length > 72) {
      setMessage({ ok: false, text: "Password is too long (maximum 72 characters)." });
      return;
    }
    setBusy(true);
    try {
      if (mode === "signin") {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          if (/email not confirmed/i.test(error.message)) {
            setPendingEmail(email.trim());
            setMessage({
              ok: false,
              text: "Your email isn't verified yet. Please click the verification link we emailed you, or resend it below.",
            });
          } else {
            setMessage({ ok: false, text: error.message === "Invalid login credentials" ? "Incorrect email or password. Please try again." : error.message });
          }
        } else if (data.user) {
          setPendingEmail(null);
          setUser(data.user);
          setMessage({ ok: true, text: "Welcome back! Your orders are loading below." });
          void loadOrders();
          // Security alert runs in the background; never await it here so a quick
          // sign-out can't be overwritten when the email request finishes.
          void notifySignin();
        }
      } else {
        // Create account through our API so we can email a branded verification link via SMTP.
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim(), email: email.trim(), phone: phone.trim(), password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setMessage({ ok: false, text: data.error || "We couldn't create your account. Please try again." });
        } else {
          setMode("signin");
          setPassword("");
          setPendingEmail(email.trim());
          setMessage({
            ok: true,
            text: `${data.message || "We've sent a verification link to your email."} Please open it before signing in — don't forget to check spam.`,
          });
        }
      }
    } catch {
      setMessage({ ok: false, text: "Network error. Please check your connection and try again." });
    } finally {
      setBusy(false);
    }
  };

  const resendVerification = async () => {
    const target = (pendingEmail || email).trim().toLowerCase();
    if (!target) return;
    setResending(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: target }),
      });
      const data = await res.json();
      setMessage({
        ok: res.ok,
        text: res.ok
          ? data.message || "A fresh verification link is on its way. Please check your inbox and spam folder."
          : data.error || "We couldn't resend the verification email right now. Please try again shortly.",
      });
    } catch {
      setMessage({ ok: false, text: "Network error. Please check your connection and try again." });
    } finally {
      setResending(false);
    }
  };

  const requestSigninCode = async (e?: FormEvent) => {
    e?.preventDefault();
    setMessage(null);
    const target = (codeEmail || email).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
      setMessage({ ok: false, text: "Please enter a valid email address." });
      return;
    }
    setCodeBusy(true);
    try {
      const res = await fetch("/api/auth/signin-code/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: target }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === "email_unverified") setPendingEmail(target);
        setMessage({ ok: false, text: data.error || "We couldn't send a sign-in code right now. Please try again." });
      } else {
        const wasSent = codeSent;
        setCodeEmail(target);
        setEmail(target);
        setCodeSent(true);
        setCode("");
        setPendingEmail(null);
        setMessage(wasSent ? { ok: true, text: "A fresh 6-digit code is on its way. It expires in 10 minutes." } : null);
      }
    } catch {
      setMessage({ ok: false, text: "Network error. Please check your connection and try again." });
    } finally {
      setCodeBusy(false);
    }
  };

  const verifySigninCode = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    if (!/^\d{6}$/.test(code)) {
      setMessage({ ok: false, text: "Please enter the 6-digit code from your email." });
      return;
    }
    setCodeBusy(true);
    try {
      const res = await fetch("/api/auth/signin-code/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: codeEmail, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ ok: false, text: data.error || "That code is invalid or has expired." });
        return;
      }
      const { data: verified, error: otpErr } = await supabase.auth.verifyOtp({ type: "magiclink", token_hash: data.token_hash });
      if (otpErr || !verified?.user) {
        setMessage({ ok: false, text: otpErr?.message || "We couldn't complete your sign-in. Please request a new code." });
        return;
      }
      setUser(verified.user as AuthUser);
      setCodeSent(false);
      setCode("");
      setMode("signin");
      setPendingEmail(null);
      setMessage({ ok: true, text: "Welcome back! You're signed in with a secure email code. Your orders are loading below." });
      // The auth state listener (onAuthStateChange) loads orders once the session cookie is ready.
    } catch {
      setMessage({ ok: false, text: "Network error. Please check your connection and try again." });
    } finally {
      setCodeBusy(false);
    }
  };

  const notice = message ? (
    <div className={cn("rounded-sm border px-3.5 py-2.5 text-[12.5px] leading-relaxed", message.ok ? "border-[#cfe3d5] bg-[#f2f8f4] text-forest" : "border-[#eccaca] bg-[#fbf1f1] text-[#8f2c2c]")}>
      <p>{message.text}</p>
      {!message.ok && pendingEmail && (
        <button
          type="button"
          onClick={() => void resendVerification()}
          disabled={resending}
          className="mt-2 inline-flex items-center gap-1.5 rounded-sm border border-wine/30 bg-ivory px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-wine transition-colors hover:bg-wine hover:text-gold-pale disabled:opacity-50"
        >
          <MailCheck size={13} /> {resending ? "Sending…" : "Resend verification email"}
        </button>
      )}
    </div>
  ) : null;

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient();
    await supabase?.auth.signOut();
    setUser(null);
    setOrders([]);
    setMessage(null);
    setPassword("");
  };

  if (!ready) {
    return (
      <section className="bg-cream py-20">
        <div className="shell flex justify-center"><Loader2 size={26} className="animate-spin text-gold" /></div>
      </section>
    );
  }

  // ───────── Signed in ─────────
  if (user) {
    const displayName = String(user.user_metadata?.full_name || user.email?.split("@")[0] || "Friend");
    return (
      <section className="bg-cream pb-20 pt-8 md:pt-10">
        <div className="shell">
          <div className="flex flex-col items-start justify-between gap-5 border-b border-[#e7dccb] pb-7 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow eyebrow-dark">Your Prahamya circle</p>
              <h1 className="mt-2 font-display text-[42px] leading-none text-wine md:text-[50px]">
                Namaste, <em className="font-normal">{displayName.split(" ")[0]}</em>.
              </h1>
              <p className="mt-2 text-[13px] text-muted">Signed in as {user.email}</p>
            </div>
            <button type="button" onClick={signOut} className="btn btn-outline !py-3 text-[10px]">
              <LogOut size={14} /> Sign Out
            </button>
          </div>

          {message && (
            <p className={cn("mt-5 border px-4 py-3 text-[13px]", message.ok ? "border-[#cfe3d5] bg-[#f2f8f4] text-forest" : "border-[#eccaca] bg-[#fbf1f1] text-[#8f2c2c]")}>
              {message.text}
            </p>
          )}

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
            {/* Orders */}
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[30px] leading-none text-ink">Your orders</h2>
                <button type="button" onClick={() => void loadOrders()} className="btn-link text-[10px]">Refresh</button>
              </div>

              {ordersLoading ? (
                <div className="mt-6 space-y-4">
                  <div className="skeleton h-36 w-full" />
                  <div className="skeleton h-36 w-full" />
                </div>
              ) : orders.length === 0 ? (
                <div className="mt-6 border border-[#e9dfd0] bg-ivory px-6 py-14 text-center">
                  <Package size={28} className="mx-auto text-gold" strokeWidth={1.4} />
                  <h3 className="mt-4 font-display text-[27px] text-wine">No orders under this email yet</h3>
                  <p className="mx-auto mt-2 max-w-[380px] text-[13px] leading-relaxed text-muted">
                    If you placed an order as a guest with a different email, track it using your order ID and that email.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link href="/shop" className="btn btn-wine">Start Shopping</Link>
                    <Link href="/track" className="btn btn-outline">Track a Guest Order</Link>
                  </div>
                </div>
              ) : (
                <ul className="mt-6 space-y-4">
                  {orders.map((o) => {
                    const meta = ORDER_STATUS_META[o.status as OrderStatus] ?? ORDER_STATUS_META.placed;
                    return (
                      <li key={o.id} className="border border-[#e9dfd0] bg-ivory">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e7da] px-5 py-4">
                          <div>
                            <p className="text-[12.5px] font-medium tracking-wider text-wine">{o.order_number}</p>
                            <p className="mt-0.5 text-[11px] text-muted">Placed {formatDate(o.created_at)} · {o.items.length} {o.items.length === 1 ? "item" : "items"}</p>
                          </div>
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em]"
                            style={{ background: `${meta.color}18`, color: meta.color }}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex flex-wrap gap-3">
                            {o.items.map((it) => (
                              <div key={it.id ?? it.name} className="flex items-center gap-3">
                                <div className="relative h-[62px] w-[47px] shrink-0 overflow-hidden bg-sand">
                                  {it.image && <Image src={it.image} alt={it.name} fill sizes="47px" className="object-cover" />}
                                </div>
                                <div className="max-w-[180px]">
                                  <p className="line-clamp-1 font-display text-[17px] leading-tight text-ink">{it.name}</p>
                                  <p className="text-[11px] text-muted">Qty {it.quantity} · {formatINR(it.line_total)}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="flex shrink-0 items-center gap-4">
                            <span className="font-display text-[23px] font-medium text-wine">{formatINR(o.total)}</span>
                            <Link
                              href={`/orders/${o.order_number}${o.tracking_token ? `?token=${o.tracking_token}` : `?contact=${encodeURIComponent(user.email ?? "")}`}`}
                              className="btn btn-wine !px-4 !py-3 !text-[10px]"
                            >
                              Track <ArrowRight size={13} />
                            </Link>
                          </div>
                        </div>
                        {o.status !== "cancelled" && (
                          <div className="border-t border-[#f0e7da] bg-[#fbf8f2] px-5 py-4">
                            <OrderRating
                              orderNumber={o.order_number}
                              token={o.tracking_token ?? undefined}
                              contact={o.tracking_token ? undefined : user.email ?? undefined}
                              initialRating={o.rating ?? null}
                              initialReview={o.review ?? null}
                              initialRatedAt={o.rated_at ?? null}
                              onRated={(r) =>
                                setOrders((prev) => prev.map((x) => (x.id === o.id ? { ...x, rating: r.rating, review: r.review, rated_at: r.rated_at } : x)))
                              }
                            />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Sidebar */}
            <aside className="space-y-5">
              <div className="border border-[#e9dfd0] bg-ivory p-6">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-wine font-display text-[26px] italic text-gold-pale">
                  {displayName.charAt(0).toUpperCase()}
                </span>
                <h3 className="mt-4 font-display text-[25px] leading-tight text-ink">{displayName}</h3>
                <p className="mt-1 flex items-center gap-2 break-all text-[12.5px] text-muted"><Mail size={13} className="shrink-0 text-gold" /> {user.email}</p>
                {user.user_metadata?.phone ? (
                  <p className="mt-1.5 flex items-center gap-2 text-[12.5px] text-muted"><Phone size={13} className="text-gold" /> {String(user.user_metadata.phone)}</p>
                ) : null}
                <p className="mt-3 border-t border-[#f0e7da] pt-3 text-[11.5px] text-muted">Member since {formatDate(user.created_at)}</p>
              </div>
              <div className="space-y-2.5">
                {[
                  { href: "/wishlist", icon: Heart, label: "Your wishlist" },
                  { href: "/track", icon: Truck, label: "Track an order" },
                  { href: "/expert", icon: Sparkles, label: "Talk to a saree expert" },
                  { href: "/blogs", icon: Package, label: "Read the Journal" },
                ].map(({ href, icon: Icon, label }) => (
                  <Link key={href} href={href} className="flex items-center justify-between border border-[#e3d7c6] bg-ivory px-4 py-3.5 text-[12.5px] text-ink transition-colors hover:border-gold hover:text-wine">
                    <span className="flex items-center gap-2.5"><Icon size={15} className="text-gold" /> {label}</span>
                    <ArrowRight size={13} className="text-muted" />
                  </Link>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </section>
    );
  }

  // ───────── Signed out ─────────
  return (
    <section className="paper-texture py-12 md:py-20">
      <div className="shell grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <div className="flex flex-col justify-center">
          <p className="eyebrow eyebrow-dark flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-gold" /> Your Prahamya circle
          </p>
          <h1 className="mt-3 font-display text-[44px] leading-[0.98] text-wine md:text-[56px]">
            A place for your <em className="font-normal">heirlooms.</em>
          </h1>
          <p className="mt-5 max-w-[450px] text-[15px] leading-[1.9] text-[#5c4a46]">
            Sign in to see all your orders, track every delivery, revisit your wishlist and get early access to new
            weaves from the loom.
          </p>
          <ul className="mt-7 space-y-3">
            {[
              "One-tap live tracking for every order",
              "Faster checkout with saved details",
              "Early previews of festive edits",
              "Your wishlist, always saved",
            ].map((t) => (
              <li key={t} className="flex items-center gap-3 text-[13.5px] text-[#5c4a46]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f1e5d2] text-[10px] text-wine">✦</span>
                {t}
              </li>
            ))}
          </ul>
          <Link href="/track" className="btn-link mt-8 self-start">
            Placed a guest order? Track it here <ArrowRight size={13} />
          </Link>
        </div>

        <div className="border border-[#e7dccb] bg-ivory p-7 shadow-[0_28px_70px_-48px_rgba(58,11,24,0.55)] md:p-9">
          <div className="flex border-b border-[#ece2d3]">
            {(["signin", "signup"] as const).map((m) => {
              const active = mode === m || (m === "signin" && mode === "code");
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => { setMode(m); setMessage(null); setPendingEmail(null); setCodeSent(false); setCode(""); }}
                  className={cn(
                    "relative flex-1 pb-4 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors",
                    active ? "text-wine" : "text-muted hover:text-wine",
                  )}
                >
                  {m === "signin" ? "Sign In" : "Create Account"}
                  <span className={cn("absolute inset-x-0 -bottom-px h-[2px] bg-gold transition-transform", active ? "scale-x-100" : "scale-x-0")} />
                </button>
              );
            })}
          </div>

          {mode === "code" ? (
            !codeSent ? (
              <form onSubmit={requestSigninCode} className="mt-6 space-y-4" noValidate>
                <div className="rounded-sm border border-gold/35 bg-[#fbf6ec] px-4 py-3 text-[12.5px] leading-relaxed text-[#6d552c]">
                  <p className="flex items-center gap-2 font-medium text-wine"><KeyRound size={14} className="text-gold" /> Passwordless sign-in</p>
                  <p className="mt-1">Enter your account email and we&apos;ll send a single-use 6-digit code. It stays valid for 10 minutes.</p>
                </div>
                <div>
                  <label className="field-label" htmlFor="acc-code-email">Email address</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                    <input id="acc-code-email" type="email" value={codeEmail} onChange={(e) => setCodeEmail(e.target.value)} className="field !pl-10" placeholder="you@example.com" autoComplete="email" autoFocus />
                  </div>
                </div>
                {notice}
                <button type="submit" disabled={codeBusy} className="btn btn-wine w-full">
                  {codeBusy ? <Loader2 size={15} className="animate-spin" /> : <Send size={14} />}
                  {codeBusy ? "Sending your code…" : "Email Me a Sign-In Code"}
                </button>
                <p className="text-center text-[11.5px] text-muted">
                  Remembered your password?{" "}
                  <button type="button" onClick={() => { setMode("signin"); setMessage(null); }} className="font-medium text-wine underline decoration-gold underline-offset-4">Use password instead</button>
                </p>
              </form>
            ) : (
              <form onSubmit={verifySigninCode} className="mt-6 space-y-4" noValidate>
                <div className="rounded-sm border border-gold/35 bg-[#fbf6ec] px-4 py-3 text-[12.5px] leading-relaxed text-[#6d552c]">
                  <p className="flex items-center gap-2 font-medium text-wine"><MailCheck size={15} className="text-gold" /> Check your inbox</p>
                  <p className="mt-1">We sent a 6-digit code to <strong className="font-medium text-ink">{codeEmail}</strong>. Enter it below before it expires in 10 minutes.</p>
                </div>
                <div>
                  <label className="field-label" htmlFor="acc-code">6-digit sign-in code</label>
                  <input
                    id="acc-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="••••••"
                    className="field text-center !text-[24px] font-medium !tracking-[0.42em]"
                    autoFocus
                  />
                </div>
                {notice}
                <button type="submit" disabled={codeBusy || code.length !== 6} className="btn btn-wine w-full">
                  {codeBusy ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />}
                  {codeBusy ? "Verifying your code…" : "Verify Code & Sign In"}
                </button>
                <div className="flex items-center justify-between gap-3 text-[11.5px] text-muted">
                  <button type="button" onClick={() => { setCodeSent(false); setCode(""); setMessage(null); }} className="underline underline-offset-4 hover:text-wine">Change email</button>
                  <button type="button" onClick={() => void requestSigninCode()} disabled={codeBusy} className="font-medium text-wine underline decoration-gold underline-offset-4 disabled:opacity-50">Resend code</button>
                </div>
                <p className="text-center text-[11.5px] text-muted">
                  Prefer your password?{" "}
                  <button type="button" onClick={() => { setMode("signin"); setMessage(null); setCodeSent(false); }} className="font-medium text-wine underline decoration-gold underline-offset-4">Sign in with password</button>
                </p>
              </form>
            )
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              {mode === "signup" && (
                <div>
                  <label className="field-label" htmlFor="acc-name">Full name</label>
                  <div className="relative">
                    <UserIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                    <input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} className="field !pl-10" placeholder="Ananya Sharma" autoComplete="name" />
                  </div>
                </div>
              )}
              <div>
                <label className="field-label" htmlFor="acc-email">Email address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input id="acc-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field !pl-10" placeholder="you@example.com" autoComplete="email" />
                </div>
              </div>
              {mode === "signup" && (
                <div>
                  <label className="field-label" htmlFor="acc-phone">Mobile number (optional)</label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                    <input id="acc-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="field !pl-10" placeholder="+91 98400 12345" autoComplete="tel" />
                  </div>
                </div>
              )}
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label className="field-label" htmlFor="acc-pass">Password</label>
                  {mode === "signin" && (
                    <Link href="/forgot-password" className="mb-[7px] text-[11px] font-medium text-wine underline decoration-gold underline-offset-4 transition-colors hover:text-wine-deep">
                      Forgot password?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    id="acc-pass"
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="field !pl-10 !pr-11"
                    placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  />
                  <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-wine" aria-label={showPass ? "Hide password" : "Show password"}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {mode === "signup" && (
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                    Use 8+ characters. We&apos;ll email you a secure link to verify your address before your first sign-in.
                  </p>
                )}
              </div>

              {notice}

              <button type="submit" disabled={busy} className="btn btn-wine w-full">
                {busy ? <Loader2 size={15} className="animate-spin" /> : mode === "signup" ? <MailCheck size={15} /> : <Lock size={14} />}
                {mode === "signin" ? (busy ? "Signing you in…" : "Sign In to My Account") : busy ? "Creating your account…" : "Create My Account"}
              </button>

              {mode === "signin" && (
                <button
                  type="button"
                  onClick={() => { setMode("code"); setCodeEmail(email); setMessage(null); setPendingEmail(null); setCodeSent(false); setCode(""); }}
                  className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#d9ccba] bg-cream px-4 py-3 text-[10.5px] font-medium uppercase tracking-[0.16em] text-wine transition-colors hover:border-wine hover:bg-[#f7efe3]"
                >
                  <KeyRound size={14} className="text-gold" /> Sign in with a 6-digit email code
                </button>
              )}

              <p className="text-center text-[11.5px] text-muted">
                {mode === "signin" ? (
                  <>New to Prahamya? <button type="button" onClick={() => { setMode("signup"); setMessage(null); setPendingEmail(null); }} className="font-medium text-wine underline decoration-gold underline-offset-4">Create an account</button></>
                ) : (
                  <>Already have an account? <button type="button" onClick={() => { setMode("signin"); setMessage(null); }} className="font-medium text-wine underline decoration-gold underline-offset-4">Sign in</button></>
                )}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
