import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminGuard, badRequest } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleanProductPayload } from "@/lib/product-utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  const admin = createAdminClient();
  const { data, error } = await admin.from("products").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ products: data ?? [] });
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
  let payload: Record<string, unknown>;
  try {
    payload = cleanProductPayload(body, true);
  } catch (err) {
    return badRequest((err as Error).message);
  }
  const admin = createAdminClient();
  const { data, error } = await admin.from("products").insert(payload).select("*").single();
  if (error) {
    const msg = error.code === "23505" ? "A product with this slug or SKU already exists." : error.message;
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  revalidatePath("/", "layout");
  return NextResponse.json({ product: data }, { status: 201 });
}
