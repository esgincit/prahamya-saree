"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { cn, formatINR } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useStore } from "../store/StoreProvider";

interface FormState {
  name: string;
  email: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
}

const INDIAN_STATES = [
  "Andhra Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
  "Jammu & Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab",
  "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Other / International",
];

export function CheckoutClient({
  shippingThreshold,
  shippingFee,
  codEnabled,
  onlineEnabled,
}: {
  shippingThreshold: number;
  shippingFee: number;
  codEnabled: boolean;
  onlineEnabled: boolean;
}) {
  const router = useRouter();
  const { items, subtotal, hydrated, clearCart } = useStore();
  const [form, setForm] = useState<FormState>({
    name: "", email: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "", notes: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [payment, setPayment] = useState<"cod" | "online">(codEnabled ? "cod" : "online");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; description: string } | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const subtotalRef = useRef(subtotal);
  const firstSubtotal = useRef(true);

  // Prefill for signed-in customers
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }: { data: { user: { email?: string; user_metadata?: Record<string, unknown> } | null } }) => {
      const user = data.user;
      if (!user) return;
      setForm((f) => ({
        ...f,
        email: f.email || user.email || "",
        name: f.name || String(user.user_metadata?.full_name ?? ""),
        phone: f.phone || String(user.user_metadata?.phone ?? ""),
      }));
    });
  }, []);

  // If the bag changes, revalidate / clear an applied coupon
  useEffect(() => {
    if (firstSubtotal.current) {
      firstSubtotal.current = false;
      subtotalRef.current = subtotal;
      return;
    }
    if (coupon && subtotalRef.current !== subtotal) {
      setCoupon(null);
      setCouponMsg({ ok: false, text: "Your bag changed — please apply the coupon again." });
    }
    subtotalRef.current = subtotal;
  }, [subtotal, coupon]);

  const discount = coupon?.discount ?? 0;
  const shipping = items.length === 0 ? 0 : subtotal - discount >= shippingThreshold ? 0 : shippingFee;
  const total = Math.max(0, subtotal - discount + shipping);
  const savings = useMemo(() => items.reduce((s, i) => s + (i.mrp - i.price) * i.quantity, 0), [items]);

  const set = (key: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const applyCoupon = async () => {
    const code = couponInput.trim();
    if (!code) return;
    setCouponLoading(true);
    setCouponMsg(null);
    try {
      const res = await fetch("/api/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCoupon(null);
        setCouponMsg({ ok: false, text: data.error || "Invalid coupon code." });
      } else {
        setCoupon({ code: data.code, discount: data.discount, description: data.description });
        setCouponMsg({ ok: true, text: `${data.code} applied — you saved ${formatINR(data.discount)}` });
      }
    } catch {
      setCouponMsg({ ok: false, text: "Could not validate the coupon. Please try again." });
    } finally {
      setCouponLoading(false);
    }
  };

  const validate = (): boolean => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (form.name.trim().length < 2) e.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email address.";
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) e.phone = "Enter a valid 10-digit mobile number.";
    if (form.line1.trim().length < 4) e.line1 = "Enter your house / flat and street.";
    if (form.city.trim().length < 2) e.city = "Enter your city.";
    if (!form.state) e.state = "Select your state.";
    if (!/^\d{6}$/.test(form.pincode.trim())) e.pincode = "Enter a valid 6-digit PIN code.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const placeOrder = async (ev?: FormEvent) => {
    ev?.preventDefault();
    setSubmitError(null);
    if (!validate()) {
      setSubmitError("Please correct the highlighted details above.");
      const firstKey = ["name", "email", "phone", "line1", "city", "state", "pincode"].find((k) =>
        Boolean(({ ...errors } as Record<string, string | undefined>)[k]),
      );
      void firstKey;
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            address: {
              line1: form.line1.trim(),
              line2: form.line2.trim(),
              city: form.city.trim(),
              state: form.state,
              pincode: form.pincode.trim(),
              country: "India",
            },
            notes: form.notes.trim(),
          },
          items: items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
          payment_method: payment,
          coupon_code: coupon?.code ?? null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "We could not place your order. Please try again.");
        setSubmitting(false);
        return;
      }
      // Remember token locally on this device for seamless tracking
      try {
        const saved = JSON.parse(localStorage.getItem("prahamya_orders") || "[]");
        saved.unshift({
          order_number: data.order_number,
          token: data.tracking_token,
          email: form.email.trim().toLowerCase(),
          created_at: new Date().toISOString(),
        });
        localStorage.setItem("prahamya_orders", JSON.stringify(saved.slice(0, 30)));
      } catch {
        /* ignore */
      }
      clearCart();
      router.push(`/orders/${data.order_number}?token=${data.tracking_token}&new=1`);
    } catch {
      setSubmitError("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <section className="bg-cream py-16">
        <div className="shell mx-auto max-w-[1100px]">
          <div className="skeleton h-10 w-64" />
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="skeleton h-[480px] w-full" />
            <div className="skeleton h-[380px] w-full" />
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="paper-texture flex min-h-[62vh] items-center justify-center py-20">
        <div className="shell text-center">
          <span className="font-display text-[72px] leading-none text-gold/50">✦</span>
          <h1 className="mt-4 font-display text-[42px] text-wine">Your bag is empty</h1>
          <p className="mx-auto mt-3 max-w-[420px] text-[14.5px] leading-relaxed text-muted">
            Add a weave you love and we will have it hand-finished and on its way to you.
          </p>
          <Link href="/shop" className="btn btn-wine mt-7">
            Explore Sarees <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    );
  }

  const fieldClass = (key: keyof FormState) =>
    cn("field", errors[key] && "border-[#b33a3a] focus:border-[#b33a3a] focus:shadow-[0_0_0_3px_rgba(179,58,58,0.12)]");

  return (
    <section className="bg-cream pb-20 pt-8 md:pt-10">
      <div className="shell">
        {/* Title + steps */}
        <div className="flex flex-col gap-5 border-b border-[#e7dccb] pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <Link href="/shop" className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-wine">
              <ArrowLeft size={13} /> Continue shopping
            </Link>
            <h1 className="mt-3 font-display text-[40px] leading-none text-wine md:text-[48px]">
              Secure <em className="font-normal">Checkout</em>
            </h1>
          </div>
          <ol className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
            <li className="flex items-center gap-2 text-forest"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-forest text-white"><Check size={11} /></span> Bag</li>
            <li className="h-px w-6 bg-gold/50" />
            <li className="flex items-center gap-2 text-wine"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-wine text-[10px] text-gold-pale">2</span> Details</li>
            <li className="h-px w-6 bg-gold/50" />
            <li className="flex items-center gap-2"><span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#d5c7b3] text-[10px]">3</span> Confirmation</li>
          </ol>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          {/* ───────── Form ───────── */}
          <form onSubmit={placeOrder} className="order-2 space-y-6 lg:order-1" noValidate>
            {submitError && (
              <div className="flex items-start gap-2.5 border border-[#e3bcbc] bg-[#fbf1f1] px-4 py-3 text-[13px] text-[#8f2c2c]">
                <X size={15} className="mt-0.5 shrink-0" /> {submitError}
              </div>
            )}

            {/* Contact */}
            <div className="border border-[#e9dfd0] bg-ivory p-6 md:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/50 font-display text-[17px] italic text-wine">1</span>
                <h2 className="font-display text-[26px] leading-none text-ink">Contact details</h2>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="co-name">Full name *</label>
                  <input id="co-name" className={fieldClass("name")} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Ananya Sharma" autoComplete="name" />
                  {errors.name && <p className="mt-1.5 text-[11.5px] text-[#a33]">{errors.name}</p>}
                </div>
                <div>
                  <label className="field-label" htmlFor="co-phone">Mobile number *</label>
                  <input id="co-phone" className={fieldClass("phone")} value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 98400 12345" autoComplete="tel" inputMode="tel" />
                  {errors.phone && <p className="mt-1.5 text-[11.5px] text-[#a33]">{errors.phone}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor="co-email">Email address *</label>
                  <input id="co-email" type="email" className={fieldClass("email")} value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" autoComplete="email" />
                  {errors.email ? (
                    <p className="mt-1.5 text-[11.5px] text-[#a33]">{errors.email}</p>
                  ) : (
                    <p className="mt-1.5 text-[11.5px] text-muted">Your order confirmation and tracking updates are linked to this email.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Shipping */}
            <div className="border border-[#e9dfd0] bg-ivory p-6 md:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/50 font-display text-[17px] italic text-wine">2</span>
                <h2 className="font-display text-[26px] leading-none text-ink">Shipping address</h2>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor="co-line1">Flat / House no., building, street *</label>
                  <input id="co-line1" className={fieldClass("line1")} value={form.line1} onChange={(e) => set("line1", e.target.value)} placeholder="12A, Kasturi Apartments, Besant Nagar" autoComplete="address-line1" />
                  {errors.line1 && <p className="mt-1.5 text-[11.5px] text-[#a33]">{errors.line1}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor="co-line2">Area, landmark (optional)</label>
                  <input id="co-line2" className="field" value={form.line2} onChange={(e) => set("line2", e.target.value)} placeholder="Near the beach road" autoComplete="address-line2" />
                </div>
                <div>
                  <label className="field-label" htmlFor="co-city">City *</label>
                  <input id="co-city" className={fieldClass("city")} value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Chennai" autoComplete="address-level2" />
                  {errors.city && <p className="mt-1.5 text-[11.5px] text-[#a33]">{errors.city}</p>}
                </div>
                <div>
                  <label className="field-label" htmlFor="co-state">State *</label>
                  <select id="co-state" className={fieldClass("state")} value={form.state} onChange={(e) => set("state", e.target.value)} autoComplete="address-level1">
                    <option value="">Select state</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  {errors.state && <p className="mt-1.5 text-[11.5px] text-[#a33]">{errors.state}</p>}
                </div>
                <div>
                  <label className="field-label" htmlFor="co-pin">PIN code *</label>
                  <input id="co-pin" className={fieldClass("pincode")} value={form.pincode} onChange={(e) => set("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="600090" inputMode="numeric" autoComplete="postal-code" />
                  {errors.pincode && <p className="mt-1.5 text-[11.5px] text-[#a33]">{errors.pincode}</p>}
                </div>
                <div>
                  <label className="field-label" htmlFor="co-notes">Order notes (optional)</label>
                  <input id="co-notes" className="field" value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Gift message, delivery instructions…" />
                </div>
              </div>
              <p className="mt-4 flex items-center gap-2 text-[11.5px] text-muted">
                <MapPin size={13} className="text-gold" /> Insured, tamper-proof packaging. Signature may be required on delivery.
              </p>
            </div>

            {/* Payment */}
            <div className="border border-[#e9dfd0] bg-ivory p-6 md:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/50 font-display text-[17px] italic text-wine">3</span>
                <h2 className="font-display text-[26px] leading-none text-ink">Payment method</h2>
              </div>
              <div className="mt-5 space-y-3">
                {onlineEnabled && (
                  <label className={`flex cursor-pointer items-start gap-3.5 border p-4 transition-colors ${payment === "online" ? "border-gold bg-[#fbf5ea]" : "border-[#e3d8c8] hover:border-gold/60"}`}>
                    <input type="radio" name="payment" className="sr-only" checked={payment === "online"} onChange={() => setPayment("online")} />
                    <span className={cn("mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border", payment === "online" ? "border-wine bg-wine" : "border-[#c8b9a4]")}>
                      {payment === "online" && <span className="h-1.5 w-1.5 rounded-full bg-gold-pale" />}
                    </span>
                    <div className="flex-1">
                      <p className="flex items-center gap-2 text-[12.5px] font-medium uppercase tracking-[0.12em] text-wine">
                        <CreditCard size={15} className="text-gold" /> Pay online — UPI / Card / Netbanking
                      </p>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                        Our concierge will share a secure Razorpay payment link on WhatsApp &amp; email within 30 minutes. Your saree is reserved while you pay.
                      </p>
                    </div>
                  </label>
                )}
                {codEnabled && (
                  <label className={`flex cursor-pointer items-start gap-3.5 border p-4 transition-colors ${payment === "cod" ? "border-gold bg-[#fbf5ea]" : "border-[#e3d8c8] hover:border-gold/60"}`}>
                    <input type="radio" name="payment" className="sr-only" checked={payment === "cod"} onChange={() => setPayment("cod")} />
                    <span className={cn("mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border", payment === "cod" ? "border-wine bg-wine" : "border-[#c8b9a4]")}>
                      {payment === "cod" && <span className="h-1.5 w-1.5 rounded-full bg-gold-pale" />}
                    </span>
                    <div className="flex-1">
                      <p className="flex items-center gap-2 text-[12.5px] font-medium uppercase tracking-[0.12em] text-wine">
                        <Banknote size={15} className="text-gold" /> Cash on delivery
                      </p>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                        Pay in cash or UPI when your parcel arrives. Available on most PIN codes across India.
                      </p>
                    </div>
                  </label>
                )}
                {!codEnabled && !onlineEnabled && (
                  <p className="text-[13px] text-[#a33]">Online payments are temporarily unavailable. Please contact us to place an order.</p>
                )}
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn btn-wine w-full lg:hidden">
              {submitting ? <><Loader2 size={15} className="animate-spin" /> Placing your order…</> : <>Place Order · {formatINR(total)} <ArrowRight size={14} /></>}
            </button>
          </form>

          {/* ───────── Summary ───────── */}
          <aside className="order-1 lg:order-2">
            <div className="border border-[#e9dfd0] bg-ivory lg:sticky lg:top-[140px]">
              <div className="flex items-center justify-between border-b border-[#ece2d3] px-6 py-5">
                <h2 className="font-display text-[26px] leading-none text-wine">Order Summary</h2>
                <span className="text-[11px] uppercase tracking-[0.14em] text-muted">{items.reduce((s, i) => s + i.quantity, 0)} {items.reduce((s, i) => s + i.quantity, 0) === 1 ? "item" : "items"}</span>
              </div>

              <ul className="max-h-[280px] divide-y divide-[#f0e7da] overflow-y-auto px-6">
                {items.map((item) => (
                  <li key={item.productId} className="flex gap-3.5 py-4">
                    <div className="relative h-[88px] w-[66px] shrink-0 overflow-hidden bg-sand">
                      {item.image && <Image src={item.image} alt={item.name} fill sizes="66px" className="object-cover" />}
                      <span className="absolute -right-0 -top-0 flex h-5 min-w-5 items-center justify-center rounded-bl bg-wine px-1 text-[10px] font-medium text-gold-pale">×{item.quantity}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[18px] leading-tight text-ink">{item.name}</p>
                      <p className="mt-1 text-[10.5px] uppercase tracking-[0.12em] text-muted">{item.sku}</p>
                      <p className="mt-1.5 text-[13px] font-medium text-ink">{formatINR(item.price * item.quantity)}</p>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Coupon */}
              <div className="border-t border-[#ece2d3] px-6 py-4">
                {coupon ? (
                  <div className="flex items-center justify-between gap-3 border border-dashed border-forest/40 bg-[#f2f7f3] px-3.5 py-2.5">
                    <div className="flex items-center gap-2 text-[12px] text-forest">
                      <Tag size={14} />
                      <span className="font-semibold tracking-wider">{coupon.code}</span>
                      <span className="text-forest/75">applied</span>
                    </div>
                    <button type="button" onClick={() => { setCoupon(null); setCouponMsg(null); setCouponInput(""); }} className="text-muted hover:text-wine" aria-label="Remove coupon">
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <div className="flex">
                    <div className="relative flex-1">
                      <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), void applyCoupon())}
                        placeholder="Coupon code"
                        className="h-10 w-full border border-[#d9ccba] bg-ivory pl-9 pr-3 text-[12.5px] uppercase tracking-wider outline-none focus:border-gold"
                      />
                    </div>
                    <button type="button" onClick={applyCoupon} disabled={couponLoading || !couponInput.trim()} className="h-10 shrink-0 bg-wine px-4 text-[10.5px] font-medium uppercase tracking-[0.16em] text-gold-pale transition-colors hover:bg-wine-deep disabled:opacity-50">
                      {couponLoading ? "…" : "Apply"}
                    </button>
                  </div>
                )}
                {couponMsg && (
                  <p className={cn("mt-2 text-[11.5px]", couponMsg.ok ? "text-forest" : "text-[#a33]")}>{couponMsg.text}</p>
                )}
                {!coupon && !couponMsg && (
                  <p className="mt-2 text-[11px] text-muted">Try <button type="button" onClick={() => setCouponInput("FESTIVE10")} className="font-medium text-wine underline decoration-gold underline-offset-2">FESTIVE10</button> for 10% off</p>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-2 border-t border-[#ece2d3] px-6 py-5 text-[13.5px]">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal (MRP)</span>
                  <span className="text-ink">{formatINR(subtotal + savings)}</span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-forest">
                    <span>Weave savings</span>
                    <span>− {formatINR(savings)}</span>
                  </div>
                )}
                {discount > 0 && (
                  <div className="flex justify-between text-forest">
                    <span>Coupon ({coupon?.code})</span>
                    <span>− {formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">Shipping</span>
                  <span className={cn("font-medium", shipping === 0 ? "text-forest" : "text-ink")}>{shipping === 0 ? "Complimentary" : formatINR(shipping)}</span>
                </div>
                {shipping > 0 && (
                  <p className="text-[11px] text-muted">Add {formatINR(shippingThreshold - (subtotal - discount))} more to unlock free shipping.</p>
                )}
                <div className="gold-rule my-3" />
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-[24px] text-wine">Total</span>
                  <span className="font-display text-[30px] font-medium text-wine">{formatINR(total)}</span>
                </div>
                <p className="text-[11px] text-muted">Inclusive of all taxes. {payment === "online" ? "Payment link will be shared after you place the order." : "Pay by cash or UPI on delivery."}</p>
              </div>

              <div className="px-6 pb-6">
                <button type="button" onClick={() => void placeOrder()} disabled={submitting} className="btn btn-wine hidden w-full lg:flex">
                  {submitting ? <><Loader2 size={15} className="animate-spin" /> Placing your order…</> : <><Lock size={13} /> Place Order · {formatINR(total)}</>}
                </button>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[10px] uppercase tracking-[0.08em] text-muted">
                  <span className="flex flex-col items-center gap-1.5"><ShieldCheck size={16} className="text-gold" /> Secure</span>
                  <span className="flex flex-col items-center gap-1.5"><Truck size={16} className="text-gold" /> Insured</span>
                  <span className="flex flex-col items-center gap-1.5"><MessageCircle size={16} className="text-gold" /> Concierge</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
