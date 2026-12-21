"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { cn, formatINR } from "@/lib/format";
import { useStore } from "../store/StoreProvider";

export function CartDrawer() {
  const {
    items,
    count,
    subtotal,
    mrpTotal,
    isCartOpen,
    closeCart,
    updateQty,
    removeItem,
    shippingThreshold,
    shippingFee,
    hydrated,
  } = useStore();

  useEffect(() => {
    if (!isCartOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isCartOpen]);

  const remaining = Math.max(0, shippingThreshold - subtotal);
  const progress = Math.min(100, shippingThreshold > 0 ? (subtotal / shippingThreshold) * 100 : 100);
  const savings = Math.max(0, mrpTotal - subtotal);

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-[100] bg-[#160408]/55 backdrop-blur-[2px] transition-opacity duration-400",
          isCartOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={closeCart}
        aria-hidden={!isCartOpen}
      />
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-[110] flex w-full max-w-[460px] flex-col bg-cream shadow-[0_0_60px_rgba(20,4,8,0.35)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isCartOpen ? "translate-x-0" : "translate-x-full",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        aria-hidden={!isCartOpen}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e7dccb] px-6 py-5">
          <div className="flex items-center gap-3">
            <ShoppingBag size={18} className="text-wine" strokeWidth={1.6} />
            <h2 className="font-display text-[26px] leading-none text-wine">
              Your Bag <span className="font-sans text-[13px] tracking-wider text-muted">({count})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e0d4c2] text-ink transition-colors hover:border-wine hover:bg-wine hover:text-gold-pale"
            aria-label="Close bag"
          >
            <X size={16} />
          </button>
        </div>

        {/* Free shipping bar */}
        {items.length > 0 && (
          <div className="border-b border-[#eee4d6] bg-[#f6efe4] px-6 py-3.5">
            <div className="flex items-center gap-2 text-[11.5px] text-ink">
              <Truck size={14} className="shrink-0 text-gold" />
              {remaining > 0 ? (
                <span>
                  You&apos;re <strong className="font-medium text-wine">{formatINR(remaining)}</strong> away from complimentary shipping
                </span>
              ) : (
                <span className="font-medium text-forest">Complimentary shipping unlocked ✦</span>
              )}
            </div>
            <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-[#e3d6c3]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#a98336] to-[#d8b56a] transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6">
          {!hydrated ? (
            <div className="space-y-4 py-6">
              <div className="skeleton h-28 w-full" />
              <div className="skeleton h-28 w-full" />
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-gold/40 bg-[#f6efe4] text-gold">
                <ShoppingBag size={28} strokeWidth={1.3} />
              </div>
              <h3 className="mt-6 font-display text-[28px] text-wine">Your bag is waiting</h3>
              <p className="mt-2 max-w-[260px] text-[13.5px] leading-relaxed text-muted">
                Six yards of heritage are only a few clicks away. Explore our handpicked weaves.
              </p>
              <Link href="/shop" onClick={closeCart} className="btn btn-wine mt-6">
                Explore Sarees <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#eee4d6]">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-4 py-5">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={closeCart}
                    className="relative block h-[118px] w-[88px] shrink-0 overflow-hidden bg-sand"
                  >
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill sizes="88px" className="object-cover" />
                    ) : null}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[9.5px] uppercase tracking-[0.18em] text-[#9a7b43]">{item.sku}</p>
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeCart}
                          className="mt-0.5 block font-display text-[19px] leading-tight text-ink hover:text-wine"
                        >
                          {item.name}
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="mt-1 shrink-0 text-muted transition-colors hover:text-wine"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={15} strokeWidth={1.5} />
                      </button>
                    </div>
                    <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                      <div className="flex items-center border border-[#ded2c1] bg-ivory">
                        <button
                          type="button"
                          onClick={() => updateQty(item.productId, item.quantity - 1)}
                          className="flex h-8 w-8 items-center justify-center text-ink transition-colors hover:bg-wine hover:text-gold-pale"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-8 text-center text-[13px] font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="flex h-8 w-8 items-center justify-center text-ink transition-colors hover:bg-wine hover:text-gold-pale disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink"
                          aria-label="Increase quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-[14px] font-medium text-ink">{formatINR(item.price * item.quantity)}</p>
                        {item.mrp > item.price && (
                          <p className="text-[11.5px] text-muted line-through">{formatINR(item.mrp * item.quantity)}</p>
                        )}
                      </div>
                    </div>
                    {item.stock <= 5 && (
                      <p className="mt-2 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#a3651c]">
                        <span className="live-dot live-dot-amber scale-75" /> Only {item.stock} left in stock
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#e7dccb] bg-ivory px-6 pb-6 pt-5">
            <div className="space-y-1.5 text-[13.5px]">
              <div className="flex items-center justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="font-medium text-ink">{formatINR(subtotal)}</span>
              </div>
              {savings > 0 && (
                <div className="flex items-center justify-between text-forest">
                  <span>You save</span>
                  <span className="font-medium">− {formatINR(savings)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-muted">Shipping</span>
                <span className={cn("font-medium", subtotal >= shippingThreshold ? "text-forest" : "text-ink")}>
                  {subtotal >= shippingThreshold ? "Complimentary" : formatINR(shippingFee)}
                </span>
              </div>
            </div>
            <div className="gold-rule my-4" />
            <div className="flex items-baseline justify-between">
              <span className="font-display text-[24px] text-wine">Estimated Total</span>
              <span className="font-display text-[28px] font-medium text-wine">
                {formatINR(subtotal + (subtotal >= shippingThreshold ? 0 : shippingFee))}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-muted">Inclusive of all taxes. Coupons can be applied at checkout.</p>
            <Link href="/checkout" onClick={closeCart} className="btn btn-wine mt-4 w-full">
              Proceed to Checkout <ArrowRight size={14} />
            </Link>
            <button
              type="button"
              onClick={closeCart}
              className="mt-2.5 w-full py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-wine underline-offset-4 hover:underline"
            >
              Continue Shopping
            </button>
            <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-muted">
              <ShieldCheck size={13} className="text-gold" /> Secure checkout · Easy 7-day returns
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
