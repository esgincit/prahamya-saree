import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminGuard, badRequest } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleanProductPayload } from "@/lib/product-utils";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await adminGuard();
  if (denied) return denied;
  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid request body.");
  }
  let payload: Record<string, unknown>;
  try {
    payload = cleanProductPayload(body, false);
  } catch (err) {
    return badRequest((err as Error).message);
  }
  if (Object.keys(payload).length === 0) return badRequest("Nothing to update.");
  const admin = createAdminClient();
  const { data, error } = await admin.from("products").update(payload).eq("id", id).select("*").maybeSingle();
  if (error) {
    const msg = error.code === "23505" ? "A product with this slug or SKU already exists." : error.message;
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  if (!data) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  revalidatePath("/", "layout");
  return NextResponse.json({ product: data });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await adminGuard();
  if (denied) return denied;
  const { id } = await params;
  const admin = createAdminClient();
  const { error } = await admin.from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
