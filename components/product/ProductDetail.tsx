"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Check,
  ChevronDown,
  Heart,
  Minus,
  Plus,
  RefreshCcw,
  Ruler,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { cn, discountPercent, formatINR } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/types";
import { useStore } from "../store/StoreProvider";

const ACCORDIONS = ["Description", "The weave story", "Fabric & care", "Blouse & drape"] as const;
type AccordionKey = (typeof ACCORDIONS)[number];

export function ProductDetail({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, toggleWishlist, isWishlisted } = useStore();
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [stock, setStock] = useState(product.stock);
  const [activeProduct, setActiveProduct] = useState(product.is_active);
  const [open, setOpen] = useState<AccordionKey | null>("Description");
  const [pincode, setPincode] = useState("");
  const [pinResult, setPinResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  const images = product.images.length ? product.images : ["/images/logo.webp"];
  const off = discountPercent(product.mrp, product.price);
  const wished = isWishlisted(product.id);
  const soldOut = !activeProduct || stock <= 0;
  const liveProduct: Product = useMemo(
    () => ({ ...product, stock: activeProduct ? stock : 0, is_active: activeProduct }),
    [product, stock, activeProduct],
  );

  // Real-time inventory subscription
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const channel = supabase
      .channel(`product-live-${product.id}-${Math.random().toString(36).slice(2, 8)}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "products", filter: `id=eq.${product.id}` },
        (payload: { new: { stock?: number; is_active?: boolean; price?: number; mrp?: number } }) => {
          const row = payload.new;
          if (row.stock !== undefined) {
            setStock(Number(row.stock));
            setQty((q) => Math.max(1, Math.min(q, Math.max(1, Number(row.stock)))));
          }
          if (row.is_active !== undefined) setActiveProduct(Boolean(row.is_active));
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [product.id]);

  useEffect(() => {
    if (stock > 0) setQty((q) => Math.min(q, stock));
  }, [stock]);

  const showFlash = (msg: string) => {
    setFlash(msg);
    window.setTimeout(() => setFlash(null), 2200);
  };

  const handleAdd = (buyNow = false) => {
    if (soldOut) return;
    addItem(liveProduct, qty, !buyNow);
    if (buyNow) router.push("/checkout");
    else showFlash("Added to your bag");
  };

  const checkPin = () => {
    if (!/^\d{6}$/.test(pincode)) {
      setPinResult({ ok: false, text: "Please enter a valid 6-digit PIN code." });
      return;
    }
    setPinResult({
      ok: true,
      text: `Delivery available at ${pincode} · Usually delivered in 4–6 working days · Cash on Delivery available`,
    });
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const stockPercent = Math.min(100, Math.max(6, (stock / 25) * 100));

  return (
    <section className="bg-cream pb-16 pt-6 md:pb-24 md:pt-9">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-12 xl:gap-16">
          {/* ───────── Gallery ───────── */}
          <div>
            <div className="flex gap-4">
              {/* Thumbnails */}
              <div className="hidden w-[84px] shrink-0 flex-col gap-3 sm:flex">
                {images.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setActive(i)}
                    className={cn(
                      "relative aspect-[3/4] overflow-hidden border-2 bg-sand transition-all",
                      active === i ? "border-gold" : "border-transparent opacity-70 hover:opacity-100",
                    )}
                    aria-label={`View image ${i + 1}`}
                  >
                    <Image src={src} alt={`${product.name} view ${i + 1}`} fill sizes="84px" className="object-cover" />
                  </button>
                ))}
              </div>

              {/* Main image */}
              <div className="relative min-w-0 flex-1">
                <div className="relative aspect-[3/4] overflow-hidden bg-sand">
                  <Image
                    key={active}
                    src={images[active] ?? images[0]}
                    alt={product.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 52vw"
                    className="animate-fade-up object-cover"
                  />
                  {product.badge && (
                    <span className="absolute left-4 top-4 bg-ivory/95 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-wine shadow-sm">
                      {product.badge}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    className={cn(
                      "absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border transition-all",
                      wished ? "border-wine bg-wine text-gold-pale" : "border-white/70 bg-ivory/90 text-wine hover:bg-wine hover:text-gold-pale",
                    )}
                    aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <Heart size={16} fill={wished ? "currentColor" : "none"} strokeWidth={1.6} />
                  </button>
                  <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-[#1d060c]/65 px-3 py-1.5 text-[9.5px] font-medium uppercase tracking-[0.18em] text-gold-pale backdrop-blur-sm">
                    <BadgeCheck size={12} className="text-gold-light" /> Silk Mark assured
                  </div>
                </div>

                {/* Mobile thumbnails */}
                <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto sm:hidden">
                  {images.map((src, i) => (
                    <button
                      key={src + i}
                      type="button"
                      onClick={() => setActive(i)}
                      className={cn(
                        "relative h-[92px] w-[70px] shrink-0 overflow-hidden border-2 bg-sand",
                        active === i ? "border-gold" : "border-transparent opacity-70",
                      )}
                      aria-label={`View image ${i + 1}`}
                    >
                      <Image src={src} alt="" fill sizes="70px" className="object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Assurance strip */}
            <div className="mt-6 hidden grid-cols-3 gap-3 border border-[#e9dfd0] bg-ivory/70 p-4 sm:grid">
              {[
                { icon: BadgeCheck, title: "Authentic weave", text: "Silk Mark certified" },
                { icon: Truck, title: "Insured shipping", text: "Free above ₹2,999" },
                { icon: RefreshCcw, title: "Easy returns", text: "7-day hassle-free" },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex items-center gap-2.5">
                  <Icon size={19} className="shrink-0 text-gold" strokeWidth={1.5} />
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-wine">{title}</p>
                    <p className="text-[11px] text-muted">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ───────── Info ───────── */}
          <div>
            <div className="flex items-center justify-between gap-4">
              <p className="eyebrow eyebrow-dark">
                {product.fabric} · {product.weave}
              </p>
              <button
                type="button"
                onClick={share}
                className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-wine"
              >
                {copied ? <Check size={13} className="text-forest" /> : <Share2 size={13} />}
                {copied ? "Link copied" : "Share"}
              </button>
            </div>

            <h1 className="mt-2 font-display text-[38px] leading-[1.04] text-[#2a0a14] sm:text-[44px] xl:text-[50px]">
              {product.name}
            </h1>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex items-center gap-1.5">
                <span className="flex gap-0.5 text-gold">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={13} fill={n <= Math.round(product.rating) ? "currentColor" : "none"} strokeWidth={1.4} />
                  ))}
                </span>
                <span className="text-[12.5px] font-medium text-ink">{product.rating.toFixed(1)}</span>
                <span className="text-[12px] text-muted">({product.review_count} reviews)</span>
              </div>
              <span className="h-3.5 w-px bg-[#d9ccba]" />
              <span className="text-[11px] uppercase tracking-[0.16em] text-muted">SKU: {product.sku}</span>
            </div>

            <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-1">
              <span className="font-display text-[36px] font-medium leading-none text-wine">{formatINR(product.price)}</span>
              {off > 0 && (
                <>
                  <span className="pb-0.5 text-[15px] text-muted line-through">{formatINR(product.mrp)}</span>
                  <span className="mb-0.5 bg-[#e7f1eb] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-forest">
                    {off}% off
                  </span>
                </>
              )}
            </div>
            <p className="mt-1.5 text-[11.5px] text-muted">Inclusive of all taxes · Free blouse piece included</p>

            <p className="mt-5 text-[15px] leading-[1.85] text-[#584744]">{product.short_description}</p>

            {/* At a glance */}
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-y border-[#e7dccb] py-5 sm:grid-cols-3">
              <div>
                <p className="text-[9.5px] uppercase tracking-[0.18em] text-muted">Colour</p>
                <p className="mt-1.5 flex items-center gap-2 text-[13px] font-medium text-ink">
                  <span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ background: product.color_hex }} />
                  {product.color}
                </p>
              </div>
              <div>
                <p className="text-[9.5px] uppercase tracking-[0.18em] text-muted">Fabric</p>
                <p className="mt-1.5 text-[13px] font-medium text-ink">{product.fabric}</p>
              </div>
              <div>
                <p className="text-[9.5px] uppercase tracking-[0.18em] text-muted">Weave</p>
                <p className="mt-1.5 text-[13px] font-medium text-ink">{product.weave}</p>
              </div>
            </div>

            {/* Occasion tags */}
            {product.occasion.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[10px] uppercase tracking-[0.16em] text-muted">Perfect for</span>
                {product.occasion.map((o) => (
                  <span key={o} className="border border-[#e0d4c2] bg-ivory px-2.5 py-1 text-[10.5px] uppercase tracking-[0.1em] text-[#6e542c]">
                    {o}
                  </span>
                ))}
              </div>
            )}

            {/* Live inventory */}
            <div
              className={cn(
                "mt-6 border p-4",
                soldOut ? "border-[#e2c9c9] bg-[#fbf1f1]" : stock <= 5 ? "border-[#ead3ad] bg-[#fdf7ea]" : "border-[#d8e5dc] bg-[#f4f9f5]",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={cn("live-dot", (stock <= 5 || soldOut) && "live-dot-amber")} />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5e4f4c]">
                    Live inventory · updated in real time
                  </span>
                </div>
                <span className="text-[11px] font-medium text-ink">
                  {soldOut ? "Sold out" : stock <= 5 ? `Only ${stock} left` : `In stock · ${stock} available`}
                </span>
              </div>
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-black/8">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-700",
                    soldOut ? "bg-[#b95555]" : stock <= 5 ? "bg-[#c98a2b]" : "bg-forest",
                  )}
                  style={{ width: soldOut ? "0%" : `${stockPercent}%` }}
                />
              </div>
              <p className="mt-2.5 text-[12px] leading-relaxed text-[#6a5a56]">
                {soldOut
                  ? "This weave is currently sold out. New pieces are on the loom — talk to our expert for the next batch."
                  : stock <= 5
                    ? "Woven in small batches. Stock updates live across the store — reserve yours before it's gone."
                    : "Ready to ship in 2–3 working days after hand-finishing and quality check."}
              </p>
            </div>

            {/* Qty + CTA */}
            <div className="mt-5 flex items-stretch gap-3">
              <div className="flex items-center border border-[#d9ccba] bg-ivory">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={soldOut || qty <= 1}
                  className="flex h-full w-11 items-center justify-center text-ink transition-colors hover:bg-wine hover:text-gold-pale disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="w-9 text-center text-[15px] font-medium">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(stock, q + 1))}
                  disabled={soldOut || qty >= stock}
                  className="flex h-full w-11 items-center justify-center text-ink transition-colors hover:bg-wine hover:text-gold-pale disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
              <button
                type="button"
                disabled={soldOut}
                onClick={() => handleAdd(false)}
                className={cn("btn flex-1", soldOut ? "cursor-not-allowed border-[#cdbfae] bg-[#e8dfd2] text-muted" : "btn-wine")}
              >
                <ShoppingBag size={15} /> {soldOut ? "Sold Out" : "Add to Bag"}
              </button>
            </div>
            <button
              type="button"
              disabled={soldOut}
              onClick={() => handleAdd(true)}
              className={cn("btn mt-3 w-full", soldOut ? "cursor-not-allowed border-[#cdbfae] bg-[#e8dfd2] text-muted" : "btn-gold")}
            >
              <Zap size={15} /> {soldOut ? "Currently Unavailable" : "Buy It Now"}
            </button>
            {flash && (
              <p className="mt-3 flex items-center justify-center gap-2 text-[12px] font-medium text-forest">
                <Check size={14} /> {flash}
              </p>
            )}

            {/* Offers */}
            <div className="mt-5 flex flex-wrap gap-2">
              {["FESTIVE10 · 10% off up to ₹1,500", "FIRSTDRAPE · ₹500 off"].map((o) => (
                <span key={o} className="inline-flex items-center gap-1.5 border border-dashed border-gold/60 bg-[#fbf5ea] px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#7c5b22]">
                  <Sparkles size={11} /> {o}
                </span>
              ))}
            </div>

            {/* Pincode */}
            <div className="mt-6 border-t border-[#e7dccb] pt-5">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-wine">
                <Truck size={15} className="text-gold" /> Check delivery & COD availability
              </p>
              <div className="mt-3 flex max-w-[360px]">
                <input
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  onKeyDown={(e) => e.key === "Enter" && checkPin()}
                  placeholder="Enter 6-digit PIN code"
                  inputMode="numeric"
                  className="h-11 flex-1 border border-[#d9ccba] bg-ivory px-3.5 text-[13.5px] outline-none focus:border-gold"
                />
                <button type="button" onClick={checkPin} className="h-11 bg-wine px-5 text-[10.5px] font-medium uppercase tracking-[0.18em] text-gold-pale transition-colors hover:bg-wine-deep">
                  Check
                </button>
              </div>
              {pinResult && (
                <p className={cn("mt-2 text-[12px] leading-relaxed", pinResult.ok ? "text-forest" : "text-[#a33]")}>{pinResult.text}</p>
              )}
            </div>

            {/* Accordions */}
            <div className="mt-7 border-t border-[#e7dccb]">
              {ACCORDIONS.map((key) => {
                const isOpen = open === key;
                return (
                  <div key={key} className="border-b border-[#e7dccb]">
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : key)}
                      className="flex w-full items-center justify-between py-4 text-left"
                      aria-expanded={isOpen}
                    >
                      <span className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-wine">{key}</span>
                      <ChevronDown size={16} className={cn("text-gold transition-transform duration-300", isOpen && "rotate-180")} />
                    </button>
                    <div className={cn("grid transition-all duration-400", isOpen ? "grid-rows-[1fr] pb-5 opacity-100" : "grid-rows-[0fr] opacity-0")}>
                      <div className="overflow-hidden">
                        {key === "Description" && (
                          <div className="space-y-3 text-[13.5px] leading-[1.85] text-[#5c4a46]">
                            <p>{product.description}</p>
                            <ul className="space-y-1.5">
                              <li className="flex gap-2"><Check size={14} className="mt-1 shrink-0 text-gold" /> Saree length: {product.saree_length}</li>
                              <li className="flex gap-2"><Check size={14} className="mt-1 shrink-0 text-gold" /> Colour: {product.color} · SKU: {product.sku}</li>
                              <li className="flex gap-2"><Check size={14} className="mt-1 shrink-0 text-gold" /> Handwoven, slight weave variations are a mark of authenticity</li>
                            </ul>
                          </div>
                        )}
                        {key === "The weave story" && (
                          <div>
                            <p className="font-display text-[20px] italic leading-[1.55] text-wine">“{product.story}”</p>
                            <p className="mt-3 text-[12px] text-muted">
                              Every purchase pays the weaving family fairly and supports the craft for the next generation.
                            </p>
                          </div>
                        )}
                        {key === "Fabric & care" && (
                          <div className="text-[13.5px] leading-[1.85] text-[#5c4a46]">
                            <p><strong className="font-medium text-wine">Fabric:</strong> {product.fabric} · <strong className="font-medium text-wine">Weave:</strong> {product.weave}</p>
                            <ul className="mt-2.5 space-y-1.5">
                              {product.care.map((c) => (
                                <li key={c} className="flex gap-2"><Check size={14} className="mt-1 shrink-0 text-gold" /> {c}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {key === "Blouse & drape" && (
                          <div className="space-y-2.5 text-[13.5px] leading-[1.85] text-[#5c4a46]">
                            <p className="flex gap-2"><Ruler size={15} className="mt-1 shrink-0 text-gold" /> {product.blouse_details}</p>
                            <p className="flex gap-2"><Sparkles size={15} className="mt-1 shrink-0 text-gold" /> Need help with the drape or blouse? Our stylists offer complimentary guidance — <a href="/expert" className="text-wine underline decoration-gold underline-offset-4">talk to an expert</a>.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center gap-2.5 text-[11.5px] text-muted">
              <ShieldCheck size={15} className="text-gold" />
              100% secure payments · Insured transit · Easy 7-day returns
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
