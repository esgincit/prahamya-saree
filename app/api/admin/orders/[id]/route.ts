import { NextResponse, after } from "next/server";
import { revalidatePath } from "next/cache";
import { adminGuard, badRequest } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminOrder } from "@/lib/data";
import { sendOrderStatusNotification } from "@/lib/email/notifications";
import { ORDER_STATUS_META, ORDER_STATUS_FLOW, type Order, type OrderEvent, type OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_STATUSES = new Set<OrderStatus>([...ORDER_STATUS_FLOW, "cancelled"]);
const VALID_PAYMENTS = new Set(["pending", "paid", "failed", "refunded"]);

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await adminGuard();
  if (denied) return denied;
  const { id } = await params;
  let body: { status?: string; payment_status?: string; location?: string; note?: string; event_title?: string };
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid request body.");
  }
  const admin = createAdminClient();
  const { data: current, error: fetchErr } = await admin.from("orders").select("*").eq("id", id).maybeSingle();
  if (fetchErr) return NextResponse.json({ error: fetchErr.message }, { status: 500 });
  if (!current) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const status: OrderStatus = body.status && VALID_STATUSES.has(body.status as OrderStatus) ? (body.status as OrderStatus) : (current.status as OrderStatus);
  const paymentStatus =
    body.payment_status && VALID_PAYMENTS.has(body.payment_status) ? body.payment_status : current.payment_status;

  const update: Record<string, unknown> = { status, payment_status: paymentStatus };
  // Cash-on-delivery orders are collected at handover: auto-mark paid when delivered.
  if (status === "delivered" && current.payment_method === "cod" && paymentStatus === "pending" && !body.payment_status) {
    update.payment_status = "paid";
  }

  const { data: updated, error } = await admin.from("orders").update(update).eq("id", id).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (status !== current.status) {
    const meta = ORDER_STATUS_META[status];
    const title = body.event_title?.trim() || meta.label;
    const description = body.note?.trim() || (status === "cancelled" ? meta.description : meta.description);
    const { error: evErr } = await admin.from("order_events").insert({
      order_id: id,
      status,
      title,
      description,
      location: body.location?.trim() || null,
    });
    if (evErr) console.error("[PATCH /api/admin/orders] event insert:", evErr.message);
  }

  const { data: items } = await admin.from("order_items").select("*").eq("order_id", id);
  const { data: events } = await admin.from("order_events").select("*").eq("order_id", id).order("created_at", { ascending: true });

  // Notify the customer by email when the fulfilment status actually changes.
  // Runs after the response so SMTP latency never delays the admin console.
  if (status !== current.status) {
    const newEvent = [...((events ?? []) as OrderEvent[])].reverse().find((e) => e.status === status) ?? null;
    const orderForEmail = {
      ...(updated as Record<string, unknown>),
      items: items ?? [],
      events: events ?? [],
    } as unknown as Order;
    after(async () => {
      try {
        await sendOrderStatusNotification(orderForEmail, status, newEvent);
      } catch (err) {
        console.error("[order email] status notification failed:", (err as Error).message);
      }
    });
  }

  revalidatePath("/", "layout");
  return NextResponse.json({ order: { ...updated, items: items ?? [], events: events ?? [] } });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await adminGuard();
  if (denied) return denied;
  const { id } = await params;
  const admin = createAdminClient();
  const { data: order } = await admin.from("orders").select("status").eq("id", id).maybeSingle();
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  // Restock only when cancelling an order that hasn't been cancelled already
  if (order.status !== "cancelled") {
    const { data: items } = await admin.from("order_items").select("product_id, quantity").eq("order_id", id);
    for (const item of items ?? []) {
      if (!item.product_id) continue;
      const { data: p } = await admin.from("products").select("stock").eq("id", item.product_id).maybeSingle();
      if (p) await admin.from("products").update({ stock: Number(p.stock) + Number(item.quantity) }).eq("id", item.product_id);
    }
  }
  await admin.from("orders").update({ status: "cancelled", payment_status: "refunded" }).eq("id", id);
  const meta = ORDER_STATUS_META.cancelled;
  await admin.from("order_events").insert({
    order_id: id,
    status: "cancelled",
    title: "Order Cancelled",
    description: meta.description,
  });
  revalidatePath("/", "layout");

  // Email the customer about the cancellation (runs after the response).
  after(async () => {
    try {
      const fullOrder = await getAdminOrder(id);
      if (fullOrder) {
        const cancelEvent = [...(fullOrder.events ?? [])].reverse().find((e) => e.status === "cancelled") ?? null;
        await sendOrderStatusNotification(fullOrder, "cancelled", cancelEvent);
      }
    } catch (err) {
      console.error("[order email] cancellation notification failed:", (err as Error).message);
    }
  });

  return NextResponse.json({ ok: true });
}
