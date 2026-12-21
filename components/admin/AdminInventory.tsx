"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus, RefreshCw, Save, Search, TriangleAlert } from "lucide-react";
import { cn, formatDate, formatINR } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { EmptyState, PageHeading, Spinner, Toast } from "./shared";

interface InvItem {
  id: string;
  name: string;
  sku: string;
  category_slug: string;
  price: number;
  stock: number;
  images: string[];
  is_active: boolean;
  updated_at: string;
}

const FILTERS = [
  { key: "all", label: "All SKUs" },
  { key: "low", label: "Low stock (≤ 5)" },
  { key: "out", label: "Sold out" },
];

export function AdminInventory() {
  const [items, setItems] = useState<InvItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [toastTone, setToastTone] = useState<"success" | "error">("success");
  const [syncAt, setSyncAt] = useState<Date | null>(null);
  const [liveEvents, setLiveEvents] = useState(0);
  const draftsRef = useRef(drafts);
  draftsRef.current = drafts;

  const notify = (message: string, tone: "success" | "error" = "success") => {
    setToast(message);
    setToastTone(tone);
    window.setTimeout(() => setToast(null), 3200);
  };

  const flashRow = (id: string) => {
    setHighlight(id);
    window.setTimeout(() => setHighlight((cur) => (cur === id ? null : cur)), 1800);
  };

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/admin/inventory", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setItems(data.items ?? []);
        setSyncAt(new Date());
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

  // Realtime inventory: any order, admin or external update streams in instantly
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let timer: number | undefined;
    const channel = supabase
      .channel(`admin-inventory-${Math.random().toString(36).slice(2, 8)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, (payload: { eventType: string; new: Record<string, unknown> }) => {
        setSyncAt(new Date());
        setLiveEvents((n) => n + 1);
        if (payload.eventType === "UPDATE" && payload.new) {
          const row = payload.new as unknown as Partial<InvItem>;
          setItems((prev) => {
            const exists = prev.some((i) => i.id === row.id);
            if (!exists) {
              window.clearTimeout(timer);
              timer = window.setTimeout(() => void load(true), 400);
              return prev;
            }
            return prev
              .map((i) =>
                i.id === row.id
                  ? {
                      ...i,
                      stock: Number(row.stock ?? i.stock),
                      price: Number(row.price ?? i.price),
                      name: row.name ?? i.name,
                      is_active: row.is_active ?? i.is_active,
                      updated_at: row.updated_at ?? i.updated_at,
                    }
                  : i,
              )
              .sort((a, b) => a.stock - b.stock);
          });
          if (row.id && draftsRef.current[row.id] === undefined) {
            setHighlight(row.id);
            window.setTimeout(() => setHighlight((cur) => (cur === row.id ? null : cur)), 1800);
          }
        } else {
          window.clearTimeout(timer);
          timer = window.setTimeout(() => void load(true), 400);
        }
      })
      .subscribe();
    const poll = window.setInterval(() => !document.hidden && void load(true), 30000);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [load]);

  const stats = useMemo(() => {
    const low = items.filter((i) => i.stock > 0 && i.stock <= 5).length;
    const out = items.filter((i) => i.stock === 0).length;
    const units = items.reduce((s, i) => s + i.stock, 0);
    return { total: items.length, low, out, units };
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (filter === "low" && !(i.stock > 0 && i.stock <= 5)) return false;
      if (filter === "out" && i.stock !== 0) return false;
      if (!q) return true;
      return [i.name, i.sku, i.category_slug].join(" ").toLowerCase().includes(q);
    });
  }, [items, filter, query]);

  const displayValue = (item: InvItem) => (drafts[item.id] !== undefined ? drafts[item.id] : String(item.stock));
  const isDirty = (item: InvItem) => drafts[item.id] !== undefined && drafts[item.id] !== String(item.stock);

  const bump = (item: InvItem, delta: number) => {
    const current = Number(displayValue(item) || 0);
    const next = Math.max(0, Math.min(1000000, current + delta));
    setDrafts((d) => ({ ...d, [item.id]: String(next) }));
  };

  const setDraft = (id: string, value: string) => {
    const clean = value.replace(/[^\d]/g, "").slice(0, 7);
    setDrafts((d) => ({ ...d, [id]: clean }));
  };

  const clearDraft = (id: string) => {
    setDrafts((d) => {
      const next = { ...d };
      delete next[id];
      return next;
    });
  };

  const saveStock = async (item: InvItem) => {
    const raw = drafts[item.id];
    if (raw === undefined) return;
    if (raw === "") {
      clearDraft(item.id);
      return;
    }
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || Math.floor(value) !== value) {
      notify("Enter a valid whole number for stock.", "error");
      return;
    }
    if (value === item.stock) {
      clearDraft(item.id);
      return;
    }
    setSavingId(item.id);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, stock: value }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not update stock.", "error");
        return;
      }
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, ...data.item } : i)).sort((a, b) => a.stock - b.stock));
      clearDraft(item.id);
      flashRow(item.id);
      notify(`Stock for “${item.name}” updated to ${value} — live on the storefront.`);
    } catch {
      notify("Network error. Please try again.", "error");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div>
      <PageHeading
        title="Live Inventory"
        subtitle="Stock is synced in real time — orders decrement it automatically and edits reach every shopper instantly."
        actions={
          <>
            <span className="flex items-center gap-2 rounded-sm border border-[#e3d7c6] bg-[#fffdf9] px-3 py-2 text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#7c5b22]">
              <span className="live-dot" /> Live · {syncAt ? syncAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }) : "syncing"} · {liveEvents} events
            </span>
            <button type="button" onClick={() => void load(true)} className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#e3d7c6] bg-[#fffdf9] text-wine hover:border-wine" aria-label="Refresh inventory">
              <RefreshCw size={14} />
            </button>
          </>
        }
      />

      {/* Stats */}
      <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: "Total SKUs", value: stats.total, sub: "Across all categories", tone: "text-[#2a1d1d]" },
          { label: "Units in stock", value: stats.units, sub: "Ready to ship or hand-finish", tone: "text-forest" },
          { label: "Low stock", value: stats.low, sub: "5 or fewer pieces left", tone: "text-[#a3651c]" },
          { label: "Sold out", value: stats.out, sub: "Restock or wait for the next batch", tone: "text-[#a33]" },
        ].map((s) => (
          <div key={s.label} className="admin-card p-4 sm:p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{s.label}</p>
            <p className={cn("mt-2 font-display text-[34px] font-medium leading-none", s.tone)}>{s.value}</p>
            <p className="mt-2 text-[11.5px] text-muted">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-sm px-3.5 py-2 text-[11.5px] font-medium transition-colors",
                filter === f.key ? "bg-wine text-gold-pale" : "bg-[#fffdf9] text-[#6c5a56] hover:bg-[#f4ecdf]",
              )}
            >
              {f.label}
              <span className={cn("rounded-full px-1.5 py-0.5 text-[9.5px]", filter === f.key ? "bg-white/15 text-gold-pale" : "bg-[#f1e8da] text-muted")}>
                {f.key === "all" ? stats.total : f.key === "low" ? stats.low : stats.out}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-[300px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search product, SKU, category…" className="admin-input !pl-9" />
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <Spinner label="Loading live inventory…" />
        ) : filtered.length === 0 ? (
          <EmptyState title="Nothing to show here" text="No products match this filter right now — your shelves look well stocked." />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table w-full min-w-[980px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Live stock level</th>
                  <th>Adjust stock</th>
                  <th>Last updated</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const draftVal = drafts[item.id];
                  const display = draftVal !== undefined ? Number(draftVal || 0) : item.stock;
                  const dirty = isDirty(item);
                  const soldOut = item.stock === 0;
                  const low = item.stock > 0 && item.stock <= 5;
                  const pct = Math.min(100, Math.max(3, (Math.min(display, item.stock > 25 ? item.stock : 25) / 25) * 100));
                  return (
                    <tr key={item.id} className={cn("transition-colors duration-700", highlight === item.id && "!bg-[#fbf3e2]")}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="relative h-[54px] w-[42px] shrink-0 overflow-hidden rounded-sm bg-sand">
                            {item.images?.[0] && <Image src={item.images[0]} alt={item.name} fill sizes="42px" className="object-cover" />}
                          </div>
                          <div className="min-w-0">
                            <Link href={`/product/${item.id}`} className="pointer-events-none font-display text-[18px] leading-tight text-ink">{item.name}</Link>
                            <p className="mt-0.5 text-[11px] text-muted">{item.sku}{!item.is_active && " · Draft"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-[12.5px] capitalize text-[#5e4c48]">{item.category_slug.replace("-", " ")}</td>
                      <td className="text-[13px] font-medium text-ink">{formatINR(Number(item.price))}</td>
                      <td className="min-w-[170px]">
                        <div className="flex items-center justify-between gap-3">
                          <span className={cn("text-[12.5px] font-medium", soldOut ? "text-[#a33]" : low ? "text-[#a3651c]" : "text-forest")}>
                            {soldOut ? "Sold out" : low ? `Only ${item.stock} left` : `${item.stock} units`}
                          </span>
                          {dirty && <span className="rounded-full bg-[#fbf0dc] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#996515]">Unsaved · {draftVal || 0}</span>}
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#f1e8da]">
                          <div
                            className={cn("h-full rounded-full transition-all duration-500", soldOut ? "bg-[#b95555]" : low ? "bg-[#c98a2b]" : "bg-forest")}
                            style={{ width: soldOut ? "0%" : `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <button type="button" onClick={() => bump(item, -1)} disabled={display <= 0} className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#e2d7c7] bg-[#fffdf9] text-wine transition-colors hover:border-wine hover:bg-wine hover:text-gold-pale disabled:cursor-not-allowed disabled:opacity-35" aria-label={`Decrease stock of ${item.name}`}>
                            <Minus size={12} />
                          </button>
                          <input
                            value={draftVal !== undefined ? draftVal : String(item.stock)}
                            onChange={(e) => setDraft(item.id, e.target.value)}
                            onBlur={(e) => { if (e.target.value === "") clearDraft(item.id); }}
                            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void saveStock(item); } }}
                            inputMode="numeric"
                            className={cn("h-8 w-[62px] rounded-sm border bg-[#fffdf9] text-center text-[13px] font-medium outline-none transition-colors focus:border-gold", dirty ? "border-gold text-wine ring-2 ring-gold/15" : "border-[#e2d7c7] text-ink")}
                            aria-label={`Stock quantity for ${item.name}`}
                          />
                          <button type="button" onClick={() => bump(item, 1)} className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#e2d7c7] bg-[#fffdf9] text-wine transition-colors hover:border-wine hover:bg-wine hover:text-gold-pale" aria-label={`Increase stock of ${item.name}`}>
                            <Plus size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void saveStock(item)}
                            disabled={!dirty || savingId === item.id}
                            className={cn(
                              "ml-1 flex h-8 items-center gap-1.5 rounded-sm px-3 text-[10.5px] font-medium uppercase tracking-[0.08em] transition-all",
                              dirty ? "bg-wine text-gold-pale hover:bg-wine-deep" : "cursor-not-allowed bg-[#f1e8da] text-muted",
                            )}
                          >
                            {savingId === item.id ? "…" : <><Save size={12} /> Save</>}
                          </button>
                        </div>
                      </td>
                      <td className="whitespace-nowrap text-[11.5px] text-muted">{formatDate(item.updated_at, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-sm border border-[#ead9b8] bg-[#fbf5ea] px-4 py-3 text-[12px] leading-relaxed text-[#7c5b22]">
        <TriangleAlert size={15} className="mt-0.5 shrink-0" />
        <p>
          Tip: press <kbd className="rounded border border-[#dcc9a4] bg-white px-1.5 py-0.5 text-[10px]">Enter</kbd> in a stock field to save instantly. Every change is written to Supabase and broadcast to open product pages, product cards and shopping bags in real time.
        </p>
      </div>

      <Toast message={toast} tone={toastTone} />
    </div>
  );
}
