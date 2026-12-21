import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  const contact = url.searchParams.get("contact");

  const admin = createAdminClient();
  let data: unknown = null;
  let error: { message: string } | null = null;

  if (token) {
    const res = await admin.rpc("get_order_by_token", { p_token: token });
    data = res.data;
    error = res.error;
  } else if (contact) {
    const res = await admin.rpc("track_order", { p_order_number: orderNumber, p_contact: contact });
    data = res.data;
    error = res.error;
  } else {
    return NextResponse.json({ error: "Provide an order token or the email / phone used at checkout." }, { status: 400 });
  }

  if (error) {
    console.error("[GET /api/orders/[orderNumber]]", error.message);
    return NextResponse.json({ error: "Unable to fetch order right now." }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "We couldn't find an order matching those details. Please check and try again." }, { status: 404 });
  }
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
