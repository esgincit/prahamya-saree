"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Check, ImageIcon, Megaphone, Pencil, Plus, Save, Tag, Trash2 } from "lucide-react";
import { cn, formatDate, formatINR } from "@/lib/format";
import type { Coupon, SiteSettings } from "@/lib/types";
import { PageHeading, Spinner, Toast } from "./shared";
import { SingleImageUploader } from "./ImageUploader";

type TabKey = "storefront" | "editorials" | "commerce" | "contact";
const TABS: { key: TabKey; label: string }[] = [
  { key: "storefront", label: "Homepage & Hero" },
  { key: "editorials", label: "Editorial Banners" },
  { key: "commerce", label: "Store, Payments & Coupons" },
  { key: "contact", label: "Contact & Studio" },
];

interface CouponForm {
  code: string;
  description: string;
  discount_type: "percent" | "fixed";
  discount_value: string;
  min_order: string;
  max_discount: string;
  is_active: boolean;
}
const EMPTY_COUPON: CouponForm = { code: "", description: "", discount_type: "percent", discount_value: "10", min_order: "2999", max_discount: "", is_active: true };

export function AdminSettings({ initialSettings }: { initialSettings: SiteSettings }) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [tab, setTab] = useState<TabKey>("storefront");
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [toastTone, setToastTone] = useState<"success" | "error">("success");
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [couponForm, setCouponForm] = useState<CouponForm>(EMPTY_COUPON);
  const [couponEditing, setCouponEditing] = useState<string | null>(null);
  const [couponSaving, setCouponSaving] = useState(false);

  const notify = (msg: string, tone: "success" | "error" = "success") => {
    setToast(msg);
    setToastTone(tone);
    window.setTimeout(() => setToast(null), 3500);
  };

  const loadCoupons = useCallback(async () => {
    setCouponsLoading(true);
    try {
      const res = await fetch("/api/admin/coupons", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setCoupons(data.coupons ?? []);
    } finally {
      setCouponsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === "commerce") void loadCoupons();
  }, [tab, loadCoupons]);

  function updateGroup<K extends keyof SiteSettings>(group: K, patch: Partial<SiteSettings[K]>) {
    setSettings((s) => ({ ...s, [group]: { ...s[group], ...patch } }));
    if (savedKey === group) setSavedKey(null);
  }

  const saveGroup = async (group: keyof SiteSettings, label: string) => {
    setSavingKey(group);
    setErrorKey(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: group, value: settings[group] }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorKey(group);
        notify(data.error || "Could not save settings.", "error");
      } else {
        setSavedKey(group);
        notify(`${label} saved — storefront updated.`);
        window.setTimeout(() => setSavedKey((k) => (k === group ? null : k)), 3000);
      }
    } catch {
      setErrorKey(group);
      notify("Network error. Please try again.", "error");
    } finally {
      setSavingKey(null);
    }
  };

  const SaveButton = ({ group, label }: { group: keyof SiteSettings; label: string }) => (
    <div className="mt-5 flex items-center justify-end gap-3 border-t border-[#f0e7da] pt-4">
      {savedKey === group && <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-forest"><Check size={14} /> Saved &amp; live</span>}
      {errorKey === group && <span className="text-[11.5px] text-[#a33]">Save failed — try again</span>}
      <button type="submit" disabled={savingKey === group} className="btn btn-wine !px-5 !py-2.5 !text-[10.5px]">
        {savingKey === group ? "Saving…" : <><Save size={13} /> Save {label}</>}
      </button>
    </div>
  );

  const submitCoupon = async (e: FormEvent) => {
    e.preventDefault();
    if (!couponForm.code.trim()) return notify("Coupon code is required.", "error");
    setCouponSaving(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponForm.code.trim().toUpperCase(),
          description: couponForm.description.trim(),
          discount_type: couponForm.discount_type,
          discount_value: Number(couponForm.discount_value),
          min_order: Number(couponForm.min_order) || 0,
          max_discount: couponForm.max_discount === "" ? null : Number(couponForm.max_discount),
          is_active: couponForm.is_active,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not save coupon.", "error");
      } else {
        notify(`Coupon ${data.coupon.code} saved.`);
        setCouponForm(EMPTY_COUPON);
        setCouponEditing(null);
        await loadCoupons();
      }
    } catch {
      notify("Network error. Please try again.", "error");
    } finally {
      setCouponSaving(false);
    }
  };

  const editCoupon = (c: Coupon) => {
    setCouponEditing(c.code);
    setCouponForm({
      code: c.code,
      description: c.description ?? "",
      discount_type: c.discount_type,
      discount_value: String(c.discount_value),
      min_order: String(c.min_order ?? 0),
      max_discount: c.max_discount != null ? String(c.max_discount) : "",
      is_active: c.is_active,
    });
    document.getElementById("coupon-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const deleteCoupon = async (code: string) => {
    if (!window.confirm(`Delete coupon ${code}?`)) return;
    const res = await fetch(`/api/admin/coupons?code=${encodeURIComponent(code)}`, { method: "DELETE" });
    if (res.ok) {
      setCoupons((prev) => prev.filter((c) => c.code !== code));
      notify(`Coupon ${code} deleted.`);
    } else notify("Could not delete coupon.", "error");
  };

  return (
    <div>
      <PageHeading
        title="Site Settings"
        subtitle="Control the hero, banners, announcement, shipping rules, contact details and offers — no code needed."
      />

      <div className="no-scrollbar mb-5 flex items-center gap-1.5 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "shrink-0 rounded-sm px-4 py-2.5 text-[11.5px] font-medium transition-colors",
              tab === t.key ? "bg-wine text-gold-pale" : "bg-[#fffdf9] text-[#6c5a56] hover:bg-[#f4ecdf]",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ─────────── Storefront tab ─────────── */}
      {tab === "storefront" && (
        <div className="grid gap-5 xl:grid-cols-2">
          {/* Announcement */}
          <form onSubmit={(e) => { e.preventDefault(); void saveGroup("announcement", "Announcement"); }} className="admin-card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f6eee2] text-gold"><Megaphone size={18} /></span>
              <div>
                <h2 className="font-display text-[24px] leading-none text-[#2a1d1d]">Announcement bar</h2>
                <p className="mt-1 text-[11.5px] text-muted">The thin strip at the very top of every page</p>
              </div>
            </div>
            <div className="mt-5">
              <label className="admin-label" htmlFor="set-ann">Message</label>
              <textarea id="set-ann" rows={2} className="admin-input resize-y" value={settings.announcement.text} onChange={(e) => updateGroup("announcement", { text: e.target.value })} />
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-[12.5px] text-ink">
              <input type="checkbox" checked={settings.announcement.is_active} onChange={(e) => updateGroup("announcement", { is_active: e.target.checked })} className="h-4 w-4 accent-[#4b0f20]" />
              Show announcement bar
            </label>
            <SaveButton group="announcement" label="Announcement" />
          </form>

          {/* About */}
          <form onSubmit={(e) => { e.preventDefault(); void saveGroup("about", "About story"); }} className="admin-card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f6eee2] text-gold"><ImageIcon size={18} /></span>
              <div>
                <h2 className="font-display text-[24px] leading-none text-[#2a1d1d]">Our Story page</h2>
                <p className="mt-1 text-[11.5px] text-muted">Hero of the “Our Story” page</p>
              </div>
            </div>
            <div className="mt-5 grid gap-4">
              <div>
                <label className="admin-label" htmlFor="ab-eye">Eyebrow</label>
                <input id="ab-eye" className="admin-input" value={settings.about.eyebrow} onChange={(e) => updateGroup("about", { eyebrow: e.target.value })} />
              </div>
              <div>
                <label className="admin-label" htmlFor="ab-title">Title (line break = new line, 2nd line shown in gold italics)</label>
                <textarea id="ab-title" rows={2} className="admin-input resize-y" value={settings.about.title} onChange={(e) => updateGroup("about", { title: e.target.value })} />
              </div>
              <div>
                <label className="admin-label" htmlFor="ab-text">Brand story</label>
                <textarea id="ab-text" rows={4} className="admin-input resize-y" value={settings.about.text} onChange={(e) => updateGroup("about", { text: e.target.value })} />
              </div>
              <SingleImageUploader
                label="Hero image *"
                value={settings.about.image}
                onChange={(url) => updateGroup("about", { image: url })}
                folder="about"
                hint="Used as the right-hand banner on the Our Story page · landscape photos look best · up to 10 MB"
              />
            </div>
            <SaveButton group="about" label="Story" />
          </form>

          {/* Hero */}
          <form onSubmit={(e) => { e.preventDefault(); void saveGroup("hero", "Hero section"); }} className="admin-card p-5 sm:p-6 xl:col-span-2">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f6eee2] text-gold"><ImageIcon size={18} /></span>
                <div>
                  <h2 className="font-display text-[24px] leading-none text-[#2a1d1d]">Homepage hero</h2>
                  <p className="mt-1 text-[11.5px] text-muted">Headline, buttons, image and floating note card</p>
                </div>
              </div>
              {settings.hero.image && (
                <div className="relative hidden h-[112px] w-[90px] shrink-0 overflow-hidden rounded-t-[46px] border border-gold/50 bg-sand sm:block">
                  <Image src={settings.hero.image} alt="Hero preview" fill sizes="90px" className="object-cover" unoptimized />
                </div>
              )}
            </div>
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <div>
                <label className="admin-label" htmlFor="h-eye">Eyebrow</label>
                <input id="h-eye" className="admin-input" value={settings.hero.eyebrow} onChange={(e) => updateGroup("hero", { eyebrow: e.target.value })} />
              </div>
              <SingleImageUploader
                label="Hero image *"
                value={settings.hero.image}
                onChange={(url) => updateGroup("hero", { image: url })}
                folder="banners"
                hint="Shown inside the arched frame on the right of the homepage hero · portrait photo recommended · up to 10 MB"
              />
              <div>
                <label className="admin-label" htmlFor="h-title">Headline (line break = new line, 2nd line in wine italics)</label>
                <textarea id="h-title" rows={2} className="admin-input resize-y" value={settings.hero.title} onChange={(e) => updateGroup("hero", { title: e.target.value })} />
              </div>
              <div>
                <label className="admin-label" htmlFor="h-note-title">Floating card title</label>
                <textarea id="h-note-title" rows={2} className="admin-input resize-y" value={settings.hero.note_title} onChange={(e) => updateGroup("hero", { note_title: e.target.value })} />
              </div>
              <div className="lg:col-span-2">
                <label className="admin-label" htmlFor="h-sub">Subtitle</label>
                <textarea id="h-sub" rows={2} className="admin-input resize-y" value={settings.hero.subtitle} onChange={(e) => updateGroup("hero", { subtitle: e.target.value })} />
              </div>
              <div>
                <label className="admin-label" htmlFor="h-note-text">Floating card text</label>
                <input id="h-note-text" className="admin-input" value={settings.hero.note_text} onChange={(e) => updateGroup("hero", { note_text: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="admin-label" htmlFor="h-p1">Primary button label</label>
                  <input id="h-p1" className="admin-input" value={settings.hero.primary_label} onChange={(e) => updateGroup("hero", { primary_label: e.target.value })} />
                </div>
                <div>
                  <label className="admin-label" htmlFor="h-p2">Primary link</label>
                  <input id="h-p2" className="admin-input" value={settings.hero.primary_link} onChange={(e) => updateGroup("hero", { primary_link: e.target.value })} />
                </div>
                <div>
                  <label className="admin-label" htmlFor="h-s1">Secondary button label</label>
                  <input id="h-s1" className="admin-input" value={settings.hero.secondary_label} onChange={(e) => updateGroup("hero", { secondary_label: e.target.value })} />
                </div>
                <div>
                  <label className="admin-label" htmlFor="h-s2">Secondary link</label>
                  <input id="h-s2" className="admin-input" value={settings.hero.secondary_link} onChange={(e) => updateGroup("hero", { secondary_link: e.target.value })} />
                </div>
              </div>
            </div>
            <SaveButton group="hero" label="Hero" />
          </form>
        </div>
      )}

      {/* ─────────── Editorials tab ─────────── */}
      {tab === "editorials" && (
        <div className="grid gap-5 xl:grid-cols-2">
          {([
            { group: "editorial_bride" as const, title: "Bridal editorial banner", desc: "Dark wine section on the homepage · image left, text right" },
            { group: "editorial_gift" as const, title: "Gifting editorial banner", desc: "Cream split card on the homepage · text left, image right" },
          ]).map(({ group, title, desc }) => {
            const g = settings[group];
            return (
              <form key={group} onSubmit={(e) => { e.preventDefault(); void saveGroup(group, title); }} className="admin-card p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-[25px] leading-none text-[#2a1d1d]">{title}</h2>
                    <p className="mt-1.5 text-[11.5px] text-muted">{desc}</p>
                  </div>
                  {g.image && (
                    <div className="relative h-[92px] w-[76px] shrink-0 overflow-hidden rounded-sm border border-[#e2d7c7] bg-sand">
                      <Image src={g.image} alt="Banner preview" fill sizes="76px" className="object-cover" unoptimized />
                    </div>
                  )}
                </div>
                <div className="mt-5 grid gap-4">
                  <div>
                    <label className="admin-label" htmlFor={`${group}-eye`}>Eyebrow</label>
                    <input id={`${group}-eye`} className="admin-input" value={g.eyebrow} onChange={(e) => updateGroup(group, { eyebrow: e.target.value })} />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor={`${group}-title`}>Title (line breaks create new lines)</label>
                    <textarea id={`${group}-title`} rows={3} className="admin-input resize-y" value={g.title} onChange={(e) => updateGroup(group, { title: e.target.value })} />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor={`${group}-text`}>Body text</label>
                    <textarea id={`${group}-text`} rows={4} className="admin-input resize-y" value={g.text} onChange={(e) => updateGroup(group, { text: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="admin-label" htmlFor={`${group}-cta`}>Button label</label>
                      <input id={`${group}-cta`} className="admin-input" value={g.cta_label} onChange={(e) => updateGroup(group, { cta_label: e.target.value })} />
                    </div>
                    <div>
                      <label className="admin-label" htmlFor={`${group}-link`}>Button link</label>
                      <input id={`${group}-link`} className="admin-input" value={g.cta_link} onChange={(e) => updateGroup(group, { cta_link: e.target.value })} />
                    </div>
                  </div>
                  <SingleImageUploader
                    label="Banner image *"
                    value={g.image}
                    onChange={(url) => updateGroup(group, { image: url })}
                    folder="banners"
                    hint="Upload a portrait image (roughly 4:5) — it fills the editorial panel on the homepage · up to 10 MB"
                  />
                </div>
                <SaveButton group={group} label="Banner" />
              </form>
            );
          })}
        </div>
      )}

      {/* ─────────── Commerce tab ─────────── */}
      {tab === "commerce" && (
        <div className="grid gap-5 xl:grid-cols-2">
          <form onSubmit={(e) => { e.preventDefault(); void saveGroup("store", "Store rules"); }} className="admin-card p-5 sm:p-6">
            <h2 className="font-display text-[25px] leading-none text-[#2a1d1d]">Shipping &amp; payment rules</h2>
            <p className="mt-1.5 text-[11.5px] text-muted">Used at checkout, in the bag drawer and by the order-placement function.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="admin-label" htmlFor="st-free">Free shipping threshold (₹)</label>
                <input id="st-free" type="number" min="0" className="admin-input" value={settings.store.free_shipping_threshold} onChange={(e) => updateGroup("store", { free_shipping_threshold: Number(e.target.value) || 0 })} />
              </div>
              <div>
                <label className="admin-label" htmlFor="st-fee">Shipping fee (₹)</label>
                <input id="st-fee" type="number" min="0" className="admin-input" value={settings.store.shipping_fee} onChange={(e) => updateGroup("store", { shipping_fee: Number(e.target.value) || 0 })} />
              </div>
            </div>
            <div className="mt-5 space-y-3">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-sm border border-[#ece2d4] bg-[#fbf8f2] px-4 py-3 text-[12.5px] text-ink">
                <span><strong className="font-medium">Cash on Delivery</strong><br /><span className="text-[11.5px] text-muted">Offer COD at checkout</span></span>
                <input type="checkbox" checked={settings.store.cod_enabled} onChange={(e) => updateGroup("store", { cod_enabled: e.target.checked })} className="h-4 w-4 accent-[#4b0f20]" />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-sm border border-[#ece2d4] bg-[#fbf8f2] px-4 py-3 text-[12.5px] text-ink">
                <span><strong className="font-medium">Online payment (UPI / Card link)</strong><br /><span className="text-[11.5px] text-muted">Concierge shares a secure payment link after order placement</span></span>
                <input type="checkbox" checked={settings.store.online_enabled} onChange={(e) => updateGroup("store", { online_enabled: e.target.checked })} className="h-4 w-4 accent-[#4b0f20]" />
              </label>
            </div>
            <p className="mt-3 rounded-sm bg-[#fbf5ea] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#7c5b22]">
              Shipping is computed on the order subtotal <em>after</em> coupon discount. Changes apply to new orders immediately.
            </p>
            <SaveButton group="store" label="Store rules" />
          </form>

          <div className="admin-card p-5 sm:p-6" id="coupon-form">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f6eee2] text-gold"><Tag size={18} /></span>
              <div>
                <h2 className="font-display text-[25px] leading-none text-[#2a1d1d]">{couponEditing ? `Edit coupon · ${couponEditing}` : "Create a coupon"}</h2>
                <p className="mt-1 text-[11.5px] text-muted">Discount codes customers can apply in the bag at checkout</p>
              </div>
            </div>
            <form onSubmit={submitCoupon} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="admin-label" htmlFor="cp-code">Code *</label>
                <input id="cp-code" className="admin-input uppercase" value={couponForm.code} onChange={(e) => setCouponForm((f) => ({ ...f, code: e.target.value.toUpperCase().replace(/\s/g, "") }))} placeholder="FESTIVE15" />
              </div>
              <div>
                <label className="admin-label" htmlFor="cp-type">Discount type</label>
                <select id="cp-type" className="admin-input" value={couponForm.discount_type} onChange={(e) => setCouponForm((f) => ({ ...f, discount_type: e.target.value as "percent" | "fixed" }))}>
                  <option value="percent">Percentage off</option>
                  <option value="fixed">Flat ₹ off</option>
                </select>
              </div>
              <div>
                <label className="admin-label" htmlFor="cp-val">{couponForm.discount_type === "percent" ? "Percent off (%)" : "Flat discount (₹)"}</label>
                <input id="cp-val" type="number" min="1" className="admin-input" value={couponForm.discount_value} onChange={(e) => setCouponForm((f) => ({ ...f, discount_value: e.target.value }))} />
              </div>
              <div>
                <label className="admin-label" htmlFor="cp-min">Minimum order (₹)</label>
                <input id="cp-min" type="number" min="0" className="admin-input" value={couponForm.min_order} onChange={(e) => setCouponForm((f) => ({ ...f, min_order: e.target.value }))} />
              </div>
              <div>
                <label className="admin-label" htmlFor="cp-max">Max discount (₹, % coupons)</label>
                <input id="cp-max" type="number" min="0" className="admin-input" value={couponForm.max_discount} onChange={(e) => setCouponForm((f) => ({ ...f, max_discount: e.target.value }))} placeholder="Optional cap" disabled={couponForm.discount_type !== "percent"} />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-ink">
                  <input type="checkbox" checked={couponForm.is_active} onChange={(e) => setCouponForm((f) => ({ ...f, is_active: e.target.checked }))} className="h-4 w-4 accent-[#4b0f20]" /> Active
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label" htmlFor="cp-desc">Description shown at checkout</label>
                <input id="cp-desc" className="admin-input" value={couponForm.description} onChange={(e) => setCouponForm((f) => ({ ...f, description: e.target.value }))} placeholder="10% off on orders above ₹2,999 (max ₹1,500 off)" />
              </div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <button type="submit" disabled={couponSaving} className="btn btn-wine !px-5 !py-2.5 !text-[10.5px]">
                  {couponSaving ? "Saving…" : couponEditing ? <><Save size={13} /> Update Coupon</> : <><Plus size={13} /> Create Coupon</>}
                </button>
                {couponEditing && (
                  <button type="button" onClick={() => { setCouponEditing(null); setCouponForm(EMPTY_COUPON); }} className="rounded-sm border border-[#e2d7c7] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[#6c5a56] hover:border-wine hover:text-wine">Cancel</button>
                )}
              </div>
            </form>

            <div className="mt-6 border-t border-[#f0e7da] pt-5">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#a08555]">Active &amp; archived coupons</h3>
              {couponsLoading ? (
                <Spinner label="Loading coupons…" />
              ) : coupons.length === 0 ? (
                <p className="mt-3 text-[12.5px] text-muted">No coupons yet. Create your first offer above.</p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {coupons.map((c) => (
                    <li key={c.code} className="flex flex-col gap-2 rounded-sm border border-[#ece2d4] bg-[#fbf8f2] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 text-[12.5px]">
                          <span className="rounded-sm bg-wine px-2 py-0.5 text-[10.5px] font-semibold tracking-wider text-gold-pale">{c.code}</span>
                          <span className="font-medium text-wine">{c.discount_type === "percent" ? `${c.discount_value}% off` : `${formatINR(Number(c.discount_value))} off`}</span>
                          <span className="text-[11px] text-muted">min {formatINR(Number(c.min_order))}{c.max_discount ? ` · max ${formatINR(Number(c.max_discount))}` : ""}</span>
                          <span className={cn("rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em]", c.is_active ? "bg-[#e9f3ec] text-forest" : "bg-[#f1e8e8] text-[#8a4a4a]")}>{c.is_active ? "Active" : "Paused"}</span>
                        </p>
                        <p className="mt-1 text-[11.5px] text-muted">{c.description || "No description"} {c.expires_at ? `· expires ${formatDate(c.expires_at)}` : ""}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button type="button" onClick={() => editCoupon(c)} className="flex h-8 items-center gap-1.5 rounded-sm border border-[#e2d7c7] bg-[#fffdf9] px-3 text-[10.5px] font-medium uppercase tracking-[0.08em] text-wine hover:border-wine"><Pencil size={12} /> Edit</button>
                        <button type="button" onClick={() => void deleteCoupon(c.code)} className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#e2d7c7] bg-[#fffdf9] text-[#9b4a4a] hover:border-[#b34747] hover:bg-[#fbf1f1]" aria-label={`Delete coupon ${c.code}`}><Trash2 size={13} /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─────────── Contact tab ─────────── */}
      {tab === "contact" && (
        <form onSubmit={(e) => { e.preventDefault(); void saveGroup("contact", "Contact details"); }} className="admin-card mx-auto max-w-[900px] p-5 sm:p-6">
          <h2 className="font-display text-[25px] leading-none text-[#2a1d1d]">Contact &amp; studio details</h2>
          <p className="mt-1.5 text-[11.5px] text-muted">Shown in the footer, on “Talk to our Expert”, WhatsApp buttons and order help cards.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="admin-label" htmlFor="ct-phone">Phone number</label>
              <input id="ct-phone" className="admin-input" value={settings.contact.phone} onChange={(e) => updateGroup("contact", { phone: e.target.value })} />
            </div>
            <div>
              <label className="admin-label" htmlFor="ct-email">Email address</label>
              <input id="ct-email" type="email" className="admin-input" value={settings.contact.email} onChange={(e) => updateGroup("contact", { email: e.target.value })} />
            </div>
            <div>
              <label className="admin-label" htmlFor="ct-wa">WhatsApp number (country code, digits only)</label>
              <input id="ct-wa" className="admin-input" value={settings.contact.whatsapp} onChange={(e) => updateGroup("contact", { whatsapp: e.target.value })} placeholder="919840012345" />
            </div>
            <div>
              <label className="admin-label" htmlFor="ct-hours">Studio hours</label>
              <input id="ct-hours" className="admin-input" value={settings.contact.hours} onChange={(e) => updateGroup("contact", { hours: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label" htmlFor="ct-address">Studio address</label>
              <textarea id="ct-address" rows={2} className="admin-input resize-y" value={settings.contact.address} onChange={(e) => updateGroup("contact", { address: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label" htmlFor="ct-ig">Instagram URL</label>
              <input id="ct-ig" className="admin-input" value={settings.contact.instagram} onChange={(e) => updateGroup("contact", { instagram: e.target.value })} />
            </div>
          </div>
          <SaveButton group="contact" label="Contact details" />
        </form>
      )}

      <Toast message={toast} tone={toastTone} />
    </div>
  );
}
