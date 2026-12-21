import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminGuard, badRequest } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const STATUSES = new Set(["new", "contacted", "scheduled", "closed"]);

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  const admin = createAdminClient();
  const { data, error } = await admin.from("inquiries").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ inquiries: data ?? [] });
}

export async function PATCH(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  let body: { id?: string; status?: string };
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid request body.");
  }
  if (!body.id) return badRequest("Inquiry id is required.");
  if (!body.status || !STATUSES.has(body.status)) return badRequest("Invalid status.");
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("inquiries")
    .update({ status: body.status })
    .eq("id", body.id)
    .select("*")
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
  revalidatePath("/", "layout");
  return NextResponse.json({ inquiry: data });
}

export async function DELETE(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return badRequest("Inquiry id is required.");
  const admin = createAdminClient();
  const { error } = await admin.from("inquiries").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
