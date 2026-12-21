"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, X, Search, ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { useLiveStocks } from "../store/useLiveStocks";
import { ProductCard } from "../ui/ProductCard";

const PRICE_RANGES = [
  { key: "under-3000", label: "Under ₹3,000", min: 0, max: 3000 },
  { key: "3000-8000", label: "₹3,000 – ₹8,000", min: 3000, max: 8000 },
  { key: "8000-15000", label: "₹8,000 – ₹15,000", min: 8000, max: 15000 },
  { key: "above-15000", label: "Above ₹15,000", min: 15000, max: Infinity },
];

const SORTS = [
  { key: "newest", label: "Newest first" },
  { key: "price-asc", label: "Price: Low to High" },
  { key: "price-desc", label: "Price: High to Low" },
  { key: "rating", label: "Top rated" },
];

interface Props {
  products: Product[];
  categories: Category[];
  initialQuery?: string;
  initialSort?: string;
  lockedCategory?: string;
}

export function ShopClient({ products, categories, initialQuery = "", initialSort = "newest", lockedCategory }: Props) {
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState(SORTS.some((s) => s.key === initialSort) ? initialSort : "newest");
  const [catFilter, setCatFilter] = useState<string>(lockedCategory ?? "");
  const [priceFilter, setPriceFilter] = useState<string>("");
  const [fabricFilter, setFabricFilter] = useState<string>("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const stocks = useLiveStocks(products.map((p) => ({ id: p.id, stock: p.stock })));

  // Sync when the header search sends a new ?q= / ?sort=
  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);
  useEffect(() => {
    if (SORTS.some((s) => s.key === initialSort)) setSort(initialSort);
  }, [initialSort]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const fabrics = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.fabric && set.add(p.fabric));
    return Array.from(set).sort();
  }, [products]);

  const activeCategory = lockedCategory ?? catFilter;

  const catCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) map[p.category_slug] = (map[p.category_slug] ?? 0) + 1;
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const range = PRICE_RANGES.find((r) => r.key === priceFilter);
    let list = products.filter((p) => {
      if (activeCategory && p.category_slug !== activeCategory) return false;
      if (fabricFilter && p.fabric !== fabricFilter) return false;
      if (range && !(p.price >= range.min && p.price < range.max)) return false;
      if (inStockOnly && (stocks[p.id] ?? p.stock) <= 0) return false;
      if (q) {
        const haystack = [
          p.name,
          p.fabric,
          p.weave,
          p.color,
          p.short_description,
          p.occasion.join(" "),
          categories.find((c) => c.slug === p.category_slug)?.name ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false;
      }
      return true;
    });
    list = [...list].sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "rating":
          return b.rating - a.rating || b.review_count - a.review_count;
        default:
          return new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime();
      }
    });
    return list;
  }, [products, activeCategory, fabricFilter, priceFilter, inStockOnly, query, sort, stocks, categories]);

  const activeCount =
    (query ? 1 : 0) + (priceFilter ? 1 : 0) + (fabricFilter ? 1 : 0) + (inStockOnly ? 1 : 0) + (!lockedCategory && catFilter ? 1 : 0);

  const clearAll = () => {
    setQuery("");
    setPriceFilter("");
    setFabricFilter("");
    setInStockOnly(false);
    if (!lockedCategory) setCatFilter("");
  };

  const filterPanel = (
    <div className="space-y-8">
      {/* Search */}
      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-wine">Search</p>
        <div className="flex items-center border border-[#ded2c1] bg-ivory px-3">
          <Search size={14} className="shrink-0 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Saree, weave, colour…"
            className="h-11 w-full bg-transparent px-2.5 text-[13.5px] outline-none placeholder:text-[#a99a92]"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-muted hover:text-wine">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Category */}
      {!lockedCategory && (
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-wine">Occasion</p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setCatFilter("")}
              className={cn(
                "flex w-full items-center justify-between py-1.5 text-left text-[13.5px] transition-colors",
                catFilter === "" ? "font-medium text-wine" : "text-[#5e4c48] hover:text-wine",
              )}
            >
              <span className="flex items-center gap-2.5">
                <span className={cn("flex h-3.5 w-3.5 items-center justify-center rounded-full border", catFilter === "" ? "border-wine bg-wine" : "border-[#cdbfab]")}>
                  {catFilter === "" && <span className="h-1.5 w-1.5 rounded-full bg-gold-pale" />}
                </span>
                All Sarees
              </span>
              <span className="text-[11px] text-muted">{products.length}</span>
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCatFilter(c.slug)}
                className={cn(
                  "flex w-full items-center justify-between py-1.5 text-left text-[13.5px] transition-colors",
                  catFilter === c.slug ? "font-medium text-wine" : "text-[#5e4c48] hover:text-wine",
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span className={cn("flex h-3.5 w-3.5 items-center justify-center rounded-full border", catFilter === c.slug ? "border-wine bg-wine" : "border-[#cdbfab]")}>
                    {catFilter === c.slug && <span className="h-1.5 w-1.5 rounded-full bg-gold-pale" />}
                  </span>
                  {c.name}
                </span>
                <span className="text-[11px] text-muted">{catCounts[c.slug] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price */}
      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-wine">Price</p>
        <div className="space-y-1">
          {PRICE_RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setPriceFilter(priceFilter === r.key ? "" : r.key)}
              className={cn(
                "flex w-full items-center gap-2.5 py-1.5 text-left text-[13.5px] transition-colors",
                priceFilter === r.key ? "font-medium text-wine" : "text-[#5e4c48] hover:text-wine",
              )}
            >
              <span className={cn("flex h-3.5 w-3.5 items-center justify-center rounded-full border", priceFilter === r.key ? "border-wine bg-wine" : "border-[#cdbfab]")}>
                {priceFilter === r.key && <span className="h-1.5 w-1.5 rounded-full bg-gold-pale" />}
              </span>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Fabric */}
      {fabrics.length > 1 && (
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-wine">Fabric</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFabricFilter("")}
              className={cn(
                "border px-3 py-1.5 text-[11.5px] transition-colors",
                fabricFilter === "" ? "border-wine bg-wine text-gold-pale" : "border-[#d9ccba] bg-ivory text-[#5e4c48] hover:border-wine",
              )}
            >
              All
            </button>
            {fabrics.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFabricFilter(fabricFilter === f ? "" : f)}
                className={cn(
                  "border px-3 py-1.5 text-[11.5px] transition-colors",
                  fabricFilter === f ? "border-wine bg-wine text-gold-pale" : "border-[#d9ccba] bg-ivory text-[#5e4c48] hover:border-wine",
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stock */}
      <label className="flex cursor-pointer items-center gap-2.5 text-[13.5px] text-[#5e4c48]">
        <span
          className={cn(
            "flex h-4 w-4 items-center justify-center border transition-colors",
            inStockOnly ? "border-wine bg-wine text-gold-pale" : "border-[#cdbfab] bg-ivory",
          )}
        >
          {inStockOnly && <Check size={11} strokeWidth={2.5} />}
        </span>
        <input type="checkbox" className="sr-only" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
        Show in-stock sarees only
      </label>

      {activeCount > 0 && (
        <button type="button" onClick={clearAll} className="btn-link text-[10.5px]">
          Clear all filters <X size={12} />
        </button>
      )}
    </div>
  );

  return (
    <section className="bg-cream py-10 md:py-14">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-[248px_1fr] lg:gap-12">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-[145px] border border-[#e9dfd0] bg-ivory/70 p-6">{filterPanel}</div>
          </aside>

          <div>
            {/* Top bar */}
            <div className="flex flex-col gap-4 border-b border-[#e7dccb] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[13px] text-muted">
                  Showing <span className="font-medium text-ink">{filtered.length}</span>{" "}
                  {filtered.length === 1 ? "saree" : "sarees"}
                  {query && (
                    <>
                      {" "}for <span className="font-medium text-wine">“{query}”</span>
                    </>
                  )}
                </p>
                {activeCount > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {query && (
                      <FilterChip label={`“${query}”`} onRemove={() => setQuery("")} />
                    )}
                    {!lockedCategory && catFilter && (
                      <FilterChip
                        label={categories.find((c) => c.slug === catFilter)?.name ?? catFilter}
                        onRemove={() => setCatFilter("")}
                      />
                    )}
                    {priceFilter && (
                      <FilterChip
                        label={PRICE_RANGES.find((r) => r.key === priceFilter)?.label ?? ""}
                        onRemove={() => setPriceFilter("")}
                      />
                    )}
                    {fabricFilter && <FilterChip label={fabricFilter} onRemove={() => setFabricFilter("")} />}
                    {inStockOnly && <FilterChip label="In stock only" onRemove={() => setInStockOnly(false)} />}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="flex h-11 items-center gap-2 border border-[#d9ccba] bg-ivory px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-wine lg:hidden"
                >
                  <SlidersHorizontal size={14} /> Filters {activeCount > 0 && <span className="flex h-4 w-4 items-center justify-center rounded-full bg-wine text-[9px] text-gold-pale">{activeCount}</span>}
                </button>
                <div className="relative">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    aria-label="Sort sarees"
                    className="h-11 appearance-none border border-[#d9ccba] bg-ivory pl-4 pr-9 text-[11px] font-medium uppercase tracking-[0.13em] text-wine outline-none focus:border-gold"
                  >
                    {SORTS.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
                </div>
              </div>
            </div>

            {/* Grid */}
            {filtered.length > 0 ? (
              <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 xl:grid-cols-3 xl:gap-x-7">
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} stockOverride={stocks[p.id]} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <span className="font-display text-[64px] leading-none text-gold/50">✦</span>
                <h3 className="mt-4 font-display text-[30px] text-wine">No sarees match these filters</h3>
                <p className="mt-2 max-w-[360px] text-[13.5px] leading-relaxed text-muted">
                  Try removing a filter or searching for a different weave, colour or occasion.
                </p>
                <button type="button" onClick={clearAll} className="btn btn-wine mt-6">
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      <div
        className={cn(
          "fixed inset-0 z-[100] bg-[#160408]/55 backdrop-blur-sm transition-opacity lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setMobileOpen(false)}
        aria-hidden={!mobileOpen}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-[110] flex w-[88%] max-w-[380px] flex-col bg-cream shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
        aria-hidden={!mobileOpen}
      >
        <div className="flex items-center justify-between border-b border-[#e7dccb] px-6 py-5">
          <h3 className="font-display text-[26px] text-wine">Refine Selection</h3>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e0d4c2] text-ink"
            aria-label="Close filters"
          >
            <X size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">{filterPanel}</div>
        <div className="border-t border-[#e7dccb] bg-ivory px-6 py-4">
          <button type="button" onClick={() => setMobileOpen(false)} className="btn btn-wine w-full">
            Show {filtered.length} {filtered.length === 1 ? "saree" : "sarees"}
          </button>
        </div>
      </aside>
    </section>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 border border-gold/40 bg-[#f6efe4] px-2.5 py-1 text-[11px] text-wine">
      {label}
      <button type="button" onClick={onRemove} aria-label={`Remove ${label} filter`} className="text-wine/70 hover:text-wine">
        <X size={11} />
      </button>
    </span>
  );
}
