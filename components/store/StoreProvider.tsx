"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { CartItem, Product } from "@/lib/types";

const CART_KEY = "prahamya_cart_v2";
const WISHLIST_KEY = "prahamya_wishlist_v2";

interface StoreContextValue {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  subtotal: number;
  mrpTotal: number;
  addItem: (product: Product, quantity?: number, openDrawer?: boolean) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  shippingThreshold: number;
  shippingFee: number;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
  children,
  shippingThreshold = 2999,
  shippingFee = 149,
}: {
  children: ReactNode;
  shippingThreshold?: number;
  shippingFee?: number;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const firstPersist = useRef(true);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_KEY);
      if (rawCart) {
        const parsed = JSON.parse(rawCart);
        if (Array.isArray(parsed)) {
          setItems(
            parsed
              .filter((i) => i && typeof i.productId === "string" && Number(i.quantity) > 0)
              .map((i) => ({
                productId: String(i.productId),
                slug: String(i.slug),
                name: String(i.name),
                price: Number(i.price),
                mrp: Number(i.mrp || i.price),
                image: String(i.image || ""),
                quantity: Number(i.quantity),
                stock: Number(i.stock ?? 99),
                sku: String(i.sku || ""),
              })),
          );
        }
      }
      const rawWish = localStorage.getItem(WISHLIST_KEY);
      if (rawWish) {
        const parsed = JSON.parse(rawWish);
        if (Array.isArray(parsed)) setWishlist(parsed.filter((x) => typeof x === "string"));
      }
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, []);

  // Persist
  useEffect(() => {
    if (!hydrated) return;
    if (firstPersist.current) {
      firstPersist.current = false;
      return;
    }
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      /* storage full */
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      /* ignore */
    }
  }, [wishlist, hydrated]);

  // Sync cart across tabs
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setItems(parsed);
        } catch {
          /* ignore */
        }
      }
      if (e.key === WISHLIST_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setWishlist(parsed);
        } catch {
          /* ignore */
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Realtime inventory: keep every bag in sync as stock changes anywhere
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const channel = supabase
      .channel(`prahamya-cart-stock-${Math.random().toString(36).slice(2, 9)}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "products" },
        (payload: { new: { id?: string; stock?: number; is_active?: boolean } }) => {
          const row = payload.new;
          if (!row?.id) return;
          setItems((prev) => {
            let changed = false;
            const next = prev
              .map((item) => {
                if (item.productId !== row.id) return item;
                const stock = Number(row.stock ?? 0);
                const allowed = row.is_active === false ? 0 : stock;
                if (item.stock === allowed) return item;
                changed = true;
                return { ...item, stock: allowed, quantity: Math.min(item.quantity, Math.max(allowed, 0)) };
              })
              .filter((item) => item.quantity > 0);
            return changed ? next : prev;
          });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const addItem = useCallback((product: Product, quantity = 1, openDrawer = true) => {
    setItems((prev) => {
      const stock = product.is_active ? Math.max(0, Number(product.stock)) : 0;
      if (stock <= 0) return prev;
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id
            ? { ...i, quantity: Math.min(stock, i.quantity + quantity), stock, price: product.price, mrp: product.mrp, name: product.name, image: product.images[0] ?? i.image }
            : i,
        );
      }
      const item: CartItem = {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        mrp: product.mrp,
        image: product.images[0] ?? "",
        quantity: Math.min(stock, Math.max(1, quantity)),
        stock,
        sku: product.sku,
      };
      return [...prev, item];
    });
    if (openDrawer) setCartOpen(true);
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const updateQty = useCallback((productId: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.productId !== productId) return i;
          const next = Math.min(Math.max(0, quantity), Math.max(1, i.stock));
          return { ...i, quantity: next };
        })
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]));
  }, []);

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items]);
  const mrpTotal = useMemo(() => items.reduce((sum, i) => sum + i.mrp * i.quantity, 0), [items]);
  const count = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const value = useMemo<StoreContextValue>(
    () => ({
      items,
      hydrated,
      count,
      subtotal,
      mrpTotal,
      addItem,
      removeItem,
      updateQty,
      clearCart,
      isCartOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      wishlist,
      toggleWishlist,
      isWishlisted,
      shippingThreshold,
      shippingFee,
    }),
    [items, hydrated, count, subtotal, mrpTotal, addItem, removeItem, updateQty, clearCart, isCartOpen, wishlist, toggleWishlist, isWishlisted, shippingThreshold, shippingFee],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
