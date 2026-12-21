"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Clock,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  Star,
  Truck,
  XCircle,
} from "lucide-react";
import { cn, formatDate, formatDateTime, formatINR } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { ORDER_STATUS_META, ORDER_STATUS_FLOW, type Order, type OrderStatus } from "@/lib/types";
import { EmptyState, Modal, PageHeading, Spinner, Toast } from "./shared";

interface OrderRow extends Order {
  items: NonNullable<Order["items"]>;
  events: NonNullable<Order["events"]>;
}

const TABS: { key: string; label: string; match: (s: OrderStatus) => boolean }[] = [
  { key: "all", label: "All", match: () => true },
  { key: "new", label: "New", match: (s) => s === "placed" },
  { key: "progress", label: "In progress", match: (s) => ["confirmed", "finishing", "quality_check", "shipped", "out_for_delivery"].includes(s) },
  { key: "delivered", label: "Delivered", match: (s) => s === "delivered" },
  { key: "cancelled", label: "Cancelled", match: (s) => s === "cancelled" },
];

const ALL_STATUSES: OrderStatus[] = [...ORDER_STATUS_FLOW, "cancelled"];

function AdminStars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={12}
          strokeWidth={1.4}
          fill={n <= rating ? "currentColor" : "none"}
          className={n <= rating ? "text-gold" : "text-[#d5c5ad]"}
        />
      ))}
    </span>
  );
}

export function AdminOrders() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({ status: "placed" as OrderStatus, payment_status: "pending", location: "", note: "" });
  const [saving, setSaving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [liveToast, setLiveToast] = useState<string | null>(null);
  const [syncAt, setSyncAt] = useState<Date | null>(null);
  const openedParam = useRef(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setOrders(data.orders ?? []);
        setSyncAt(new Date());
        if (!openedParam.current) {
          openedParam.current = true;
          const wanted = new URLSearchParams(window.location.search).get("order");
          if (wanted) {
            const match = (data.orders as OrderRow[]).find((o) => o.order_number === wanted.toUpperCase());
            if (match) setSelectedId(match.id);
          }
        }
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Realtime: new orders, status changes, tracking events
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let timer: number | undefined;
    const channel = supabase
      .channel(`admin-orders-${Math.random().toString(36).slice(2, 8)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (payload: { eventType: string; new: Record<string, unknown> }) => {
        if (payload.eventType === "INSERT") {
          const row = payload.new as { order_number?: string; customer_name?: string; total?: number };
          setLiveToast(`New order ${row.order_number ?? ""} from ${row.customer_name ?? "a customer"} · ${formatINR(Number(row.total ?? 0))}`);
          window.setTimeout(() => setLiveToast(null), 6000);
        }
        window.clearTimeout(timer);
        timer = window.setTimeout(() => void load(true), 350);
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "order_events" }, () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => void load(true), 350);
      })
      .subscribe();
    const poll = window.setInterval(() => !document.hidden && void load(true), 25000);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [load]);

  const selected = orders.find((o) => o.id === selectedId) ?? null;

  // Initialise form when opening an order
  useEffect(() => {
    if (!selectedId) return;
    const o = orders.find((x) => x.id === selectedId);
    if (o) setForm({ status: o.status, payment_status: o.payment_status, location: "", note: "" });
    setSuccess(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: orders.length };
    for (const t of TABS) map[t.key] = orders.filter((o) => t.match(o.status)).length;
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const t = TABS.find((x) => x.key === tab) ?? TABS[0];
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (!t.match(o.status)) return false;
      if (!q) return true;
      return [o.order_number, o.customer_name, o.customer_email, o.customer_phone].join(" ").toLowerCase().includes(q);
    });
  }, [orders, tab, query]);

  const saveUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/orders/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setLiveToast(data.error || "Could not update order.");
        window.setTimeout(() => setLiveToast(null), 4000);
      } else {
        const updated = data.order as OrderRow;
        setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
        setForm((f) => ({ ...f, location: "", note: "" }));
        const msg = updated.status !== selected.status
          ? `Status updated to “${ORDER_STATUS_META[updated.status].label}”. Customer tracking is now live.`
          : "Order updated. Customer tracking is in sync.";
        setSuccess(msg);
        window.setTimeout(() => setSuccess(null), 5000);
      }
    } catch {
      setLiveToast("Network error. Please try again.");
      window.setTimeout(() => setLiveToast(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  const cancelOrder = async () => {
    if (!selected) return;
    if (!window.confirm(`Cancel ${selected.order_number}? Items will be restocked and the customer will see the cancellation immediately.`)) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/admin/orders/${selected.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setLiveToast(data.error || "Could not cancel order.");
        window.setTimeout(() => setLiveToast(null), 4000);
      } else {
        await load(true);
        const updated: OrderRow = { ...selected, status: "cancelled", payment_status: "refunded", events: [...selected.events, { id: `cancel-${Date.now()}`, status: "cancelled", title: "Order Cancelled", description: ORDER_STATUS_META.cancelled.description, created_at: new Date().toISOString() }] };
        setOrders((prev) => prev.map((o) => (o.id === selected.id ? updated : o)));
        setForm({ status: "cancelled", payment_status: "refunded", location: "", note: "" });
        setSuccess("Order cancelled. Stock has been restored to the loom room.");
        window.setTimeout(() => setSuccess(null), 5000);
      }
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div>
      <PageHeading
        title="Orders"
        subtitle="Follow every order from placement to delivery — updates reach the customer in real time."
        actions={
          <>
            <span className="flex items-center gap-2 rounded-sm border border-[#e3d7c6] bg-[#fffdf9] px-3 py-2 text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#7c5b22]">
              <span className="live-dot" /> Live · updated {syncAt ? syncAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }) : "…"}
            </span>
            <button type="button" onClick={() => void load(true)} className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#e3d7c6] bg-[#fffdf9] text-wine hover:border-wine" aria-label="Refresh orders">
              <RefreshCw size={14} />
            </button>
          </>
        }
      />

      {/* Tabs + search */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-sm px-3.5 py-2 text-[11.5px] font-medium transition-colors",
                tab === t.key ? "bg-wine text-gold-pale" : "bg-[#fffdf9] text-[#6c5a56] hover:bg-[#f4ecdf]",
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-1.5 py-0.5 text-[9.5px]", tab === t.key ? "bg-white/15 text-gold-pale" : "bg-[#f1e8da] text-muted")}>
                {counts[t.key] ?? 0}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-[290px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search order, customer, phone…" className="admin-input !pl-9" />
        </div>
      </div>

      {/* Table */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <Spinner label="Loading orders…" />
        ) : filtered.length === 0 ? (
          <EmptyState title="No orders here" text={query ? "Try a different search term or status filter." : "New orders will appear here the moment they are placed."} />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table w-full min-w-[1020px]">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Weaves</th>
                  <th>Total</th>
                  <th>Rating</th>
                  <th>Payment</th>
                  <th>Fulfilment status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => {
                  const meta = ORDER_STATUS_META[o.status];
                  return (
                    <tr key={o.id} onClick={() => setSelectedId(o.id)} className="cursor-pointer">
                      <td>
                        <p className="font-medium tracking-wide text-wine">{o.order_number}</p>
                        <p className="mt-0.5 text-[11px] text-muted">{formatDateTime(o.created_at)}</p>
                      </td>
                      <td>
                        <p className="font-medium text-ink">{o.customer_name}</p>
                        <p className="mt-0.5 text-[11.5px] text-muted">{o.customer_phone}</p>
                      </td>
                      <td>
                        <p className="max-w-[190px] truncate text-[12.5px] text-[#4a3a38]">{o.items[0]?.name ?? "—"}</p>
                        <p className="mt-0.5 text-[11px] text-muted">{o.items.reduce((s, i) => s + i.quantity, 0)} item(s)</p>
                      </td>
                      <td className="font-medium text-ink">{formatINR(o.total)}</td>
                      <td>
                        {o.rating ? (
                          <div className="flex items-center gap-1.5">
                            <AdminStars rating={Number(o.rating)} />
                            <span className="text-[11.5px] font-medium text-ink">{Number(o.rating)}.0</span>
                          </div>
                        ) : (
                          <span className="text-[11.5px] text-muted">—</span>
                        )}
                      </td>
                      <td>
                        <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#5e4c48]">{o.payment_method === "cod" ? "COD" : "Online"}</p>
                        <span className={cn("mt-1 inline-block rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em]", o.payment_status === "paid" ? "bg-[#e9f3ec] text-forest" : o.payment_status === "refunded" ? "bg-[#f1e8e8] text-[#8a4a4a]" : "bg-[#fbf0dc] text-[#996515]")}>
                          {o.payment_status}
                        </span>
                      </td>
                      <td>
                        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]" style={{ background: `${meta.color}18`, color: meta.color }}>
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta.color }} /> {meta.label}
                        </span>
                      </td>
                      <td>
                        <button type="button" onClick={(e) => { e.stopPropagation(); setSelectedId(o.id); }} className="rounded-sm border border-[#e2d7c7] px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.1em] text-wine transition-colors hover:border-wine hover:bg-wine hover:text-gold-pale">
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order detail modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={selected ? `Order ${selected.order_number}` : ""}
        subtitle={selected ? `Placed ${formatDateTime(selected.created_at)} · ${selected.items.reduce((s, i) => s + i.quantity, 0)} item(s)` : ""}
        width="2xl"
        footer={
          selected && (
            <>
              {selected.status !== "delivered" && selected.status !== "cancelled" && (
                <button type="button" onClick={cancelOrder} disabled={cancelling} className="mr-auto inline-flex items-center gap-1.5 rounded-sm border border-[#d6a5a5] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#9b2c2c] transition-colors hover:bg-[#fbf1f1] disabled:opacity-50">
                  <XCircle size={14} /> {cancelling ? "Cancelling…" : "Cancel & restock"}
                </button>
              )}
              <button type="button" onClick={() => setSelectedId(null)} className="rounded-sm border border-[#e2d7c7] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#6c5a56] hover:border-wine hover:text-wine">
                Close
              </button>
              <button type="button" onClick={saveUpdate} disabled={saving} className="btn btn-wine !px-5 !py-2.5 !text-[10.5px]">
                {saving ? "Saving…" : <><Check size={14} /> Save &amp; Sync Tracking</>}
              </button>
            </>
          )
        }
      >
        {selected && (
          <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
            {/* Left: update + timeline */}
            <div className="space-y-5">
              {success && (
                <p className="flex items-start gap-2 border border-[#cfe3d5] bg-[#f2f8f4] px-4 py-3 text-[12.5px] leading-relaxed text-forest">
                  <Check size={15} className="mt-0.5 shrink-0" /> {success}
                </p>
              )}

              <div className="rounded-sm border border-[#e9dfd0] bg-[#fbf8f2] p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <Truck size={15} className="text-gold" />
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine">Update fulfilment</h3>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                  Changing the status adds a tracking event and updates the customer&apos;s live tracking page within seconds.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="admin-label" htmlFor="ord-status">Order status</label>
                    <select id="ord-status" className="admin-input" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as OrderStatus }))}>
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>{ORDER_STATUS_META[s].label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="ord-pay">Payment status</label>
                    <select id="ord-pay" className="admin-input" value={form.payment_status} onChange={(e) => setForm((f) => ({ ...f, payment_status: e.target.value }))}>
                      {["pending", "paid", "failed", "refunded"].map((s) => (
                        <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="ord-loc">Location (optional)</label>
                    <input id="ord-loc" className="admin-input" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="e.g. Chennai Hub / Pune" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="admin-label" htmlFor="ord-note">Note for customer (optional)</label>
                    <input id="ord-note" className="admin-input" value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} placeholder="Adds a custom message to the tracking timeline" />
                  </div>
                </div>
                {form.status === "delivered" && selected.payment_method === "cod" && form.payment_status === "pending" && (
                  <p className="mt-3 rounded-sm bg-[#fbf0dc] px-3 py-2 text-[11.5px] text-[#8a5a15]">COD orders are automatically marked as paid when delivered.</p>
                )}
              </div>

              <div>
                <h3 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-wine">
                  <Clock size={14} className="text-gold" /> Tracking timeline
                </h3>
                <ol className="relative mt-4 space-y-4 border-l border-[#e6dac8] pl-5">
                  {selected.events.length === 0 && <li className="text-[12.5px] text-muted">No events recorded yet.</li>}
                  {selected.events.map((ev) => {
                    const meta = ORDER_STATUS_META[ev.status] ?? ORDER_STATUS_META.placed;
                    return (
                      <li key={ev.id} className="relative">
                        <span className="absolute -left-[26px] top-1 h-3 w-3 rounded-full border-2 border-[#fffdf9]" style={{ background: meta.color }} />
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                          <p className="text-[13px] font-medium text-ink">{ev.title}</p>
                          <span className="text-[10.5px] text-muted">{formatDateTime(ev.created_at)}</span>
                        </div>
                        {ev.description && <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{ev.description}</p>}
                        {ev.location && <p className="mt-1 inline-flex items-center gap-1 text-[10.5px] uppercase tracking-[0.08em] text-[#9a7b43]"><MapPin size={10} /> {ev.location}</p>}
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            {/* Right: customer, items, totals */}
            <div className="space-y-4">
              <div className="rounded-sm border border-[#e9dfd0] bg-[#fffdf9] p-4 sm:p-5">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine">Customer</h3>
                <p className="mt-2.5 font-display text-[21px] leading-tight text-ink">{selected.customer_name}</p>
                <div className="mt-2 space-y-1.5 text-[12.5px] text-[#5c4a46]">
                  <a href={`mailto:${selected.customer_email}`} className="flex items-center gap-2 hover:text-wine"><Mail size={13} className="text-gold" /> {selected.customer_email}</a>
                  <a href={`tel:${selected.customer_phone}`} className="flex items-center gap-2 hover:text-wine"><Phone size={13} className="text-gold" /> {selected.customer_phone}</a>
                  <p className="flex items-start gap-2 pt-1 leading-relaxed">
                    <MapPin size={13} className="mt-1 shrink-0 text-gold" />
                    <span>
                      {selected.shipping_address.line1}
                      {selected.shipping_address.line2 ? `, ${selected.shipping_address.line2}` : ""}
                      <br />
                      {selected.shipping_address.city}, {selected.shipping_address.state} — {selected.shipping_address.pincode}
                      <br />
                      {selected.shipping_address.country ?? "India"}
                    </span>
                  </p>
                </div>
                {selected.notes && (
                  <p className="mt-3 rounded-sm bg-[#fbf5ea] px-3 py-2 text-[12px] italic leading-relaxed text-[#6c5a56]">Note from customer: “{selected.notes}”</p>
                )}

                <div className="mt-4 border-t border-[#f0e7da] pt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Customer rating</p>
                  {selected.rating ? (
                    <>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <AdminStars rating={Number(selected.rating)} />
                        <span className="text-[12.5px] font-medium text-ink">{Number(selected.rating)}.0 / 5</span>
                        {selected.rated_at && <span className="text-[10.5px] text-muted">· {formatDateTime(selected.rated_at)}</span>}
                      </div>
                      {selected.review ? (
                        <p className="mt-2 rounded-sm bg-[#fbf5ea] px-3 py-2 font-display text-[17px] italic leading-[1.5] text-[#3b2b2a]">
                          &ldquo;{selected.review}&rdquo;
                        </p>
                      ) : (
                        <p className="mt-1.5 text-[11.5px] text-muted">No written review — star rating only.</p>
                      )}
                    </>
                  ) : (
                    <p className="mt-1.5 text-[12px] text-muted">Not rated yet. The customer can rate this order from their account or live tracking page.</p>
                  )}
                </div>
              </div>

              <div className="rounded-sm border border-[#e9dfd0] bg-[#fffdf9] p-4 sm:p-5">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-wine">Items</h3>
                <ul className="mt-3 divide-y divide-[#f1e8db]">
                  {selected.items.map((it) => (
                    <li key={it.id ?? it.name} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="relative h-[66px] w-[50px] shrink-0 overflow-hidden rounded-sm bg-sand">
                        {it.image && <Image src={it.image} alt={it.name} fill sizes="50px" className="object-cover" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-[18px] leading-tight text-ink">{it.name}</p>
                        <p className="mt-0.5 text-[11.5px] text-muted">Qty {it.quantity} × {formatINR(it.price)}</p>
                      </div>
                      <p className="shrink-0 text-[13px] font-medium text-ink">{formatINR(it.line_total)}</p>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 space-y-1.5 border-t border-[#eee4d6] pt-4 text-[12.5px]">
                  <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatINR(selected.subtotal)}</span></div>
                  {selected.discount > 0 && <div className="flex justify-between text-forest"><span>Discount {selected.coupon_code ? `(${selected.coupon_code})` : ""}</span><span>− {formatINR(selected.discount)}</span></div>}
                  <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{selected.shipping === 0 ? "Complimentary" : formatINR(selected.shipping)}</span></div>
                  <div className="flex justify-between border-t border-[#eee4d6] pt-2 font-display text-[21px] font-medium text-wine"><span>Total</span><span>{formatINR(selected.total)}</span></div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-full bg-[#f4ecdf] px-2.5 py-1 font-medium uppercase tracking-[0.08em] text-[#7c5b22]">
                    {selected.payment_method === "cod" ? "Cash on Delivery" : "Online payment · UPI / Card"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-muted"><Package size={12} /> {selected.items.reduce((s, i) => s + i.quantity, 0)} unit(s)</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Toast message={liveToast} tone="success" />
    </div>
  );
}
