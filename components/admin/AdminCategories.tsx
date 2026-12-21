"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { cn, slugify } from "@/lib/format";
import type { Category } from "@/lib/types";
import { EmptyState, Modal, PageHeading, Spinner, Toast } from "./shared";
import { SingleImageUploader } from "./ImageUploader";

interface FormState {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  image: string;
  sort_order: string;
  is_active: boolean;
}

const EMPTY: FormState = { name: "", slug: "", tagline: "", description: "", image: "", sort_order: "10", is_active: true };

export function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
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
      const [cRes, pRes] = await Promise.all([fetch("/api/admin/categories", { cache: "no-store" }), fetch("/api/admin/products", { cache: "no-store" })]);
      const cJson = await cRes.json();
      const pJson = await pRes.json();
      if (cRes.ok) setCategories(cJson.categories ?? []);
      if (pRes.ok) {
        const map: Record<string, number> = {};
        for (const p of (pJson.products ?? []) as Array<{ category_slug: string }>) map[p.category_slug] = (map[p.category_slug] ?? 0) + 1;
        setCounts(map);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY, sort_order: String((categories.reduce((m, c) => Math.max(m, c.sort_order), 0) || 0) + 1) });
    setSlugTouched(false);
    setError(null);
    setOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setForm({ name: c.name, slug: c.slug, tagline: c.tagline, description: c.description, image: c.image, sort_order: String(c.sort_order), is_active: c.is_active });
    setSlugTouched(true);
    setError(null);
    setOpen(true);
  };

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === "name" && !slugTouched) next.slug = slugify(String(value));
      return next;
    });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Category name is required.");
    if (!form.image) return setError("Please upload a cover image for this category.");
    setSaving(true);
    setError(null);
    const payload = {
      ...(editing ? { id: editing.id } : {}),
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      sort_order: Number(form.sort_order) || 0,
      is_active: form.is_active,
    };
    try {
      const res = await fetch("/api/admin/categories", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save category.");
        setSaving(false);
        return;
      }
      setOpen(false);
      notify(editing ? `Updated “${data.category.name}”.` : `“${data.category.name}” created.`);
      // If slug changed, products now point to the new slug (ON UPDATE CASCADE); refresh counts
      await load();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c: Category) => {
    const res = await fetch("/api/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, is_active: !c.is_active }),
    });
    const data = await res.json();
    if (res.ok) {
      setCategories((prev) => prev.map((x) => (x.id === c.id ? data.category : x)));
      notify(data.category.is_active ? `“${c.name}” is visible on the storefront.` : `“${c.name}” is now hidden.`);
    } else notify(data.error || "Could not update category.", "error");
  };

  const remove = async (c: Category) => {
    if ((counts[c.slug] ?? 0) > 0) {
      notify(`Move or delete the ${counts[c.slug]} product(s) in “${c.name}” first.`, "error");
      return;
    }
    if (!window.confirm(`Delete the “${c.name}” category?`)) return;
    const res = await fetch(`/api/admin/categories?id=${c.id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      setCategories((prev) => prev.filter((x) => x.id !== c.id));
      notify(`“${c.name}” deleted.`);
    } else notify(data.error || "Could not delete category.", "error");
  };

  const sorted = useMemo(() => [...categories].sort((a, b) => a.sort_order - b.sort_order), [categories]);

  return (
    <div>
      <PageHeading
        title="Categories & Occasions"
        subtitle="The occasion tiles on the homepage and collection pages are powered by these categories."
        actions={
          <button type="button" onClick={openAdd} className="btn btn-wine !px-5 !py-2.5 !text-[10.5px]">
            <Plus size={14} /> Add Category
          </button>
        }
      />

      {loading ? (
        <div className="admin-card"><Spinner label="Loading categories…" /></div>
      ) : sorted.length === 0 ? (
        <div className="admin-card"><EmptyState title="No categories yet" text="Create your first occasion category to start organising the boutique." action={<button type="button" onClick={openAdd} className="btn btn-wine !py-2.5"><Plus size={14} /> Add Category</button>} /></div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((c) => (
            <div key={c.id} className={cn("admin-card flex flex-col overflow-hidden", !c.is_active && "opacity-75")}>
              <div className="relative aspect-[16/8] bg-sand">
                {c.image ? <Image src={c.image} alt={c.name} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" /> : <div className="flex h-full items-center justify-center text-[12px] text-muted">No cover image</div>}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1d060c]/70 via-transparent to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-[#fffdf9]/95 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#7c5b22]">Order #{c.sort_order}</span>
                <span className={cn("absolute right-3 top-3 rounded-full px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.1em]", c.is_active ? "bg-[#e9f3ec] text-forest" : "bg-[#f1e8e8] text-[#8a4a4a]")}>
                  {c.is_active ? "Visible" : "Hidden"}
                </span>
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="font-display text-[26px] leading-none text-[#fcf2e2]">{c.name}</h3>
                  <p className="mt-1 font-mono text-[10.5px] text-gold-pale/80">/collections/{c.slug}</p>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-gold">{c.tagline || "No tagline"}</p>
                <p className="mt-2 line-clamp-3 flex-1 text-[12.5px] leading-relaxed text-muted">{c.description || "No description yet."}</p>
                <div className="mt-4 flex items-center justify-between border-t border-[#f1e8db] pt-3.5">
                  <span className="text-[11.5px] text-muted"><span className="font-medium text-ink">{counts[c.slug] ?? 0}</span> products</span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => void toggleActive(c)} className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#e2d7c7] text-wine transition-colors hover:border-wine" title={c.is_active ? "Hide category" : "Show category"} aria-label={c.is_active ? "Hide category" : "Show category"}>
                      {c.is_active ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                    <button type="button" onClick={() => openEdit(c)} className="flex h-8 items-center gap-1.5 rounded-sm border border-[#e2d7c7] px-3 text-[10.5px] font-medium uppercase tracking-[0.08em] text-wine transition-colors hover:border-wine hover:bg-wine hover:text-gold-pale">
                      <Pencil size={12} /> Edit
                    </button>
                    <button type="button" onClick={() => void remove(c)} className={cn("flex h-8 w-8 items-center justify-center rounded-sm border border-[#e2d7c7] transition-colors", (counts[c.slug] ?? 0) > 0 ? "cursor-not-allowed text-muted/50" : "text-[#9b4a4a] hover:border-[#b34747] hover:bg-[#fbf1f1]")} title={(counts[c.slug] ?? 0) > 0 ? "Move products out first" : "Delete category"} aria-label={`Delete ${c.name}`}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => !saving && setOpen(false)}
        title={editing ? "Edit Category" : "Add Category"}
        subtitle={editing ? `Changing the slug updates ${counts[editing.slug] ?? 0} product link(s) automatically.` : "Create a new occasion edit for the storefront."}
        width="lg"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} disabled={saving} className="rounded-sm border border-[#e2d7c7] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#6c5a56] hover:border-wine hover:text-wine">Cancel</button>
            <button type="submit" form="category-form" disabled={saving} className="btn btn-wine !px-6 !py-2.5 !text-[10.5px]">{saving ? "Saving…" : editing ? "Save Changes" : "Create Category"}</button>
          </>
        }
      >
        <form id="category-form" onSubmit={submit} className="space-y-4" noValidate>
          {error && <p className="rounded-sm border border-[#eccaca] bg-[#fbf1f1] px-4 py-2.5 text-[12.5px] text-[#8f2c2c]">{error}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="admin-label" htmlFor="cf-name">Name *</label>
              <input id="cf-name" className="admin-input" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Festive Edit" />
            </div>
            <div>
              <label className="admin-label" htmlFor="cf-slug">Slug *</label>
              <input id="cf-slug" className="admin-input" value={form.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} placeholder="festive-edit" />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label" htmlFor="cf-tag">Tagline</label>
              <input id="cf-tag" className="admin-input" value={form.tagline} onChange={(e) => set("tagline", e.target.value)} placeholder="One evocative line shown on the occasion tile" />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label" htmlFor="cf-desc">Description</label>
              <textarea id="cf-desc" rows={4} className="admin-input resize-y" value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Describe this edit for the collection page hero." />
            </div>
            <div className="sm:col-span-2">
              <SingleImageUploader label="Cover image *" value={form.image} onChange={(url) => set("image", url)} folder="categories" hint="Shown on the homepage occasion tile and the collection page banner · JPG, PNG, WEBP, AVIF or GIF up to 10 MB · portrait photos look best" />
            </div>
            <div>
              <label className="admin-label" htmlFor="cf-order">Display order</label>
              <input id="cf-order" type="number" className="admin-input" value={form.sort_order} onChange={(e) => set("sort_order", e.target.value)} />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-ink">
                <input type="checkbox" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} className="h-4 w-4 accent-[#4b0f20]" />
                Visible on storefront
              </label>
            </div>
          </div>
        </form>
      </Modal>

      <Toast message={toast} tone={toastTone} />
    </div>
  );
}
