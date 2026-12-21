"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Mail, MapPin, MessageCircle, Phone, RefreshCw, Search, Trash2, Wallet } from "lucide-react";
import { cn, formatDate, formatDateTime } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Inquiry, InquiryStatus } from "@/lib/types";
import { EmptyState, Modal, PageHeading, Spinner, Toast } from "./shared";

const STATUSES: InquiryStatus[] = ["new", "contacted", "scheduled", "closed"];
const STATUS_STYLES: Record<InquiryStatus, string> = {
  new: "bg-[#fbf0dc] text-[#996515]",
  contacted: "bg-[#e8eff6] text-[#2e5a85]",
  scheduled: "bg-[#e9f3ec] text-forest",
  closed: "bg-[#f1e8e8] text-[#8a4a4a]",
};
const STATUS_LABELS: Record<InquiryStatus, string> = { new: "New", contacted: "Contacted", scheduled: "Scheduled", closed: "Closed" };
const TABS: { key: string; label: string; match: (s: InquiryStatus) => boolean }[] = [
  { key: "all", label: "All", match: () => true },
  { key: "new", label: "New", match: (s) => s === "new" },
  { key: "contacted", label: "Contacted", match: (s) => s === "contacted" },
  { key: "scheduled", label: "Scheduled", match: (s) => s === "scheduled" },
  { key: "closed", label: "Closed", match: (s) => s === "closed" },
];

export function AdminInquiries() {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [toastTone, setToastTone] = useState<"success" | "error">("success");
  const [syncAt, setSyncAt] = useState<Date | null>(null);

  const notify = (msg: string, tone: "success" | "error" = "success") => {
    setToast(msg);
    setToastTone(tone);
    window.setTimeout(() => setToast(null), 4000);
  };

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/admin/inquiries", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        const list = (data.inquiries ?? []) as Inquiry[];
        setItems(list);
        setSyncAt(new Date());
        setSelected((cur) => (cur ? list.find((i) => i.id === cur.id) ?? cur : cur));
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

  // Realtime: new consultation requests appear instantly
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let timer: number | undefined;
    const ch = supabase
      .channel(`admin-inquiries-${Math.random().toString(36).slice(2, 8)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "inquiries" }, () => {
        notify("New consultation request received — it is at the top of the list.");
        window.clearTimeout(timer);
        timer = window.setTimeout(() => void load(true), 300);
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "inquiries" }, () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => void load(true), 300);
      })
      .subscribe();
    return () => {
      window.clearTimeout(timer);
      supabase.removeChannel(ch);
    };
  }, [load]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const t of TABS) map[t.key] = items.filter((i) => t.match(i.status)).length;
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const t = TABS.find((x) => x.key === tab) ?? TABS[0];
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (!t.match(i.status)) return false;
      if (!q) return true;
      return [i.name, i.email, i.phone, i.occasion, i.city].join(" ").toLowerCase().includes(q);
    });
  }, [items, tab, query]);

  const updateStatus = async (inq: Inquiry, status: InquiryStatus) => {
    setUpdatingId(inq.id);
    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: inq.id, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not update status.", "error");
        return;
      }
      const updated = data.inquiry as Inquiry;
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      setSelected((cur) => (cur && cur.id === updated.id ? updated : cur));
      notify(`${updated.name} marked as ${STATUS_LABELS[status].toLowerCase()}.`);
    } catch {
      notify("Network error. Please try again.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const remove = async (inq: Inquiry) => {
    if (!window.confirm(`Delete the consultation request from ${inq.name}?`)) return;
    const res = await fetch(`/api/admin/inquiries?id=${inq.id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== inq.id));
      if (selected?.id === inq.id) setSelected(null);
      notify("Request deleted.");
    } else notify("Could not delete request.", "error");
  };

  return (
    <div>
      <PageHeading
        title="Expert Appointments"
        subtitle="Consultation requests submitted from “Talk to our Expert” land here in real time."
        actions={
          <>
            <span className="flex items-center gap-2 rounded-sm border border-[#e3d7c6] bg-[#fffdf9] px-3 py-2 text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#7c5b22]">
              <span className="live-dot" /> Live · {syncAt ? syncAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }) : "syncing"}
            </span>
            <button type="button" onClick={() => void load(true)} className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#e3d7c6] bg-[#fffdf9] text-wine hover:border-wine" aria-label="Refresh appointments"><RefreshCw size={14} /></button>
          </>
        }
      />

      {/* Mini stats */}
      <div className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {STATUSES.map((s) => (
          <button key={s} type="button" onClick={() => setTab(s)} className={cn("admin-card p-4 text-left transition-colors hover:border-gold", tab === s && "border-gold")}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{STATUS_LABELS[s]}</p>
            <p className="mt-1.5 font-display text-[32px] font-medium leading-none text-[#2a1d1d]">{items.filter((i) => i.status === s).length}</p>
            <p className="mt-1.5 text-[11px] text-muted">{s === "new" ? "Awaiting first contact" : s === "contacted" ? "In conversation" : s === "scheduled" ? "Appointment confirmed" : "Completed / archived"}</p>
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {TABS.map((t) => (
            <button key={t.key} type="button" onClick={() => setTab(t.key)} className={cn("flex shrink-0 items-center gap-1.5 rounded-sm px-3.5 py-2 text-[11.5px] font-medium transition-colors", tab === t.key ? "bg-wine text-gold-pale" : "bg-[#fffdf9] text-[#6c5a56] hover:bg-[#f4ecdf]")}>
              {t.label}
              <span className={cn("rounded-full px-1.5 py-0.5 text-[9.5px]", tab === t.key ? "bg-white/15 text-gold-pale" : "bg-[#f1e8da] text-muted")}>{counts[t.key] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-[290px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email, occasion…" className="admin-input !pl-9" />
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <Spinner label="Loading appointments…" />
        ) : filtered.length === 0 ? (
          <EmptyState title="No consultation requests here" text="When a customer books a styling session from the storefront, it will appear here instantly." />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table w-full min-w-[980px]">
              <thead>
                <tr><th>Client</th><th>Looking for</th><th>Preferred slot</th><th>Received</th><th>Status</th><th className="text-right">Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <p className="font-medium text-ink">{i.name}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted">{i.email}</p>
                      <p className="text-[11.5px] text-muted">{i.phone}</p>
                    </td>
                    <td>
                      <p className="max-w-[190px] text-[12.5px] text-[#4a3a38]">{i.occasion || "Styling consultation"}</p>
                      <p className="mt-0.5 text-[11px] text-muted">{[i.budget, i.city].filter(Boolean).join(" · ") || "—"}</p>
                    </td>
                    <td>
                      <p className="text-[12.5px] text-[#4a3a38]">{i.preferred_date ? formatDate(i.preferred_date) : "Flexible date"}</p>
                      <p className="mt-0.5 text-[11px] text-muted">{i.preferred_time || "Any time"}</p>
                    </td>
                    <td className="whitespace-nowrap text-[11.5px] text-muted">{formatDateTime(i.created_at)}</td>
                    <td>
                      <select
                        value={i.status}
                        disabled={updatingId === i.id}
                        onChange={(e) => void updateStatus(i, e.target.value as InquiryStatus)}
                        className={cn("cursor-pointer appearance-none rounded-full border-0 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] outline-none focus:ring-2 focus:ring-gold/50", STATUS_STYLES[i.status])}
                        aria-label={`Status for ${i.name}`}
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                      </select>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => setSelected(i)} className="flex h-8 items-center rounded-sm border border-[#e2d7c7] px-3 text-[10.5px] font-medium uppercase tracking-[0.08em] text-wine transition-colors hover:border-wine hover:bg-wine hover:text-gold-pale">View</button>
                        <button type="button" onClick={() => void remove(i)} className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#e2d7c7] text-[#9b4a4a] transition-colors hover:border-[#b34747] hover:bg-[#fbf1f1]" aria-label={`Delete request from ${i.name}`}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? selected.name : ""}
        subtitle={selected ? `Consultation request · received ${formatDateTime(selected.created_at)}` : ""}
        width="lg"
        footer={
          selected && (
            <>
              <button type="button" onClick={() => setSelected(null)} className="rounded-sm border border-[#e2d7c7] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#6c5a56] hover:border-wine hover:text-wine">Close</button>
              <a href={`mailto:${selected.email}?subject=${encodeURIComponent("Your Prahamya styling consultation")}`} className="btn btn-wine !px-5 !py-2.5 !text-[10.5px]"><Mail size={14} /> Reply by Email</a>
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-sm border border-[#e9dfd0] bg-[#fbf8f2] p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Contact</p>
                <div className="mt-2.5 space-y-2 text-[13px] text-ink">
                  <a href={`mailto:${selected.email}`} className="flex items-center gap-2 hover:text-wine"><Mail size={14} className="text-gold" /> {selected.email}</a>
                  <a href={`tel:${selected.phone}`} className="flex items-center gap-2 hover:text-wine"><Phone size={14} className="text-gold" /> {selected.phone}</a>
                  {selected.city && <p className="flex items-center gap-2"><MapPin size={14} className="text-gold" /> {selected.city}</p>}
                </div>
              </div>
              <div className="rounded-sm border border-[#e9dfd0] bg-[#fbf8f2] p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Consultation details</p>
                <div className="mt-2.5 space-y-2 text-[13px] text-ink">
                  <p className="flex items-start gap-2"><CalendarDays size={14} className="mt-0.5 shrink-0 text-gold" /> {selected.preferred_date ? formatDate(selected.preferred_date) : "Flexible date"} · {selected.preferred_time || "Any time"}</p>
                  {selected.budget && <p className="flex items-center gap-2"><Wallet size={14} className="text-gold" /> {selected.budget}</p>}
                  <p className="text-[11.5px] uppercase tracking-[0.1em] text-[#9a7b43]">{selected.occasion || "General styling"}</p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">In their words</p>
              <p className="mt-2 rounded-sm border border-[#e9dfd0] bg-[#fffdf9] p-4 font-display text-[19px] italic leading-relaxed text-[#3b2b2a]">
                {selected.message ? `“${selected.message}”` : "No additional notes shared — reach out to learn more about their occasion."}
              </p>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#eee4d6] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Mark as</span>
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={updatingId === selected.id}
                    onClick={() => void updateStatus(selected, s)}
                    className={cn("rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] transition-all disabled:opacity-50", selected.status === s ? STATUS_STYLES[s] : "bg-[#f6f0e6] text-muted hover:text-wine")}
                  >
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
              <a href={`https://wa.me/${selected.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Namaste ${selected.name}! This is Prahamya's styling desk regarding your consultation request.`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-sm border border-forest/40 bg-[#eef6f0] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.1em] text-forest transition-colors hover:bg-forest hover:text-white">
                <MessageCircle size={14} /> WhatsApp {selected.name.split(" ")[0]}
              </a>
            </div>
          </div>
        )}
      </Modal>

      <Toast message={toast} tone={toastTone} />
    </div>
  );
}
