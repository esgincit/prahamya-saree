import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { digitsOnly } from "@/lib/format";

export const dynamic = "force-dynamic";

const GENERIC_ERROR = "We couldn't find an order matching those details.";

export async function POST(request: Request, { params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  let body: { token?: string; contact?: string; rating?: number | string; review?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Please choose a star rating between 1 and 5." }, { status: 400 });
  }

  const review = typeof body.review === "string" ? body.review.trim() : "";
  if (review.length > 1000) {
    return NextResponse.json({ error: "Your review is too long — please keep it under 1,000 characters." }, { status: 400 });
  }

  let orderNumberClean = orderNumber;
  try {
    orderNumberClean = decodeURIComponent(orderNumber);
  } catch {
    /* keep raw value */
  }
  orderNumberClean = orderNumberClean.trim().toUpperCase();

  const token = typeof body.token === "string" ? body.token.trim() : "";
  const contact = typeof body.contact === "string" ? body.contact.trim() : "";
  if (!token && !contact) {
    return NextResponse.json({ error: "Open your order using its tracking link, or verify it with your email or phone to rate it." }, { status: 401 });
  }
  // Tracking tokens are UUIDs; reject malformed values before they reach Postgres.
  if (token && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)) {
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 404 });
  }

  try {
    const admin = createAdminClient();

    let query = admin.from("orders").select("id, order_number, tracking_token, customer_email, customer_phone, status").eq("order_number", orderNumberClean);
    if (token) query = query.eq("tracking_token", token);
    const { data: order, error: findErr } = await query.maybeSingle();
    if (findErr) {
      console.error("[POST /api/orders/rating] lookup:", findErr.message);
      return NextResponse.json({ error: "We couldn't load this order right now. Please try again." }, { status: 500 });
    }
    if (!order) return NextResponse.json({ error: GENERIC_ERROR }, { status: 404 });

    // Contact-based verification (used by signed-in account pages as a fallback)
    if (!token) {
      const emailMatch = contact.includes("@") && contact.toLowerCase() === String(order.customer_email).toLowerCase();
      const contactDigits = digitsOnly(contact);
      const phoneMatch =
        contactDigits.length >= 10 &&
        digitsOnly(String(order.customer_phone)).slice(-10) === contactDigits.slice(-10);
      if (!emailMatch && !phoneMatch) {
        return NextResponse.json({ error: GENERIC_ERROR }, { status: 404 });
      }
    }

    if (order.status === "cancelled") {
      return NextResponse.json({ error: "Cancelled orders can't be rated. Please contact our concierge if you need help." }, { status: 400 });
    }

    const now = new Date().toISOString();
    const { data: updated, error: updErr } = await admin
      .from("orders")
      .update({ rating, review: review || null, rated_at: now, updated_at: now })
      .eq("id", order.id)
      .select("order_number, tracking_token, rating, review, rated_at")
      .single();
    if (updErr || !updated) {
      console.error("[POST /api/orders/rating] update:", updErr?.message);
      return NextResponse.json({ error: "We couldn't save your rating right now. Please try again." }, { status: 500 });
    }

    // Return the refreshed public order payload so tracking pages can re-render immediately.
    let payload: unknown = null;
    const trackingToken = updated.tracking_token || order.tracking_token;
    if (trackingToken) {
      const { data } = await admin.rpc("get_order_by_token", { p_token: trackingToken });
      payload = data;
    }

    return NextResponse.json(
      {
        ok: true,
        rating: updated.rating,
        review: updated.review,
        rated_at: updated.rated_at,
        order: payload ?? { order_number: updated.order_number, rating: updated.rating, review: updated.review, rated_at: updated.rated_at },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[POST /api/orders/rating]", (err as Error).message);
    return NextResponse.json({ error: "Something went wrong while saving your rating. Please try again." }, { status: 500 });
  }
}
