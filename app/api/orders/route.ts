import { NextResponse, after } from "next/server";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendOrderPlacedNotifications } from "@/lib/email/notifications";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

interface IncomingItem {
  product_id: string;
  quantity: number;
}

export async function POST(request: Request) {
  let body: {
    customer?: {
      name?: string;
      email?: string;
      phone?: string;
      address?: Record<string, string>;
      notes?: string;
    };
    items?: IncomingItem[];
    payment_method?: string;
    coupon_code?: string | null;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const customer = body.customer;
  if (!customer || !customer.name?.trim() || !customer.email?.trim() || !customer.phone?.trim()) {
    return NextResponse.json({ error: "Please provide your name, email and phone number." }, { status: 400 });
  }
  const addr = customer.address ?? {};
  if (!addr.line1?.trim() || !addr.city?.trim() || !addr.state?.trim() || !addr.pincode?.trim()) {
    return NextResponse.json({ error: "Please complete your shipping address." }, { status: 400 });
  }
  const email = customer.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  const items = (body.items ?? []).filter((i) => i && typeof i.product_id === "string" && Number(i.quantity) > 0);
  if (items.length === 0) {
    return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  }

  // Attach the logged-in customer's id when available (guest checkout stays allowed)
  let userId: string | null = null;
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id ?? null;
  } catch {
    userId = null;
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("place_order", {
    p_customer: {
      name: customer.name.trim(),
      email,
      phone: customer.phone.trim(),
      address: {
        line1: addr.line1.trim(),
        line2: addr.line2?.trim() ?? "",
        city: addr.city.trim(),
        state: addr.state.trim(),
        pincode: addr.pincode.trim(),
        country: addr.country ?? "India",
      },
      notes: customer.notes?.trim() ?? "",
    },
    p_items: items.map((i) => ({ product_id: i.product_id, quantity: Math.floor(Number(i.quantity)) })),
    p_payment_method: body.payment_method === "online" ? "online" : "cod",
    p_coupon_code: body.coupon_code?.trim() || null,
    p_user_id: userId,
  });

  if (error) {
    console.error("[POST /api/orders]", error.message, error.hint);
    let message = error.message || "We could not place your order. Please try again.";
    // Strip Postgres exception prefix for a clean customer-facing message
    message = message.replace(/^.*?ERROR:\s*/i, "");
    const status = /only \d+ left|sold out|no longer available/i.test(message) ? 409 : 400;
    return NextResponse.json({ error: message, code: error.hint ?? null }, { status });
  }

  const trackingToken = typeof data?.tracking_token === "string" ? (data.tracking_token as string) : "";
  const orderNumber = typeof data?.order_number === "string" ? (data.order_number as string) : "";

  // Confirmation to the customer + new-order alert to the store admin.
  // Runs after the response so SMTP latency never delays the checkout.
  if (trackingToken) {
    after(async () => {
      try {
        const { data: fullOrder, error: fetchErr } = await admin.rpc("get_order_by_token", { p_token: trackingToken });
        if (fetchErr || !fullOrder) {
          console.error("[order email] could not load order for email:", fetchErr?.message || "empty payload");
          return;
        }
        await sendOrderPlacedNotifications(fullOrder as Order, trackingToken);
      } catch (err) {
        console.error("[order email] placement notification failed:", (err as Error).message);
      }
    });
  }

  revalidatePath("/", "layout");
  return NextResponse.json({ ...data, order_number: orderNumber || data?.order_number }, { status: 201 });
}
