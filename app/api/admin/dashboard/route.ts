import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/api";
import { getAdminOrders } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";
import { ORDER_STATUS_META, ORDER_STATUS_FLOW } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  try {
    const admin = createAdminClient();
    const [orders, productsRes, inquiriesRes] = await Promise.all([
      getAdminOrders(500),
      admin.from("products").select("id, name, slug, category_slug, stock, price, is_active, images"),
      admin.from("inquiries").select("*").order("created_at", { ascending: false }).limit(50),
    ]);
    type Prod = { id: string; name: string; slug: string; category_slug: string; stock: number; price: number; is_active: boolean; images: string[] };
    type Inq = { id: string; name: string; status: string; occasion: string; created_at: string };
    const products = (productsRes.data ?? []) as Prod[];
    const inquiries = (inquiriesRes.data ?? []) as Inq[];

    const valid = orders.filter((o) => o.status !== "cancelled");
    const revenue = valid.reduce((s, o) => s + Number(o.total), 0);
    const pendingOrders = valid.filter((o) => !["delivered"].includes(o.status)).length;
    const delivered = valid.filter((o) => o.status === "delivered");
    const lowStock = products
      .filter((p) => p.is_active && Number(p.stock) <= 5)
      .sort((a, b) => Number(a.stock) - Number(b.stock));
    const totalStock = products.reduce((s, p) => s + Number(p.stock), 0);
    const customers = new Set(orders.map((o) => o.customer_email.toLowerCase())).size;

    // Last 7 days (including today)
    const days: { key: string; label: string; revenue: number; orders: number }[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({
        key,
        label: d.toLocaleDateString("en-IN", { weekday: "short" }),
        revenue: 0,
        orders: 0,
      });
    }
    for (const o of valid) {
      const key = new Date(o.created_at).toISOString().slice(0, 10);
      const day = days.find((d) => d.key === key);
      if (day) {
        day.revenue += Number(o.total);
        day.orders += 1;
      }
    }

    // Category sales & top products
    const productById = new Map<string, Prod>(products.map((p) => [p.id, p]));
    const catSales: Record<string, number> = {};
    const productSales: Record<string, { name: string; units: number; revenue: number }> = {};
    for (const o of valid) {
      for (const item of o.items ?? []) {
        const p = item.product_id ? productById.get(item.product_id) : null;
        const cat = p?.category_slug ?? "other";
        catSales[cat] = (catSales[cat] ?? 0) + Number(item.line_total);
        const key = item.product_id ?? item.name;
        if (!productSales[key]) productSales[key] = { name: item.name, units: 0, revenue: 0 };
        productSales[key].units += Number(item.quantity);
        productSales[key].revenue += Number(item.line_total);
      }
    }
    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const statusCounts: Record<string, number> = {};
    for (const s of [...ORDER_STATUS_FLOW, "cancelled"]) statusCounts[s] = 0;
    for (const o of orders) statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1;

    return NextResponse.json({
      stats: {
        revenue,
        ordersCount: orders.length,
        pendingOrders,
        deliveredCount: delivered.length,
        productsCount: products.length,
        activeProducts: products.filter((p) => p.is_active).length,
        lowStockCount: lowStock.length,
        outOfStockCount: products.filter((p) => Number(p.stock) === 0).length,
        totalStock,
        customers,
        newInquiries: inquiries.filter((i) => i.status === "new").length,
        avgOrderValue: valid.length ? revenue / valid.length : 0,
      },
      days,
      topProducts,
      catSales,
      statusCounts,
      statusLabels: Object.fromEntries(
        Object.entries(ORDER_STATUS_META).map(([k, v]) => [k, { label: v.label, color: v.color }]),
      ),
      lowStock: lowStock.slice(0, 8),
      recentOrders: orders.slice(0, 6),
      inquiries: inquiries.slice(0, 5),
    });
  } catch (err) {
    console.error("[GET /api/admin/dashboard]", (err as Error).message);
    return NextResponse.json({ error: "Unable to load dashboard." }, { status: 500 });
  }
}
