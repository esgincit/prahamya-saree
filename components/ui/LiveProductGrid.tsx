"use client";

import { cn } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useLiveStocks } from "../store/useLiveStocks";
import { ProductCard } from "./ProductCard";

export function LiveProductGrid({
  products,
  className,
}: {
  products: Product[];
  className?: string;
}) {
  const stocks = useLiveStocks(products.map((p) => ({ id: p.id, stock: p.stock })));
  return (
    <div className={cn("grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7", className)}>
      {products.map((p, idx) => (
        <ProductCard key={p.id} product={p} stockOverride={stocks[p.id]} priority={idx < 4} />
      ))}
    </div>
  );
}
