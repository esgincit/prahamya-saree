"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, Pencil, Plus, Quote, Star, Trash2 } from "lucide-react";
import { cn } from "@/lib/format";
import type { Testimonial } from "@/lib/types";
import { EmptyState, Modal, PageHeading, Spinner, Toast } from "./shared";

interface FormState {
  name: string;
  city: string;
  quote: string;
  product: string;
  rating: string;
  sort_order: string;
  is_active: boolean;
}

const EMPTY: FormState = { name: "", city: "", quote: "", product: "", rating: "5", sort_order: "10", is_active: true };

export function AdminTestimonials() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [toastTone, setToastTone] = useState<"success" | "error">("success");

  const notify = (msg: string, tone: "success" | "error" = "success") => {
    setToast(msg);
    setToastTone(tone);
    window.setTimeout(() => setToast(null), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/testimonials", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setItems(data.testimonials ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY, sort_order: String((items.reduce((m, i) => Math.max(m, i.sort_order), 0) || 0) + 1) });
    setError(null);
    setOpen(true);
  };

  const openEdit = (t: Testimonial) => {
    setEditing(t);
    setForm({ name: t.name, city: t.city, quote: t.quote, product: t.product, rating: String(t.rating), sort_order: String(t.sort_order), is_active: t.is_active });
    setError(null);
    setOpen(true);
  };

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError("Customer name is required.");
    if (form.quote.trim().length < 10) return setError("Please write the testimonial quote.");
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editing ? { id: editing.id } : {}),
          name: form.name.trim(),
          city: form.city.trim(),
          quote: form.quote.trim(),
          product: form.product.trim(),
          rating: Number(form.rating) || 5,
          sort_order: Number(form.sort_order) || 0,
          is_active: form.is_active,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save testimonial.");
        setSaving(false);
        return;
      }
      setOpen(false);
      notify(editing ? "Testimonial updated." : "Testimonial added to the homepage.");
      await load();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (t: Testimonial) => {
    const res = await fetch("/api/admin/testimonials", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: t.id, is_active: !t.is_active }),
    });
    const data = await res.json();
    if (res.ok) {
      setItems((prev) => prev.map((x) => (x.id === t.id ? data.testimonial : x)));
      notify(data.testimonial.is_active ? "Testimonial is now visible on the homepage." : "Testimonial hidden from the homepage.");
    } else notify(data.error || "Could not update testimonial.", "error");
  };

  const remove = async (t: Testimonial) => {
    if (!window.confirm(`Delete the testimonial from ${t.name}?`)) return;
    const res = await fetch(`/api/admin/testimonials?id=${t.id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== t.id));
      notify("Testimonial deleted.");
    } else notify("Could not delete testimonial.", "error");
  };

  return (
    <div>
      <PageHeading
        title="Testimonials"
        subtitle="The first three active testimonials (by display order) appear in “Draped in their words” on the homepage."
        actions={
          <button type="button" onClick={openAdd} className="btn btn-wine !px-5 !py-2.5 !text-[10.5px]">
            <Plus size={14} /> Add Testimonial
          </button>
        }
      />

      {loading ? (
        <div className="admin-card"><Spinner label="Loading testimonials…" /></div>
      ) : items.length === 0 ? (
        <div className="admin-card"><EmptyState title="No testimonials yet" text="Add kind words from your customers to build trust on the homepage." action={<button type="button" onClick={openAdd} className="btn btn-wine !py-2.5"><Plus size={14} /> Add Testimonial</button>} /></div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {items.map((t) => (
            <figure key={t.id} className={cn("admin-card relative flex flex-col p-5 sm:p-6", !t.is_active && "opacity-65")}>
              <Quote size={26} className="absolute right-5 top-5 text-gold/30" />
              <div className="flex items-center gap-1 text-gold">
                {Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={13} fill="currentColor" strokeWidth={0} />)}
                <span className="ml-2 rounded-full bg-[#f4ecdf] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#7c5b22]">Order #{t.sort_order}</span>
                <span className={cn("rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em]", t.is_active ? "bg-[#e9f3ec] text-forest" : "bg-[#f1e8e8] text-[#8a4a4a]")}>{t.is_active ? "Visible" : "Hidden"}</span>
              </div>
              <blockquote className="mt-4 flex-1 font-display text-[21px] italic leading-[1.5] text-[#3b2b2a]">“{t.quote}”</blockquote>
              <figcaption className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-[#f0e7da] pt-4">
                <div>
                  <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-wine">{t.name} <span className="font-normal text-muted">· {t.city || "—"}</span></p>
                  <p className="mt-1 text-[11.5px] italic text-muted">{t.product ? `Purchased: ${t.product}` : "Verified customer"}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => void toggleActive(t)} className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#e2d7c7] text-wine hover:border-wine" title={t.is_active ? "Hide" : "Show"} aria-label={t.is_active ? "Hide testimonial" : "Show testimonial"}>{t.is_active ? <Eye size={14} /> : <EyeOff size={14} />}</button>
                  <button type="button" onClick={() => openEdit(t)} className="flex h-8 items-center gap-1.5 rounded-sm border border-[#e2d7c7] px-3 text-[10.5px] font-medium uppercase tracking-[0.08em] text-wine hover:border-wine hover:bg-wine hover:text-gold-pale"><Pencil size={12} /> Edit</button>
                  <button type="button" onClick={() => void remove(t)} className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#e2d7c7] text-[#9b4a4a] hover:border-[#b34747] hover:bg-[#fbf1f1]" aria-label={`Delete testimonial from ${t.name}`}><Trash2 size={13} /></button>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => !saving && setOpen(false)}
        title={editing ? "Edit Testimonial" : "Add Testimonial"}
        subtitle="Keep quotes authentic and specific — they build trust with new shoppers."
        width="lg"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} disabled={saving} className="rounded-sm border border-[#e2d7c7] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#6c5a56] hover:border-wine hover:text-wine">Cancel</button>
            <button type="submit" form="testimonial-form" disabled={saving} className="btn btn-wine !px-6 !py-2.5 !text-[10.5px]">{saving ? "Saving…" : editing ? "Save Changes" : "Add Testimonial"}</button>
          </>
        }
      >
        <form id="testimonial-form" onSubmit={submit} className="space-y-4" noValidate>
          {error && <p className="rounded-sm border border-[#eccaca] bg-[#fbf1f1] px-4 py-2.5 text-[12.5px] text-[#8f2c2c]">{error}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="admin-label" htmlFor="tf-name">Customer name *</label>
              <input id="tf-name" className="admin-input" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Sowmya Iyer" />
            </div>
            <div>
              <label className="admin-label" htmlFor="tf-city">City</label>
              <input id="tf-city" className="admin-input" value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Chennai" />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label" htmlFor="tf-quote">Quote *</label>
              <textarea id="tf-quote" rows={4} className="admin-input resize-y" value={form.quote} onChange={(e) => set("quote", e.target.value)} placeholder="What did they love about the saree and the experience?" />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label" htmlFor="tf-product">Purchased product</label>
              <input id="tf-product" className="admin-input" value={form.product} onChange={(e) => set("product", e.target.value)} placeholder="e.g. Rani Bhava Bridal Kanjivaram" />
            </div>
            <div>
              <label className="admin-label" htmlFor="tf-rating">Rating</label>
              <select id="tf-rating" className="admin-input" value={form.rating} onChange={(e) => set("rating", e.target.value)}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
              </select>
            </div>
            <div>
              <label className="admin-label" htmlFor="tf-order">Display order</label>
              <input id="tf-order" type="number" className="admin-input" value={form.sort_order} onChange={(e) => set("sort_order", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-ink">
                <input type="checkbox" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} className="h-4 w-4 accent-[#4b0f20]" />
                Show on the homepage
              </label>
            </div>
          </div>
        </form>
      </Modal>

      <Toast message={toast} tone={toastTone} />
    </div>
  );
}
