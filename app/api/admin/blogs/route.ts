import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminGuard, badRequest } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { slugify } from "@/lib/format";

export const dynamic = "force-dynamic";

function clean(body: Record<string, unknown>, isCreate: boolean) {
  const out: Record<string, unknown> = {};
  if (body.title !== undefined) {
    const title = String(body.title).trim();
    if (!title) throw new Error("Title is required.");
    out.title = title;
  }
  if (body.slug !== undefined && String(body.slug).trim() !== "") out.slug = slugify(String(body.slug));
  if (body.excerpt !== undefined) out.excerpt = String(body.excerpt ?? "").trim();
  if (body.content !== undefined) out.content = String(body.content ?? "");
  if (body.cover_image !== undefined) out.cover_image = String(body.cover_image ?? "").trim();
  if (body.category !== undefined) out.category = String(body.category ?? "Journal").trim() || "Journal";
  if (body.author !== undefined) out.author = String(body.author ?? "Prahamya Journal").trim();
  if (body.read_time !== undefined) out.read_time = String(body.read_time ?? "5 min read").trim();
  if (body.is_published !== undefined) out.is_published = Boolean(body.is_published);
  if (body.published_at !== undefined && body.published_at) out.published_at = new Date(String(body.published_at)).toISOString();
  if (isCreate) {
    if (!out.title) throw new Error("Title is required.");
    if (!out.slug && out.title) out.slug = slugify(String(out.title));
    if (out.is_published === undefined) out.is_published = true;
    if (out.is_published && !out.published_at) out.published_at = new Date().toISOString();
  }
  return out;
}

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  const admin = createAdminClient();
  const { data, error } = await admin.from("blog_posts").select("*").order("published_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ posts: data ?? [] });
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
  const { data, error } = await admin.from("blog_posts").insert(payload).select("*").single();
  if (error) {
    return NextResponse.json(
      { error: error.code === "23505" ? "An article with this slug already exists." : error.message },
      { status: 400 },
    );
  }
  revalidatePath("/", "layout");
  return NextResponse.json({ post: data }, { status: 201 });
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
  if (!id) return badRequest("Post id is required.");
  delete body.id;
  let payload: Record<string, unknown>;
  try {
    payload = clean(body, false);
  } catch (err) {
    return badRequest((err as Error).message);
  }
  const admin = createAdminClient();
  const { data, error } = await admin.from("blog_posts").update(payload).eq("id", id).select("*").maybeSingle();
  if (error) {
    return NextResponse.json(
      { error: error.code === "23505" ? "An article with this slug already exists." : error.message },
      { status: 400 },
    );
  }
  if (!data) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  revalidatePath("/", "layout");
  return NextResponse.json({ post: data });
}

export async function DELETE(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return badRequest("Post id is required.");
  const admin = createAdminClient();
  const { error } = await admin.from("blog_posts").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
