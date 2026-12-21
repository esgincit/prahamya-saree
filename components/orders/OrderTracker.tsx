"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  BadgeCheck,
  Check,
  ClipboardCheck,
  Home,
  Loader2,
  MessageCircle,
  Package,
  Phone,
  RefreshCw,
  Scissors,
  ShieldCheck,
  Sparkles,
  Truck,
  XCircle,
} from "lucide-react";
import { cn, estimatedDelivery, formatDateTime, formatINR } from "@/lib/format";
import { ORDER_STATUS_FLOW, ORDER_STATUS_META, type Order, type OrderStatus } from "@/lib/types";
import { OrderRating } from "./OrderRating";

const STEP_ICONS: Record<OrderStatus, typeof ClipboardCheck> = {
  placed: ClipboardCheck,
  confirmed: BadgeCheck,
  finishing: Scissors,
  quality_check: ShieldCheck,
  shipped: Package,
  out_for_delivery: Truck,
  delivered: Home,
  cancelled: XCircle,
};

export function OrderTracker({
  orderNumber,
  whatsapp,
}: {
  orderNumber: string;
  whatsapp: string;
}) {
  const [token, setToken] = useState<string | null>(null);
  const [contact, setContact] = useState<string | null>(null);
  const [credReady, setCredReady] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unlockValue, setUnlockValue] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [statusChanged, setStatusChanged] = useState(false);
  const [isNew, setIsNew] = useState(false);

  // Resolve credentials from URL or this device's saved orders
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get("token");
    const urlContact = params.get("contact");
    setIsNew(params.get("new") === "1");
    if (urlToken) {
      setToken(urlToken);
    } else if (!urlContact) {
      try {
        const saved = JSON.parse(localStorage.getItem("prahamya_orders") || "[]") as Array<{ order_number: string; token: string }>;
        const match = saved.find((o) => o.order_number.toUpperCase() === orderNumber.toUpperCase());
        if (match?.token) setToken(match.token);
      } catch {
        /* ignore */
      }
    }
    if (urlContact) setContact(urlContact);
    setCredReady(true);
  }, [orderNumber]);

  const fetchOrder = useCallback(
    async (silent = false) => {
      if (!token && !contact) return;
      if (!silent) setLoading(true);
      try {
        const qs = token ? `token=${encodeURIComponent(token)}` : `contact=${encodeURIComponent(contact!)}`;
        const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}?${qs}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "We couldn't find this order.");
        } else {
          setError(null);
          setOrder((prev) => {
            if (prev && prev.status !== data.status) {
              setStatusChanged(true);
              window.setTimeout(() => setStatusChanged(false), 4500);
            }
            return data as Order;
          });
          setLastSync(new Date());
        }
      } catch {
        if (!silent) setError("Network error. Please check your connection and try again.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [orderNumber, token, contact],
  );

  // Initial load + live polling every 5 seconds until terminal state
  useEffect(() => {
    if (!credReady || (!token && !contact)) return;
    void fetchOrder(false);
  }, [credReady, token, contact, fetchOrder]);

  useEffect(() => {
    if (!token && !contact) return;
    if (order && (order.status === "delivered" || order.status === "cancelled")) return;
    const id = window.setInterval(() => {
      if (!document.hidden) void fetchOrder(true);
    }, 5000);
    return () => window.clearInterval(id);
  }, [token, contact, order, fetchOrder]);

  const submitUnlock = async (e: FormEvent) => {
    e.preventDefault();
    const value = unlockValue.trim();
    if (!value) return;
    setUnlocking(true);
    setUnlockError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}?contact=${encodeURIComponent(value)}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setUnlockError(data.error || "Details did not match.");
      } else {
        setContact(value);
        setOrder(data as Order);
        setLastSync(new Date());
      }
    } catch {
      setUnlockError("Network error. Please try again.");
    } finally {
      setUnlocking(false);
    }
  };

  const steps = useMemo(() => {
    const flow: OrderStatus[] = order?.status === "cancelled" ? ["placed", "confirmed", "cancelled"] : ORDER_STATUS_FLOW;
    const currentIdx = order ? flow.indexOf(order.status) : -1;
    return flow.map((status, idx) => {
      const meta = ORDER_STATUS_META[status];
      const event = [...(order?.events ?? [])].reverse().find((e) => e.status === status);
      const cancelledEarly = order?.status === "cancelled" && status === "confirmed" && !event;
      return {
        status,
        meta,
        event,
        state: idx < currentIdx ? "done" : idx === currentIdx ? "current" : "upcoming",
        skipped: cancelledEarly,
      } as const;
    });
  }, [order]);

  const waHref = `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Namaste Prahamya! I need help with my order ${orderNumber}.`)}`;

  // ───────── No credentials yet: ask for email/phone ─────────
  if (credReady && !token && !contact) {
    return (
      <section className="paper-texture flex min-h-[62vh] items-center py-16">
        <div className="shell mx-auto max-w-[500px]">
          <div className="border border-[#e7dccb] bg-ivory p-8 shadow-[0_25px_60px_-40px_rgba(58,11,24,0.5)] md:p-10">
            <p className="eyebrow eyebrow-dark">Private order view</p>
            <h1 className="mt-2 font-display text-[36px] leading-tight text-wine">Verify it&apos;s you</h1>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              Enter the email address or mobile number used while placing order{" "}
              <strong className="font-medium text-ink">{orderNumber.toUpperCase()}</strong> to see its live status.
            </p>
            <form onSubmit={submitUnlock} className="mt-6 space-y-3">
              <input
                value={unlockValue}
                onChange={(e) => setUnlockValue(e.target.value)}
                placeholder="Email address or mobile number"
                className="field"
                autoFocus
              />
              {unlockError && <p className="text-[12px] text-[#a33]">{unlockError}</p>}
              <button type="submit" disabled={unlocking || !unlockValue.trim()} className="btn btn-wine w-full">
                {unlocking ? <Loader2 size={14} className="animate-spin" /> : null} View My Order
              </button>
            </form>
            <p className="mt-5 text-center text-[12px] text-muted">
              Have your Order ID and email?{" "}
              <Link href="/track" className="text-wine underline decoration-gold underline-offset-4">Go to Track Order</Link>
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (loading && !order) {
    return (
      <section className="bg-cream py-12">
        <div className="shell mx-auto max-w-[1100px]">
          <div className="skeleton h-36 w-full" />
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="skeleton h-[520px] w-full" />
            <div className="skeleton h-[420px] w-full" />
          </div>
        </div>
      </section>
    );
  }

  if (error && !order) {
    return (
      <section className="paper-texture flex min-h-[60vh] items-center py-16">
        <div className="shell text-center">
          <span className="font-display text-[64px] leading-none text-gold/60">✦</span>
          <h1 className="mt-3 font-display text-[36px] text-wine">We couldn&apos;t find that order</h1>
          <p className="mx-auto mt-2 max-w-[420px] text-[14px] text-muted">{error}</p>
          <Link href="/track" className="btn btn-wine mt-6">Track another order</Link>
        </div>
      </section>
    );
  }

  if (!order) return null;

  const meta = ORDER_STATUS_META[order.status];
  const isTerminal = order.status === "delivered" || order.status === "cancelled";
  const firstName = order.customer_name.split(" ")[0];
  const addr = order.shipping_address;

  return (
    <section className="bg-cream pb-20 pt-8 md:pt-10">
      <div className="shell mx-auto max-w-[1160px]">
        {/* Confirmation / page heading */}
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#e7dccb] pb-7 md:flex-row md:items-end">
          <div>
            <Link href="/shop" className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted hover:text-wine">
              ← Back to the boutique
            </Link>
            {isNew && order.status === "placed" ? (
              <>
                <p className="eyebrow eyebrow-dark mt-4">Order confirmed · We&apos;re honoured</p>
                <h1 className="mt-1.5 font-display text-[40px] leading-[1.02] text-wine sm:text-[48px]">
                  Thank you, <em className="font-normal">{firstName}</em>.
                </h1>
                <p className="mt-2.5 max-w-[560px] text-[14px] leading-relaxed text-muted">
                  Your weave has been reserved and is now in the caring hands of our atelier. Bookmark this page — it updates live as your saree journeys to you.
                </p>
                <p className="mt-2 text-[11.5px] uppercase tracking-[0.14em] text-[#8a6b35]">
                  Order reference <span className="font-semibold text-wine">{order.order_number}</span>
                </p>
              </>
            ) : (
              <>
                <p className="eyebrow eyebrow-dark mt-4">Live order tracking</p>
                <h1 className="mt-1.5 font-display text-[40px] leading-[1.02] text-wine sm:text-[46px]">
                  Order <em className="font-normal">{order.order_number}</em>
                </h1>
              </>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 rounded-full border border-[#dce8df] bg-[#f2f8f4] px-3.5 py-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-forest">
              <span className={cn("live-dot", isTerminal && "live-dot-amber")} />
              {isTerminal ? "Tracking closed" : "Auto-updating every 5s"}
            </span>
            <button
              type="button"
              onClick={() => {
                setRefreshing(true);
                void fetchOrder(true);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dfd3c2] text-wine transition-colors hover:bg-wine hover:text-gold-pale"
              aria-label="Refresh order status"
            >
              <RefreshCw size={14} className={cn(refreshing && "animate-spin")} />
            </button>
          </div>
        </div>

        {statusChanged && (
          <div className="mt-5 flex animate-fade-up items-center gap-3 border border-gold/50 bg-[#fbf4e6] px-5 py-3.5 text-[13px] text-wine">
            <Sparkles size={15} className="text-gold" />
            Your order just moved to <strong className="font-medium">{meta.label}</strong>. {meta.description}
          </div>
        )}

        {/* Status banner */}
        <div className="relative mt-7 overflow-hidden bg-[#2a0812] px-6 py-7 text-[#f7ead7] md:px-9 md:py-8">
          <div className="pointer-events-none absolute -right-20 -top-24 h-[300px] w-[300px] rounded-full bg-gold/15 blur-3xl" />
          <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-gold-pale/35"
                style={{ background: `${meta.color}cc` }}
              >
                {(() => {
                  const Icon = STEP_ICONS[order.status];
                  return <Icon size={25} strokeWidth={1.5} className="text-gold-pale" />;
                })()}
              </span>
              <div>
                <p className="text-[9.5px] font-medium uppercase tracking-[0.22em] text-gold-light">Current status</p>
                <h2 className="mt-1 font-display text-[32px] leading-none text-[#fcf2e2] md:text-[38px]">{meta.label}</h2>
                <p className="mt-2 max-w-[540px] text-[13px] leading-relaxed text-[#e9dccb]/80">{meta.description}</p>
              </div>
            </div>
            <div className="grid shrink-0 grid-cols-2 gap-x-8 gap-y-3 border-t border-gold/20 pt-5 text-[12px] md:block md:space-y-3 md:border-l md:border-t-0 md:pl-8 md:pt-0">
              <div>
                <p className="text-[9px] uppercase tracking-[0.18em] text-gold-pale/55">Order placed</p>
                <p className="mt-0.5 font-medium">{formatDateTime(order.created_at)}</p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-[0.18em] text-gold-pale/55">Delivery</p>
                <p className="mt-0.5 font-medium">{estimatedDelivery(order.created_at, order.status)}</p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-[0.18em] text-gold-pale/55">Order total</p>
                <p className="mt-0.5 font-medium">{formatINR(order.total)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Star rating for this order */}
        {order.status !== "cancelled" && (
          <div className="mt-5 border border-[#e9dfd0] bg-ivory px-5 py-5 sm:px-6 md:px-8">
            <div className="grid gap-4 lg:grid-cols-[0.78fr_1.22fr] lg:items-center lg:gap-10">
              <div>
                <p className="eyebrow eyebrow-dark flex items-center gap-2.5">
                  <span className="inline-block h-px w-6 bg-gold" /> Your feedback
                </p>
                <h3 className="mt-2 font-display text-[26px] leading-tight text-ink">Rate this order</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                  How was your Prahamya experience? Your star rating helps our weavers, stylists and delivery team keep improving.
                </p>
              </div>
              <OrderRating
                orderNumber={order.order_number}
                token={token}
                contact={contact}
                initialRating={order.rating ?? null}
                initialReview={order.review ?? null}
                initialRatedAt={order.rated_at ?? null}
                onRated={(r) =>
                  setOrder((prev) => (prev ? { ...prev, rating: r.rating, review: r.review, rated_at: r.rated_at } : prev))
                }
              />
            </div>
          </div>
        )}

        <div className="mt-7 grid gap-7 lg:grid-cols-[1.35fr_0.65fr]">
          {/* ───────── Timeline ───────── */}
          <div className="border border-[#e9dfd0] bg-ivory p-6 md:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[28px] leading-none text-ink">The journey of your weave</h2>
              {lastSync && (
                <span className="hidden text-[10.5px] text-muted sm:block">
                  Synced {lastSync.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true })}
                </span>
              )}
            </div>

            <ol className="relative mt-8">
              {/* vertical line */}
              <span className="absolute left-[19px] top-3 h-[calc(100%-48px)] w-px bg-[#e6dac8]" aria-hidden />
              {steps.map((step) => {
                const Icon = STEP_ICONS[step.status];
                const isDone = step.state === "done";
                const isCurrent = step.state === "current";
                const active = isDone || isCurrent;
                return (
                  <li key={step.status} className="relative flex gap-4 pb-8 last:pb-0 md:gap-5">
                    <span
                      className={cn(
                        "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-all",
                        isCurrent && !step.skipped
                          ? "border-gold bg-wine text-gold-pale shadow-[0_0_0_5px_rgba(193,154,75,0.18)]"
                          : isDone
                            ? "border-wine bg-wine text-gold-pale"
                            : "border-[#e2d6c5] bg-ivory text-[#b9aa98]",
                        step.status === "cancelled" && "border-[#b34747] bg-[#b34747] text-white",
                      )}
                    >
                      <Icon size={17} strokeWidth={1.6} />
                    </span>
                    <div className={cn("min-w-0 flex-1 pt-0.5", !active && "opacity-60")}>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className={cn("font-display text-[22px] leading-none", isCurrent ? "text-wine" : "text-ink")}>
                          {step.event?.title ?? step.meta.label}
                        </h3>
                        {isCurrent && !isTerminal && (
                          <span className="inline-flex items-center gap-1.5 bg-[#f6ecda] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#8a6526]">
                            <span className="live-dot live-dot-amber scale-75" /> In progress
                          </span>
                        )}
                        {isCurrent && order.status === "delivered" && (
                          <span className="inline-flex items-center gap-1 bg-[#e9f3ec] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest">
                            <Check size={10} strokeWidth={3} /> Completed
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#64524e]">
                        {step.event?.description ?? (step.status === "cancelled" ? "This order was cancelled." : step.meta.description)}
                      </p>
                      {(step.event || isCurrent) && (
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
                          <span className="font-medium text-[#7a5c2a]">
                            {formatDateTime(step.event?.created_at ?? order.updated_at ?? order.created_at)}
                          </span>
                          {step.event?.location && <span className="inline-flex items-center gap-1"><span className="h-1 w-1 rounded-full bg-gold" /> {step.event.location}</span>}
                          {!step.event && <span>Awaiting update</span>}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[#eee4d6] pt-5 sm:flex-row sm:items-center">
              <p className="text-[12px] leading-relaxed text-muted">
                Status updates sync automatically. You can also refresh anytime or track from any device using your order ID.
              </p>
              <Link href="/track" className="btn-link shrink-0 text-[10px]">Track another order</Link>
            </div>
          </div>

          {/* ───────── Summary sidebar ───────── */}
          <aside className="space-y-5">
            {/* Items */}
            <div className="border border-[#e9dfd0] bg-ivory">
              <div className="border-b border-[#eee4d6] px-6 py-4">
                <h2 className="font-display text-[24px] leading-none text-wine">In this parcel</h2>
              </div>
              <ul className="divide-y divide-[#f1e8db] px-6">
                {(order.items ?? []).map((item) => (
                  <li key={item.id ?? item.name} className="flex gap-3.5 py-4">
                    <Link href={`/product/${item.slug}`} className="relative h-[86px] w-[64px] shrink-0 overflow-hidden bg-sand">
                      {item.image && <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link href={`/product/${item.slug}`} className="font-display text-[18px] leading-tight text-ink hover:text-wine">
                        {item.name}
                      </Link>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-muted">Qty {item.quantity}</p>
                      <p className="mt-1 text-[13px] font-medium text-ink">{formatINR(item.line_total)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="space-y-1.5 border-t border-[#eee4d6] px-6 py-4 text-[13px]">
                <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatINR(order.subtotal)}</span></div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-forest">
                    <span>Discount {order.coupon_code ? `(${order.coupon_code})` : ""}</span>
                    <span>− {formatINR(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">Shipping</span>
                  <span>{order.shipping === 0 ? "Complimentary" : formatINR(order.shipping)}</span>
                </div>
                <div className="gold-rule my-2.5" />
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-[22px] text-wine">Total</span>
                  <span className="font-display text-[25px] font-medium text-wine">{formatINR(order.total)}</span>
                </div>
                <p className="text-[11px] text-muted">
                  {order.payment_method === "cod" ? "Cash on Delivery" : "Online payment (UPI / Card / Netbanking)"} ·{" "}
                  <span className="capitalize">{order.payment_status}</span>
                </p>
              </div>
            </div>

            {/* Delivery address */}
            <div className="border border-[#e9dfd0] bg-ivory p-6">
              <h3 className="font-display text-[23px] leading-none text-wine">Delivering to</h3>
              <p className="mt-3 text-[13.5px] font-medium text-ink">{order.customer_name}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">
                {addr.line1}
                {addr.line2 ? `, ${addr.line2}` : ""}
                <br />
                {addr.city}, {addr.state} — {addr.pincode}
                <br />
                {addr.country ?? "India"}
              </p>
              <div className="mt-4 space-y-1.5 border-t border-[#f0e7da] pt-4 text-[12.5px] text-muted">
                <p className="flex items-center gap-2"><Phone size={13} className="text-gold" /> {order.customer_phone}</p>
                <p className="flex items-center gap-2 break-all"><MessageCircle size={13} className="text-gold" /> {order.customer_email}</p>
              </div>
              {order.notes && (
                <p className="mt-3 border-l-2 border-gold/50 bg-[#fbf6ee] px-3 py-2 text-[12px] italic text-muted">“{order.notes}”</p>
              )}
            </div>

            {/* Help */}
            <div className="wine-texture p-6 text-[#f1e3d0]">
              <p className="eyebrow">Need a hand?</p>
              <h3 className="mt-2 font-display text-[25px] leading-tight text-[#fcf2e2]">Your personal concierge is here.</h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[#e6d7c5]/80">
                Questions about delivery, blouse stitching or your weave? We usually reply within minutes.
              </p>
              <div className="mt-4 space-y-2.5">
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-gold w-full !py-3 !text-[10px]">
                  <MessageCircle size={14} /> WhatsApp us about this order
                </a>
                <Link href="/expert" className="btn btn-outline-light w-full !py-3 !text-[10px]">
                  <Sparkles size={13} /> Talk to our Expert
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
