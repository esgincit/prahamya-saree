"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import type { Product } from "@/lib/types";
import { useStore } from "../store/StoreProvider";
import { useLiveStocks } from "../store/useLiveStocks";
import { ProductCard } from "../ui/ProductCard";

export function WishlistClient({ products }: { products: Product[] }) {
  const { wishlist, hydrated } = useStore();
  const stocks = useLiveStocks(products.map((p) => ({ id: p.id, stock: p.stock })));
  const saved = products.filter((p) => wishlist.includes(p.id));

  if (!hydrated) {
    return (
      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n}>
            <div className="skeleton aspect-[3/4] w-full" />
            <div className="skeleton mt-4 h-4 w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  if (saved.length === 0) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full border border-gold/40 bg-[#f6efe4] text-gold">
          <Heart size={30} strokeWidth={1.3} />
        </span>
        <h2 className="mt-6 font-display text-[34px] text-wine">Your wishlist is a blank canvas</h2>
        <p className="mt-2 max-w-[400px] text-[14px] leading-relaxed text-muted">
          Tap the heart on any saree you love and it will wait for you here — across visits.
        </p>
        <Link href="/shop" className="btn btn-wine mt-7">
          Discover Sarees <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="text-[13px] text-muted">
        <span className="font-medium text-ink">{saved.length}</span> {saved.length === 1 ? "heirloom" : "heirlooms"} saved on this device
      </p>
      <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">
        {saved.map((p) => (
          <ProductCard key={p.id} product={p} stockOverride={stocks[p.id]} />
        ))}
      </div>
    </>
  );
}
