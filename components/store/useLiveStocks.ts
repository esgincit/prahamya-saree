"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

/**
 * Subscribes to Postgres changes on `products` and returns a live map of
 * product id → stock. Falls back silently when Supabase is unavailable.
 */
export function useLiveStocks(initial: Array<{ id: string; stock: number }>): Record<string, number> {
  const [stockMap, setStockMap] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const p of initial) map[p.id] = p.stock;
    return map;
  });

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const channel = supabase
      .channel(`prahamya-live-stock-${Math.random().toString(36).slice(2, 10)}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "products" },
        (payload: { new: { id?: string; stock?: number } }) => {
          const row = payload.new;
          if (!row?.id) return;
          setStockMap((prev) => ({ ...prev, [row.id!]: Number(row.stock ?? 0) }));
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return stockMap;
}
