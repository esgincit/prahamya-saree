"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { discountPercent, formatINR, cn } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useStore } from "../store/StoreProvider";

export function ProductCard({
  product,
  stockOverride,
  priority = false,
}: {
  product: Product;
  stockOverride?: number;
  priority?: boolean;
}) {
  const { addItem, toggleWishlist, isWishlisted } = useStore();
  const stock = stockOverride ?? product.stock;
  const wished = isWishlisted(product.id);
  const off = discountPercent(product.mrp, product.price);
  const soldOut = stock <= 0;
  const secondary = product.images[1];

  return (
    <article className="product-card group relative">
      <div className="relative">
        <Link href={`/product/${product.slug}`} className="block relative" aria-label={product.name}>
          <div className="product-media">
            <Image
              src={product.images[0] || "/images/logo.webp"}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="primary object-cover"
              priority={priority}
            />
            {secondary && (
              <Image
                src={secondary}
                alt={`${product.name} — detail`}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="secondary absolute inset-0 object-cover"
              />
            )}
            {soldOut && <div className="absolute inset-0 bg-[#1c0b0f]/35" />}

            <div className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
              {product.badge && (
                <span
                  className={cn(
                    "inline-flex items-center px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.16em]",
                    /only|limited/i.test(product.badge)
                      ? "bg-wine text-gold-pale"
                      : "bg-ivory/95 text-wine shadow-sm",
                  )}
                >
                  {product.badge}
                </span>
              )}
              {soldOut && (
                <span className="bg-[#2a1d1d] px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.16em] text-white">
                  Sold Out
                </span>
              )}
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300",
            wished
              ? "border-wine bg-wine text-gold-pale"
              : "border-white/60 bg-ivory/90 text-wine hover:border-wine hover:bg-wine hover:text-gold-pale",
          )}
        >
          <Heart size={15} strokeWidth={1.7} fill={wished ? "currentColor" : "none"} />
        </button>

        <div className="absolute inset-x-3 bottom-3 z-10 translate-y-0 opacity-100 transition-all duration-300 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
          <button
            type="button"
            disabled={soldOut}
            onClick={() => addItem(product, 1, true)}
            className={cn(
              "flex w-full items-center justify-center gap-2 px-4 py-3 text-[10.5px] font-medium uppercase tracking-[0.2em] transition-colors",
              soldOut
                ? "cursor-not-allowed bg-[#2a1d1d]/85 text-white/70"
                : "bg-ivory/95 text-wine backdrop-blur hover:bg-wine hover:text-gold-pale",
            )}
          >
            <ShoppingBag size={13} strokeWidth={1.7} />
            {soldOut ? "Sold Out" : "Add to Bag"}
          </button>
        </div>
      </div>

      <div className="pt-3.5 text-center">
        <p className="text-[9.5px] font-medium uppercase tracking-[0.22em] text-[#9a7b43]">
          {product.fabric}
          {product.weave ? ` · ${product.weave}` : ""}
        </p>
        <Link href={`/product/${product.slug}`} className="mt-1 block">
          <h3 className="font-display text-[19px] font-medium leading-tight text-ink transition-colors group-hover:text-wine sm:text-[21px]">
            {product.name}
          </h3>
        </Link>
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[13px]">
          <span className="font-medium text-ink">{formatINR(product.price)}</span>
          {off > 0 && (
            <>
              <span className="text-[12px] text-muted line-through">{formatINR(product.mrp)}</span>
              <span className="text-[11.5px] font-medium text-forest">{off}% off</span>
            </>
          )}
        </div>
        {!soldOut && stock <= 5 && (
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#a3651c]">
            <span className="live-dot live-dot-amber scale-75" />
            Only {stock} left
          </p>
        )}
      </div>
    </article>
  );
}
