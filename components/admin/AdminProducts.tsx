"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Pencil, Plus, RefreshCw, Search, Star, Trash2 } from "lucide-react";
import { cn, formatINR, slugify } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Category, Product } from "@/lib/types";
import { EmptyState, Modal, PageHeading, Spinner, Toast } from "./shared";
import { ImageUploader } from "./ImageUploader";

interface FormState {
  name: string;
  slug: string;
  sku: string;
  category_slug: string;
  badge: string;
  price: string;
  mrp: string;
  stock: string;
  fabric: string;
  weave: string;
  color: string;
  color_hex: string;
  rating: string;
  review_count: string;
  saree_length: string;
  blouse_details: string;
  short_description: string;
  description: string;
  story: string;
  images: string[];
  careText: string;
  occasionText: string;
  is_featured: boolean;
  is_active: boolean;
}

const EMPTY: FormState = {
  name: "", slug: "", sku: "", category_slug: "daily-wear", badge: "", price: "", mrp: "", stock: "10",
  fabric: "", weave: "", color: "", color_hex: "#7b2233", rating: "4.8", review_count: "0",
  saree_length: "5.50 m saree + 0.80 m blouse piece",
  blouse_details: "Unstitched 0.80 m blouse piece in matching fabric.",
  short_description: "", description: "", story: "", images: [], careText: "Dry clean only\nStore in muslin cloth",
  occasionText: "Festive", is_featured: false, is_active: true,
};

function toForm(p: Product): FormState {
  return {
    name: p.name, slug: p.slug, sku: p.sku, category_slug: p.category_slug, badge: p.badge ?? "",
    price: String(p.price), mrp: String(p.mrp), stock: String(p.stock), fabric: p.fabric, weave: p.weave,
    color: p.color, color_hex: p.color_hex || "#7b2233", rating: String(p.rating ?? 4.8), review_count: String(p.review_count ?? 0),
    saree_length: p.saree_length ?? "", blouse_details: p.blouse_details ?? "", short_description: p.short_description ?? "",
    description: p.description ?? "", story: p.story ?? "", images: p.images ?? [],
    careText: (p.care ?? []).join("\n"), occasionText: (p.occasion ?? []).join(", "),
    is_featured: Boolean(p.is_featured), is_active: Boolean(p.is_active),
  };
}

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([fetch("/api/admin/products", { cache: "no-store" }), fetch("/api/admin/categories", { cache: "no-store" })]);
      const pJson = await pRes.json();
      const cJson = await cRes.json();
      if (pRes.ok) setProducts(pJson.products ?? []);
      if (cRes.ok) setCategories(cJson.categories ?? []);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Live refresh when products change elsewhere (e.g. stock from new orders)
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let timer: number | undefined;
    const ch = supabase
      .channel(`admin-products-${Math.random().toString(36).slice(2, 8)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => void load(true), 600);
      })
      .subscribe();
    return () => {
      window.clearTimeout(timer);
      supabase.removeChannel(ch);
    };
  }, [load]);

  const catMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c.name])), [categories]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter && p.category_slug !== catFilter) return false;
      if (!q) return true;
      return [p.name, p.sku, p.fabric, p.weave, p.slug].join(" ").toLowerCase().includes(q);
    });
  }, [products, query, catFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY, category_slug: catFilter || categories[0]?.slug || "daily-wear" });
    setSlugTouched(false);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm(toForm(p));
    setSlugTouched(true);
    setFormError(null);
    setModalOpen(true);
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
    setFormError(null);
    if (!form.name.trim()) return setFormError("Product name is required.");
    if (!form.category_slug) return setFormError("Please choose a category.");
    if (Number(form.price) <= 0) return setFormError("Enter a price greater than zero.");
    if (Number(form.mrp) < Number(form.price)) return setFormError("MRP should be equal to or greater than the selling price.");
    if (form.images.length === 0) return setFormError("Please upload at least one product image. The first image becomes the main photo.");
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      sku: form.sku.trim(),
      category_slug: form.category_slug,
      badge: form.badge.trim() || null,
      price: Number(form.price),
      mrp: Number(form.mrp),
      stock: Number(form.stock),
      fabric: form.fabric.trim(),
      weave: form.weave.trim(),
      color: form.color.trim(),
      color_hex: form.color_hex,
      rating: Number(form.rating) || 4.8,
      review_count: Number(form.review_count) || 0,
      saree_length: form.saree_length.trim(),
      blouse_details: form.blouse_details.trim(),
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      story: form.story.trim(),
      images: form.images,
      care: form.careText.split("\n").map((s) => s.trim()).filter(Boolean),
      occasion: form.occasionText.split(/[,\n]/).map((s) => s.trim()).filter(Boolean),
      is_featured: form.is_featured,
      is_active: form.is_active,
    };
    try {
      const res = await fetch(editing ? `/api/admin/products/${editing.id}` : "/api/admin/products", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not save the product.");
        setSaving(false);
        return;
      }
      setModalOpen(false);
      showToast(editing ? `Updated “${data.product.name}”.` : `“${data.product.name}” is now live on the storefront.`);
      await load(true);
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (p: Product) => {
    setTogglingId(p.id);
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !p.is_active }),
      });
      const data = await res.json();
      if (res.ok) {
        setProducts((prev) => prev.map((x) => (x.id === p.id ? data.product : x)));
        showToast(data.product.is_active ? `“${p.name}” is live again.` : `“${p.name}” moved to drafts.`);
      } else {
        showToast(data.error || "Could not update status.");
      }
    } finally {
      setTogglingId(null);
    }
  };

  const remove = async (p: Product) => {
    if (!window.confirm(`Delete “${p.name}” permanently? Past orders will keep their records.`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      setProducts((prev) => prev.filter((x) => x.id !== p.id));
      showToast(`“${p.name}” deleted.`);
    } else {
      showToast(data.error || "Could not delete product.");
    }
  };

  return (
    <div>
      <PageHeading
        title="Products"
        subtitle="Add, edit, feature and pause sarees. Changes go live on the storefront immediately."
        actions={
          <>
            <button type="button" onClick={() => void load(true)} className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#e3d7c6] bg-[#fffdf9] text-wine hover:border-wine" aria-label="Refresh products">
              <RefreshCw size={14} />
            </button>
            <button type="button" onClick={openAdd} className="btn btn-wine !px-5 !py-2.5 !text-[10.5px]">
              <Plus size={14} /> Add Product
            </button>
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row">
          <div className="relative w-full sm:max-w-[320px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, SKU, fabric…" className="admin-input !pl-9" />
          </div>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="admin-input sm:max-w-[200px]">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <p className="text-[12px] text-muted">
          <span className="font-medium text-ink">{filtered.length}</span> of {products.length} products · {products.filter((p) => p.is_featured).length} featured
        </p>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <Spinner label="Loading products…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No products found"
            text={query || catFilter ? "Try clearing your search or category filter." : "Add your first saree to open the boutique."}
            action={<button type="button" onClick={openAdd} className="btn btn-wine !py-2.5"><Plus size={14} /> Add Product</button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table w-full min-w-[900px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Visibility</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="relative h-[58px] w-[44px] shrink-0 overflow-hidden rounded-sm bg-sand">
                          {p.images?.[0] && <Image src={p.images[0]} alt={p.name} fill sizes="44px" className="object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 font-display text-[18px] leading-tight text-ink">
                            {p.name}
                            {p.is_featured && <Star size={12} className="shrink-0 fill-gold text-gold" />}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted">{p.sku} · {p.fabric}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="rounded-full bg-[#f4ecdf] px-2.5 py-1 text-[10.5px] font-medium capitalize text-[#7c5b22]">
                        {catMap[p.category_slug] ?? p.category_slug}
                      </span>
                    </td>
                    <td>
                      <p className="font-medium text-ink">{formatINR(p.price)}</p>
                      <p className="text-[11px] text-muted line-through">{formatINR(p.mrp)}</p>
                    </td>
                    <td>
                      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold", p.stock === 0 ? "bg-[#f8e4e4] text-[#a33]" : p.stock <= 5 ? "bg-[#fbf0dc] text-[#996515]" : "bg-[#e9f3ec] text-forest")}>
                        {p.stock === 0 ? "Sold out" : `${p.stock} in stock`}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => void toggleActive(p)}
                        disabled={togglingId === p.id}
                        className={cn(
                          "relative h-6 w-11 rounded-full transition-colors disabled:opacity-50",
                          p.is_active ? "bg-forest" : "bg-[#d5c8b6]",
                        )}
                        aria-label={p.is_active ? "Move to drafts" : "Publish product"}
                        title={p.is_active ? "Live — click to move to drafts" : "Draft — click to publish"}
                      >
                        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", p.is_active ? "left-[22px]" : "left-0.5")} />
                      </button>
                      <span className="ml-2 text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted">{p.is_active ? "Live" : "Draft"}</span>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => openEdit(p)} className="flex h-8 items-center gap-1.5 rounded-sm border border-[#e2d7c7] px-3 text-[10.5px] font-medium uppercase tracking-[0.08em] text-wine transition-colors hover:border-wine hover:bg-wine hover:text-gold-pale">
                          <Pencil size={12} /> Edit
                        </button>
                        <button type="button" onClick={() => void remove(p)} className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#e2d7c7] text-[#9b4a4a] transition-colors hover:border-[#b34747] hover:bg-[#fbf1f1]" aria-label={`Delete ${p.name}`}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? "Edit Product" : "Add a New Saree"}
        subtitle={editing ? `Editing “${editing.name}” · ${editing.sku}` : "Fill in the details below — it goes live as soon as you save."}
        width="2xl"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} disabled={saving} className="rounded-sm border border-[#e2d7c7] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#6c5a56] hover:border-wine hover:text-wine">
              Cancel
            </button>
            <button type="submit" form="product-form" disabled={saving} className="btn btn-wine !px-6 !py-2.5 !text-[10.5px]">
              {saving ? "Saving…" : editing ? "Save Changes" : "Publish Product"}
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={submit} className="space-y-6" noValidate>
          {formError && <p className="rounded-sm border border-[#eccaca] bg-[#fbf1f1] px-4 py-2.5 text-[12.5px] text-[#8f2c2c]">{formError}</p>}

          <section>
            <h3 className="mb-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#a08555]">Essentials</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="admin-label" htmlFor="pf-name">Product name *</label>
                <input id="pf-name" className="admin-input" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Meenakshi Kanjivaram Silk Saree" />
              </div>
              <div>
                <label className="admin-label" htmlFor="pf-slug">URL slug *</label>
                <input id="pf-slug" className="admin-input" value={form.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} placeholder="meenakshi-kanjivaram" />
              </div>
              <div>
                <label className="admin-label" htmlFor="pf-sku">SKU</label>
                <input id="pf-sku" className="admin-input" value={form.sku} onChange={(e) => set("sku", e.target.value)} placeholder="Auto-generated if blank" />
              </div>
              <div>
                <label className="admin-label" htmlFor="pf-cat">Category *</label>
                <select id="pf-cat" className="admin-input" value={form.category_slug} onChange={(e) => set("category_slug", e.target.value)}>
                  {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="admin-label" htmlFor="pf-badge">Badge (optional)</label>
                <input id="pf-badge" className="admin-input" value={form.badge} onChange={(e) => set("badge", e.target.value)} placeholder="Bestseller, New, Limited Edition…" />
              </div>
              <div>
                <label className="admin-label" htmlFor="pf-price">Selling price (₹) *</label>
                <input id="pf-price" type="number" min="0" step="1" className="admin-input" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="14999" />
              </div>
              <div>
                <label className="admin-label" htmlFor="pf-mrp">MRP (₹) *</label>
                <input id="pf-mrp" type="number" min="0" step="1" className="admin-input" value={form.mrp} onChange={(e) => set("mrp", e.target.value)} placeholder="18999" />
              </div>
              <div>
                <label className="admin-label" htmlFor="pf-stock">Stock quantity *</label>
                <input id="pf-stock" type="number" min="0" step="1" className="admin-input" value={form.stock} onChange={(e) => set("stock", e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="admin-label" htmlFor="pf-rating">Rating (0–5)</label>
                  <input id="pf-rating" type="number" min="0" max="5" step="0.1" className="admin-input" value={form.rating} onChange={(e) => set("rating", e.target.value)} />
                </div>
                <div>
                  <label className="admin-label" htmlFor="pf-reviews">Reviews</label>
                  <input id="pf-reviews" type="number" min="0" step="1" className="admin-input" value={form.review_count} onChange={(e) => set("review_count", e.target.value)} />
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#a08555]">Weave &amp; fabric</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="admin-label" htmlFor="pf-fabric">Fabric</label>
                <input id="pf-fabric" className="admin-input" value={form.fabric} onChange={(e) => set("fabric", e.target.value)} placeholder="Pure Mulberry Silk" />
              </div>
              <div>
                <label className="admin-label" htmlFor="pf-weave">Weave</label>
                <input id="pf-weave" className="admin-input" value={form.weave} onChange={(e) => set("weave", e.target.value)} placeholder="Kanjivaram · Korvai" />
              </div>
              <div>
                <label className="admin-label" htmlFor="pf-color">Colour name</label>
                <input id="pf-color" className="admin-input" value={form.color} onChange={(e) => set("color", e.target.value)} placeholder="Emerald Green" />
              </div>
              <div>
                <label className="admin-label" htmlFor="pf-hex">Colour swatch</label>
                <div className="flex items-center gap-2">
                  <input id="pf-hex" type="color" value={/^#[0-9a-fA-F]{6}$/.test(form.color_hex) ? form.color_hex : "#7b2233"} onChange={(e) => set("color_hex", e.target.value)} className="h-[38px] w-11 cursor-pointer rounded border border-[#e2d7c7] bg-[#fffdf9] p-1" />
                  <input className="admin-input" value={form.color_hex} onChange={(e) => set("color_hex", e.target.value)} placeholder="#1e5b45" />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label" htmlFor="pf-length">Saree length &amp; blouse</label>
                <input id="pf-length" className="admin-input" value={form.saree_length} onChange={(e) => set("saree_length", e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label" htmlFor="pf-occasion">Occasions (comma separated)</label>
                <input id="pf-occasion" className="admin-input" value={form.occasionText} onChange={(e) => set("occasionText", e.target.value)} placeholder="Wedding Guest, Reception, Festive" />
              </div>
              <div className="sm:col-span-2 lg:col-span-4">
                <label className="admin-label" htmlFor="pf-blouse">Blouse details</label>
                <input id="pf-blouse" className="admin-input" value={form.blouse_details} onChange={(e) => set("blouse_details", e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label" htmlFor="pf-care">Care instructions (one per line)</label>
                <textarea id="pf-care" rows={4} className="admin-input resize-y" value={form.careText} onChange={(e) => set("careText", e.target.value)} />
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#a08555]">Story &amp; descriptions</h3>
            <div className="grid gap-4">
              <div>
                <label className="admin-label" htmlFor="pf-short">Short description (shown beside price)</label>
                <textarea id="pf-short" rows={2} className="admin-input resize-y" value={form.short_description} onChange={(e) => set("short_description", e.target.value)} />
              </div>
              <div>
                <label className="admin-label" htmlFor="pf-desc">Full description</label>
                <textarea id="pf-desc" rows={4} className="admin-input resize-y" value={form.description} onChange={(e) => set("description", e.target.value)} />
              </div>
              <div>
                <label className="admin-label" htmlFor="pf-story">The weave story</label>
                <textarea id="pf-story" rows={3} className="admin-input resize-y" value={form.story} onChange={(e) => set("story", e.target.value)} />
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#a08555]">Images &amp; visibility</h3>
            <ImageUploader
              value={form.images}
              onChange={(urls) => set("images", urls)}
              multiple
              max={10}
              folder="products"
              label="Product images *"
              hint="Upload multiple images from your computer or phone · JPG, PNG, WEBP, AVIF or GIF up to 10 MB each · first image is the main photo, followed by the gallery order · use the arrows to reorder or the star to make an image the main one"
            />
            <div className="mt-4 flex flex-wrap gap-6">
              <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-ink">
                <input type="checkbox" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} className="h-4 w-4 accent-[#4b0f20]" />
                Live on storefront
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-ink">
                <input type="checkbox" checked={form.is_featured} onChange={(e) => set("is_featured", e.target.checked)} className="h-4 w-4 accent-[#4b0f20]" />
                Feature in curated edits &amp; “All” tab
              </label>
            </div>
          </section>
        </form>
      </Modal>

      <Toast message={toast} />
    </div>
  );
}
