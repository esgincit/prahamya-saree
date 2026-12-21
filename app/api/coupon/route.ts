import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { code?: string; subtotal?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const code = (body.code ?? "").trim().toUpperCase();
  const subtotal = Number(body.subtotal) || 0;
  if (!code) return NextResponse.json({ error: "Please enter a coupon code." }, { status: 400 });

  const admin = createAdminClient();
  const { data: coupon, error } = await admin.from("coupons").select("*").eq("code", code).eq("is_active", true).maybeSingle();
  if (error) return NextResponse.json({ error: "Could not validate coupon." }, { status: 500 });
  if (!coupon) return NextResponse.json({ error: `Coupon "${code}" is not valid.` }, { status: 404 });
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: `Coupon "${code}" has expired.` }, { status: 400 });
  }
  if (subtotal < Number(coupon.min_order)) {
    return NextResponse.json(
      { error: `Coupon "${code}" needs a minimum order of ₹${Number(coupon.min_order).toLocaleString("en-IN")}.` },
      { status: 400 },
    );
  }
  let discount =
    coupon.discount_type === "percent"
      ? Math.round(((subtotal * Number(coupon.discount_value)) / 100) * 100) / 100
      : Math.min(Number(coupon.discount_value), subtotal);
  if (coupon.discount_type === "percent" && coupon.max_discount != null) {
    discount = Math.min(discount, Number(coupon.max_discount));
  }
  return NextResponse.json({
    code: coupon.code,
    discount,
    description: coupon.description,
  });
}
