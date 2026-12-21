import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) {
      return NextResponse.json({ error: "Please sign in to view your orders." }, { status: 401 });
    }
    const admin = createAdminClient();
    const { data: orders, error } = await admin
      .from("orders")
      .select("*")
      .ilike("customer_email", user.email)
      .order("created_at", { ascending: false });
    if (error) throw error;
    const list = (orders ?? []) as Array<Record<string, unknown>>;
    if (list.length === 0) return NextResponse.json({ orders: [] });

    const ids = list.map((o) => o.id);
    const [{ data: itemsRaw }, { data: eventsRaw }] = await Promise.all([
      admin.from("order_items").select("*").in("order_id", ids),
      admin.from("order_events").select("*").in("order_id", ids).order("created_at", { ascending: true }),
    ]);
    const items = (itemsRaw ?? []) as Array<{ order_id: string }>;
    const events = (eventsRaw ?? []) as Array<{ order_id: string }>;
    const payload = list.map((o) => ({
      ...o,
      items: items.filter((i) => i.order_id === o.id),
      events: events.filter((e) => e.order_id === o.id),
    }));
    return NextResponse.json({ orders: payload });
  } catch (err) {
    console.error("[GET /api/account/orders]", (err as Error).message);
    return NextResponse.json({ error: "Unable to load your orders." }, { status: 500 });
  }
}
