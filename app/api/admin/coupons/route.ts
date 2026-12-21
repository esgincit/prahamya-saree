import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminGuard, badRequest } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  const admin = createAdminClient();
  const { data, error } = await admin.from("coupons").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ coupons: data ?? [] });
}

export async function POST(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid request body.");
  }
  const code = String(body.code ?? "").trim().toUpperCase();
  if (!code) return badRequest("Coupon code is required.");
  const discount_type = body.discount_type === "fixed" ? "fixed" : "percent";
  const discount_value = Number(body.discount_value);
  const min_order = Number(body.min_order) || 0;
  const max_discount = body.max_discount === "" || body.max_discount == null ? null : Number(body.max_discount);
  if (!Number.isFinite(discount_value) || discount_value <= 0) return badRequest("Enter a valid discount value.");
  if (discount_type === "percent" && discount_value > 90) return badRequest("Percentage discount cannot exceed 90%.");
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("coupons")
    .upsert(
      {
        code,
        description: String(body.description ?? "").trim(),
        discount_type,
        discount_value,
        min_order,
        max_discount,
        is_active: body.is_active !== false,
        expires_at: body.expires_at ? new Date(String(body.expires_at)).toISOString() : null,
      },
      { onConflict: "code" },
    )
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/", "layout");
  return NextResponse.json({ coupon: data }, { status: 201 });
}

export async function DELETE(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  const code = new URL(request.url).searchParams.get("code");
  if (!code) return badRequest("Coupon code is required.");
  const admin = createAdminClient();
  const { error } = await admin.from("coupons").delete().eq("code", code);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
