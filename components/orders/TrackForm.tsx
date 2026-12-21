"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Loader2, PackageSearch, ShieldCheck } from "lucide-react";

interface SavedOrder {
  order_number: string;
  token: string;
  created_at: string;
}

export function TrackForm() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState("");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedOrder[]>([]);

  useEffect(() => {
    try {
      const list = JSON.parse(localStorage.getItem("prahamya_orders") || "[]");
      if (Array.isArray(list)) setSaved(list.slice(0, 4));
    } catch {
      /* ignore */
    }
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const num = orderNumber.trim().toUpperCase();
    const c = contact.trim();
    if (!num) return setError("Please enter your order ID.");
    if (!c) return setError("Enter the email address or mobile number used at checkout.");
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(num)}?contact=${encodeURIComponent(c)}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "We couldn't find an order with those details.");
        setLoading(false);
        return;
      }
      router.push(`/orders/${encodeURIComponent(data.order_number)}?contact=${encodeURIComponent(c)}`);
    } catch {
      setError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
      {/* Form */}
      <div>
        <p className="eyebrow eyebrow-dark flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold" /> Order tracking
        </p>
        <h1 className="mt-3 font-display text-[44px] leading-[0.98] text-wine sm:text-[56px]">
          Follow your weave, <em className="font-normal">from loom to home.</em>
        </h1>
        <p className="mt-5 max-w-[520px] text-[15px] leading-[1.9] text-[#5c4a46]">
          Enter your order ID along with the email or mobile number you used at checkout. Every update from our atelier
          and delivery partner appears here in real time.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-4 border border-[#e7dccb] bg-ivory p-6 shadow-[0_25px_60px_-45px_rgba(58,11,24,0.55)] md:p-7">
          <div>
            <label className="field-label" htmlFor="track-order">Order ID</label>
            <input
              id="track-order"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="e.g. PRG-20261221-A00001"
              className="field uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal"
              autoComplete="off"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="track-contact">Email or mobile number used at checkout</label>
            <input
              id="track-contact"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="you@example.com or +91 98400 12345"
              className="field"
              autoComplete="email"
            />
          </div>
          {error && <p className="border border-[#eccaca] bg-[#fbf1f1] px-3.5 py-2.5 text-[12.5px] text-[#8f2c2c]">{error}</p>}
          <button type="submit" disabled={loading} className="btn btn-wine w-full">
            {loading ? <Loader2 size={15} className="animate-spin" /> : <PackageSearch size={15} />} Track My Order
          </button>
          <p className="text-center text-[11.5px] text-muted">
            Your order ID starts with <span className="font-medium text-ink">PRG-</span> and was sent to your email &amp; WhatsApp.
          </p>
        </form>

        {saved.length > 0 && (
          <div className="mt-7">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-muted">Orders placed on this device</p>
            <ul className="mt-3 space-y-2.5">
              {saved.map((o) => (
                <li key={o.order_number + o.token}>
                  <Link
                    href={`/orders/${o.order_number}?token=${o.token}`}
                    className="group flex items-center justify-between gap-4 border border-[#e3d7c6] bg-ivory px-4 py-3 transition-colors hover:border-gold"
                  >
                    <span>
                      <span className="block text-[12.5px] font-medium tracking-wide text-wine">{o.order_number}</span>
                      <span className="text-[11px] text-muted">Placed {new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                    </span>
                    <ArrowRight size={15} className="text-gold transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Info panel */}
      <div className="relative">
        <div className="wine-texture relative overflow-hidden p-8 text-[#f3e6d4] md:p-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-[280px] w-[280px] rounded-full bg-gold/15 blur-3xl" />
          <p className="eyebrow">The Prahamya promise</p>
          <h2 className="mt-2 font-display text-[34px] leading-[1.08] text-[#fcf2e2]">
            Every step, <em className="font-normal text-gold-light">in the open.</em>
          </h2>
          <ul className="relative mt-8 space-y-6">
            {[
              { icon: ShieldCheck, title: "Order confirmed", text: "We reserve your saree and confirm your details personally." },
              { icon: Clock, title: "Hand-finished with care", text: "Fall stitching, tassels and a 12-point handloom quality check." },
              { icon: PackageSearch, title: "Insured, tracked delivery", text: "Muslin-wrapped and tracked door-to-door until it reaches you." },
            ].map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-[#260810]/60 text-gold">
                  <Icon size={19} strokeWidth={1.5} />
                </span>
                <div>
                  <p className="text-[9.5px] font-medium uppercase tracking-[0.2em] text-gold-pale/55">Step 0{i + 1}</p>
                  <h3 className="mt-0.5 font-display text-[23px] leading-tight text-[#fcf2e2]">{title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#e7d8c4]/80">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="gold-rule my-8" />
          <p className="text-[12.5px] leading-relaxed text-[#e7d8c4]/80">
            Need help with an order? Our concierge is available Mon–Sat, 10 AM – 7 PM IST on WhatsApp and phone.
          </p>
          <Link href="/expert" className="btn btn-gold mt-5">
            Talk to our Expert <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
