"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { useLiveStocks } from "../store/useLiveStocks";
import { ProductCard } from "../ui/ProductCard";

const TABS = [
  { key: "all", label: "All" },
  { key: "daily-wear", label: "Daily Wear" },
  { key: "event", label: "Events" },
  { key: "bride", label: "Bride" },
  { key: "kids", label: "Kids" },
  { key: "gifting", label: "Gifting" },
];

export function ProductTabs({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [tab, setTab] = useState("all");
  const stocks = useLiveStocks(products.map((p) => ({ id: p.id, stock: p.stock })));

  const visible = useMemo(() => {
    let list = products;
    if (tab === "all") {
      list = [...products].sort((a, b) => {
        if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
        return new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime();
      });
    } else {
      list = products.filter((p) => p.category_slug === tab);
    }
    return list.slice(0, 8);
  }, [products, tab]);

  return (
    <section className="bg-cream py-16 md:py-24">
      <div className="shell">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow eyebrow-dark flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-gold" />
              Fresh off the loom
            </p>
            <h2 className="mt-3 font-display text-[38px] leading-[1.05] text-wine md:text-[52px]">
              New arrivals &amp; <em className="font-normal">timeless bestsellers</em>
            </h2>
          </div>
          <Link href="/shop" className="btn-link shrink-0">
            View all sarees <ArrowRight size={14} />
          </Link>
        </div>

        {/* Tabs */}
        <div className="no-scrollbar mt-9 flex items-center gap-2 overflow-x-auto border-b border-[#e7dccb] pb-0 md:gap-3">
          {TABS.map((t) => {
            const cat = categories.find((c) => c.slug === t.key);
            const label = t.key === "all" ? t.label : cat ? cat.name.replace("The ", "") : t.label;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={cn(
                  "relative shrink-0 px-4 pb-3.5 pt-1 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors md:px-5",
                  tab === t.key ? "text-wine" : "text-muted hover:text-wine",
                )}
              >
                {label}
                <span
                  className={cn(
                    "absolute inset-x-3 -bottom-px h-[2px] bg-gold transition-transform duration-300",
                    tab === t.key ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </button>
            );
          })}
        </div>

        <div key={tab} className="mt-9 grid animate-fade-up grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">
          {visible.map((p, idx) => (
            <ProductCard key={p.id} product={p} stockOverride={stocks[p.id]} priority={idx < 4} />
          ))}
        </div>
        {visible.length === 0 && (
          <p className="py-16 text-center font-display text-[24px] text-muted">New weaves are on their way to this edit.</p>
        )}
      </div>
    </section>
  );
}
