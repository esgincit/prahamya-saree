import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminGuard, badRequest } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { slugify } from "@/lib/format";

export const dynamic = "force-dynamic";

function clean(body: Record<string, unknown>, isCreate: boolean) {
  const out: Record<string, unknown> = {};
  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (!name) throw new Error("Category name is required.");
    out.name = name;
  }
  if (body.slug !== undefined && String(body.slug).trim() !== "") out.slug = slugify(String(body.slug));
  if (isCreate && !out.slug && out.name) out.slug = slugify(String(out.name));
  for (const key of ["tagline", "description", "image"]) {
    if (body[key] !== undefined) out[key] = String(body[key] ?? "").trim();
  }
  if (body.sort_order !== undefined) out.sort_order = Number(body.sort_order) || 0;
  if (body.is_active !== undefined) out.is_active = Boolean(body.is_active);
  if (isCreate) {
    if (!out.name) throw new Error("Category name is required.");
  }
  return out;
}

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  const admin = createAdminClient();
  const { data, error } = await admin.from("categories").select("*").order("sort_order", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ categories: data ?? [] });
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
  const { data, error } = await admin.from("categories").insert(payload).select("*").single();
  if (error) {
    return NextResponse.json(
      { error: error.code === "23505" ? "A category with this slug already exists." : error.message },
      { status: 400 },
    );
  }
  revalidatePath("/", "layout");
  return NextResponse.json({ category: data }, { status: 201 });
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
  if (!id) return badRequest("Category id is required.");
  delete body.id;
  let payload: Record<string, unknown>;
  try {
    payload = clean(body, false);
  } catch (err) {
    return badRequest((err as Error).message);
  }
  const admin = createAdminClient();
  const { data, error } = await admin.from("categories").update(payload).eq("id", id).select("*").maybeSingle();
  if (error) {
    return NextResponse.json(
      { error: error.code === "23505" ? "A category with this slug already exists." : error.message },
      { status: 400 },
    );
  }
  if (!data) return NextResponse.json({ error: "Category not found." }, { status: 404 });
  revalidatePath("/", "layout");
  return NextResponse.json({ category: data });
}

export async function DELETE(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return badRequest("Category id is required.");
  const admin = createAdminClient();
  const { data: cat } = await admin.from("categories").select("slug").eq("id", id).maybeSingle();
  if (!cat) return NextResponse.json({ error: "Category not found." }, { status: 404 });
  const { count } = await admin.from("products").select("id", { count: "exact", head: true }).eq("category_slug", cat.slug);
  if ((count ?? 0) > 0) {
    return badRequest(`Move or delete the ${count} product(s) in this category before deleting it.`);
  }
  const { error } = await admin.from("categories").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
