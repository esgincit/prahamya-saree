import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminGuard, badRequest } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

function clean(body: Record<string, unknown>, isCreate: boolean) {
  const out: Record<string, unknown> = {};
  if (body.name !== undefined) out.name = String(body.name ?? "").trim();
  if (body.city !== undefined) out.city = String(body.city ?? "").trim();
  if (body.quote !== undefined) out.quote = String(body.quote ?? "").trim();
  if (body.product !== undefined) out.product = String(body.product ?? "").trim();
  if (body.rating !== undefined) out.rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
  if (body.sort_order !== undefined) out.sort_order = Number(body.sort_order) || 0;
  if (body.is_active !== undefined) out.is_active = Boolean(body.is_active);
  if (isCreate) {
    if (!out.name) throw new Error("Customer name is required.");
    if (!out.quote) throw new Error("The testimonial quote is required.");
    if (out.rating === undefined) out.rating = 5;
  }
  return out;
}

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  const admin = createAdminClient();
  const { data, error } = await admin.from("testimonials").select("*").order("sort_order", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ testimonials: data ?? [] });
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
    payload = clean(body, true);
  } catch (err) {
    return badRequest((err as Error).message);
  }
  const admin = createAdminClient();
  const { data, error } = await admin.from("testimonials").insert(payload).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/", "layout");
  return NextResponse.json({ testimonial: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid request body.");
  }
  const id = String(body.id ?? "");
  if (!id) return badRequest("Testimonial id is required.");
  delete body.id;
  let payload: Record<string, unknown>;
  try {
    payload = clean(body, false);
  } catch (err) {
    return badRequest((err as Error).message);
  }
  const admin = createAdminClient();
  const { data, error } = await admin.from("testimonials").update(payload).eq("id", id).select("*").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Testimonial not found." }, { status: 404 });
  revalidatePath("/", "layout");
  return NextResponse.json({ testimonial: data });
}

export async function DELETE(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return badRequest("Testimonial id is required.");
  const admin = createAdminClient();
  const { error } = await admin.from("testimonials").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
