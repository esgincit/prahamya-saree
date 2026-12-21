import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminGuard, badRequest } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("products")
    .select("id, name, sku, category_slug, price, stock, images, is_active, updated_at")
    .order("stock", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

export async function PATCH(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  let body: { id?: string; stock?: number };
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid request body.");
  }
  const stock = Number(body.stock);
  if (!body.id) return badRequest("Product id is required.");
  if (!Number.isFinite(stock) || stock < 0 || stock > 1000000 || Math.floor(stock) !== stock) {
    return badRequest("Stock must be a whole number between 0 and 1,000,000.");
  }
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("products")
    .update({ stock })
    .eq("id", body.id)
    .select("id, name, sku, category_slug, price, stock, images, is_active, updated_at")
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  revalidatePath("/", "layout");
  return NextResponse.json({ item: data });
}
