"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CalendarDays,
  IndianRupee,
  Plus,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";
import { cn, formatDate, formatINR } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { ORDER_STATUS_META, type OrderStatus } from "@/lib/types";

interface DashData {
  stats: {
    revenue: number;
    ordersCount: number;
    pendingOrders: number;
    deliveredCount: number;
    productsCount: number;
    activeProducts: number;
    lowStockCount: number;
    outOfStockCount: number;
    totalStock: number;
    customers: number;
    newInquiries: number;
    avgOrderValue: number;
  };
  days: { key: string; label: string; revenue: number; orders: number }[];
  topProducts: { name: string; units: number; revenue: number }[];
  catSales: Record<string, number>;
  statusCounts: Record<string, number>;
  lowStock: { id: string; name: string; stock: number; images: string[]; category_slug: string }[];
  recentOrders: {
    id: string;
    order_number: string;
    customer_name: string;
    created_at: string;
    total: number;
    status: OrderStatus;
    items: { name: string; quantity: number }[];
  }[];
  inquiries: { id: string; name: string; occasion: string; created_at: string; status: string }[];
}

export function AdminDashboard({ adminEmail }: { adminEmail: string }) {
  const [data, setData] = useState<DashData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncAt, setSyncAt] = useState<Date | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to load dashboard");
      setData(json);
      setError(null);
      setSyncAt(new Date());
    } catch (err) {
      if (!silent) setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let timer: number | undefined;
    const trigger = (label?: string) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        void load(true);
        if (label) {
          setFlash(label);
          window.setTimeout(() => setFlash(null), 4000);
        }
      }, 500);
    };
    const channel = supabase
      .channel(`admin-dash-${Math.random().toString(36).slice(2, 8)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => trigger())
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => trigger())
      .on("postgres_changes", { event: "*", schema: "public", table: "inquiries" }, () => trigger())
      .subscribe();
    const poll = window.setInterval(() => {
      if (!document.hidden) void load(true);
    }, 30000);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [load]);

  if (loading && !data) {
    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => <div key={n} className="skeleton h-[132px] rounded" />)}
        </div>
        <div className="grid gap-5 xl:grid-cols-12">
          <div className="skeleton h-[340px] rounded xl:col-span-8" />
          <div className="skeleton h-[340px] rounded xl:col-span-4" />
        </div>
        <div className="skeleton h-[300px] rounded" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="admin-card p-10 text-center">
        <p className="font-display text-[26px] text-wine">We couldn&apos;t load the dashboard</p>
        <p className="mt-2 text-[13px] text-muted">{error}</p>
        <button type="button" onClick={() => void load()} className="btn btn-wine mt-5">Try again</button>
      </div>
    );
  }

  const { stats, days, statusCounts, recentOrders, lowStock, topProducts, inquiries } = data;
  const maxDay = Math.max(...days.map((d) => d.revenue), 1);
  const weekTotal = days.reduce((s, d) => s + d.revenue, 0);
  const totalStatus = Object.values(statusCounts).reduce((s, n) => s + n, 0) || 1;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const cards = [
    {
      label: "Total revenue",
      value: formatINR(stats.revenue),
      sub: `Avg. order ${formatINR(stats.avgOrderValue)} · excl. cancelled`,
      icon: IndianRupee,
      accent: "bg-wine text-gold-pale",
    },
    {
      label: "Orders",
      value: String(stats.ordersCount),
      sub: `${stats.pendingOrders} in progress · ${stats.deliveredCount} delivered`,
      icon: ShoppingBag,
      accent: "bg-[#f3e7d4] text-[#8a6526]",
    },
    {
      label: "Live products",
      value: String(stats.activeProducts),
      sub: `${stats.totalStock} units in stock across ${stats.productsCount} SKUs`,
      icon: Boxes,
      accent: "bg-[#e6efe9] text-forest",
    },
    {
      label: "Stock needing attention",
      value: String(stats.lowStockCount),
      sub: `${stats.outOfStockCount} sold out · ${stats.newInquiries} new consultations`,
      icon: TriangleAlert,
      accent: "bg-[#f8e9e4] text-[#a24a2a]",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Greeting */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#a08555]">Atelier overview</p>
          <h1 className="mt-1.5 font-display text-[34px] leading-none text-[#2a1d1d] sm:text-[38px]">
            {greeting}, <em className="font-normal text-wine">{adminEmail.split("@")[0] === "admin" ? "Prahamya team" : adminEmail.split("@")[0]}</em>.
          </h1>
          <p className="mt-2 text-[13px] text-muted">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · Here&apos;s what&apos;s moving at the atelier.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex items-center gap-2 rounded-sm border border-[#e3d7c6] bg-[#fffdf9] px-3 py-2 text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#7c5b22]">
            <span className="live-dot" /> Live · {syncAt ? syncAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }) : "syncing"}
          </span>
          <button type="button" onClick={() => void load(true)} className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#e3d7c6] bg-[#fffdf9] text-wine transition-colors hover:border-wine" aria-label="Refresh dashboard">
            <RefreshCw size={14} />
          </button>
          <Link href="/admin/products" className="btn btn-wine !px-4 !py-2.5 !text-[10px]">
            <Plus size={13} /> Add Product
          </Link>
        </div>
      </div>

      {flash && (
        <div className="animate-fade-up rounded-sm border border-gold/50 bg-[#fbf4e6] px-4 py-3 text-[13px] text-wine">{flash}</div>
      )}

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="admin-card relative overflow-hidden p-5">
            <span className="absolute left-0 top-0 h-full w-[3px] bg-gradient-to-b from-gold to-gold/20" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{c.label}</p>
                <p className="mt-2 font-display text-[34px] font-medium leading-none text-[#2a1d1d]">{c.value}</p>
              </div>
              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-sm", c.accent)}>
                <c.icon size={18} strokeWidth={1.7} />
              </span>
            </div>
            <p className="mt-3 text-[11.5px] leading-relaxed text-muted">{c.sub}</p>
          </div>
        ))}
      </div>

      {/* Chart + statuses */}
      <div className="grid gap-5 xl:grid-cols-12">
        <div className="admin-card p-5 sm:p-6 xl:col-span-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-display text-[25px] leading-none text-[#2a1d1d]">Revenue · last 7 days</h2>
              <p className="mt-1.5 text-[12px] text-muted">Excludes cancelled orders · updated live</p>
            </div>
            <div className="flex items-baseline gap-3">
              <div className="text-right">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted">7-day total</p>
                <p className="font-display text-[26px] font-medium leading-none text-wine">{formatINR(weekTotal)}</p>
              </div>
            </div>
          </div>

          <div className="mt-7 flex h-[200px] items-end gap-2 sm:gap-4">
            {days.map((d) => {
              const h = Math.max(d.revenue > 0 ? (d.revenue / maxDay) * 148 : 0, d.revenue > 0 ? 8 : 2);
              return (
                <div key={d.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-2" title={`${d.label}: ${formatINR(d.revenue)} · ${d.orders} orders`}>
                  <span className={cn("text-[10px] font-medium transition-opacity", d.revenue > 0 ? "text-wine" : "text-transparent group-hover:text-muted")}>
                    {d.revenue > 0 ? `₹${Math.round(d.revenue / 1000)}k` : "—"}
                  </span>
                  <div className="relative flex w-full max-w-[58px] flex-1 items-end justify-center">
                    <div
                      className={cn(
                        "w-full rounded-t-[3px] transition-all duration-500",
                        d.revenue > 0 ? "bg-gradient-to-t from-[#4b0f20] via-[#7a2438] to-[#c19a4b] group-hover:brightness-110" : "bg-[#e9dfd1]",
                      )}
                      style={{ height: `${Math.min(100, (h / 158) * 100)}%` }}
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-[11px] font-medium text-ink">{d.label}</p>
                    <p className="text-[9.5px] text-muted">{d.orders} ord</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="admin-card p-5 sm:p-6 xl:col-span-4">
          <h2 className="font-display text-[25px] leading-none text-[#2a1d1d]">Order pipeline</h2>
          <p className="mt-1.5 text-[12px] text-muted">{stats.ordersCount} total orders · live statuses</p>
          <div className="mt-5 space-y-3.5">
            {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((key) => {
              const count = statusCounts[key] ?? 0;
              const meta = ORDER_STATUS_META[key];
              return (
                <div key={key}>
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="flex items-center gap-2 text-[#4a3a38]">
                      <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} />
                      {meta.label}
                    </span>
                    <span className="font-medium text-ink">{count}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#f1e9dd]">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.max(count ? (count / totalStatus) * 100 : 0, count ? 6 : 0)}%`, background: meta.color }} />
                  </div>
                </div>
              );
            })}
          </div>
          <Link href="/admin/orders" className="btn-link mt-6 text-[10px]">Manage all orders <ArrowRight size={12} /></Link>
        </div>
      </div>

      {/* Recent orders + side widgets */}
      <div className="grid gap-5 xl:grid-cols-12">
        <div className="admin-card overflow-hidden xl:col-span-8">
          <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-[25px] leading-none text-[#2a1d1d]">Recent orders</h2>
              <p className="mt-1.5 text-[12px] text-muted">New orders appear here instantly</p>
            </div>
            <Link href="/admin/orders" className="btn-link text-[10px]">View all <ArrowRight size={12} /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table w-full min-w-[620px]">
              <thead>
                <tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => {
                  const meta = ORDER_STATUS_META[o.status];
                  return (
                    <tr key={o.id}>
                      <td>
                        <p className="font-medium text-wine">{o.order_number}</p>
                        <p className="text-[11px] text-muted">{formatDate(o.created_at)}</p>
                      </td>
                      <td className="text-[#4a3a38]">{o.customer_name}</td>
                      <td className="max-w-[170px] truncate text-[12.5px] text-muted">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ") || "—"}</td>
                      <td className="font-medium">{formatINR(o.total)}</td>
                      <td>
                        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]" style={{ background: `${meta.color}18`, color: meta.color }}>
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta.color }} /> {meta.short}
                        </span>
                      </td>
                      <td>
                        <Link href={`/admin/orders?order=${o.order_number}`} className="text-muted transition-colors hover:text-wine" aria-label={`Open ${o.order_number}`}>
                          <ArrowUpRight size={15} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {recentOrders.length === 0 && (
                  <tr><td colSpan={6} className="py-8 text-center text-muted">No orders yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-5 xl:col-span-4">
          {/* Low stock */}
          <div className="admin-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-[24px] leading-none text-[#2a1d1d]">Low stock</h2>
              <Link href="/admin/inventory" className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-wine underline decoration-gold underline-offset-4">Inventory</Link>
            </div>
            {lowStock.length === 0 ? (
              <p className="mt-4 text-[12.5px] text-muted">All weaves are comfortably stocked.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex items-center gap-3">
                    <div className="relative h-[50px] w-[38px] shrink-0 overflow-hidden rounded-sm bg-sand">
                      {p.images?.[0] && <Image src={p.images[0]} alt={p.name} fill sizes="38px" className="object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[17px] leading-tight text-ink">{p.name}</p>
                      <p className="text-[10.5px] capitalize text-muted">{p.category_slug.replace("-", " ")}</p>
                    </div>
                    <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold", p.stock === 0 ? "bg-[#f8e4e4] text-[#a33]" : "bg-[#fbf0dc] text-[#996515]")}>
                      {p.stock === 0 ? "Sold out" : `${p.stock} left`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Top products */}
          <div className="admin-card p-5 sm:p-6">
            <h2 className="font-display text-[24px] leading-none text-[#2a1d1d]">Best-selling weaves</h2>
            <ol className="mt-4 space-y-3">
              {topProducts.map((p, i) => (
                <li key={p.name} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f4ecdf] font-display text-[15px] italic text-wine">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-ink">{p.name}</p>
                    <p className="text-[10.5px] text-muted">{p.units} sold</p>
                  </div>
                  <span className="shrink-0 text-[12px] font-medium text-wine">{formatINR(p.revenue)}</span>
                </li>
              ))}
              {topProducts.length === 0 && <li className="text-[12.5px] text-muted">Sales will appear here.</li>}
            </ol>
          </div>

          {/* Consultations */}
          {inquiries.length > 0 && (
            <div className="admin-card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-[24px] leading-none text-[#2a1d1d]">Latest consultations</h2>
                <Link href="/admin/inquiries" className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-wine underline decoration-gold underline-offset-4">All</Link>
              </div>
              <ul className="mt-4 space-y-3">
                {inquiries.slice(0, 3).map((q) => (
                  <li key={q.id} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f4ecdf] text-gold"><CalendarDays size={14} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-medium text-ink">{q.name}</p>
                      <p className="truncate text-[11px] text-muted">{q.occasion || "Styling consultation"}</p>
                    </div>
                    <span className="shrink-0 text-[10px] text-muted">{formatDate(q.created_at)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
