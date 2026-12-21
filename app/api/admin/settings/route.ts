import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminGuard, badRequest } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { defaultSettings } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

const ALLOWED_KEYS = new Set(Object.keys(defaultSettings));

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  const admin = createAdminClient();
  const { data, error } = await admin.from("settings").select("key, value");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ settings: data ?? [] });
}

export async function PUT(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  let body: { key?: string; value?: unknown };
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid request body.");
  }
  if (!body.key || !ALLOWED_KEYS.has(body.key)) return badRequest("Unknown settings group.");
  if (body.value === null || typeof body.value !== "object") return badRequest("Settings value must be an object.");
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("settings")
    .upsert({ key: body.key, value: body.value, updated_at: new Date().toISOString() }, { onConflict: "key" })
    .select("key, value")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/", "layout");
  return NextResponse.json({ setting: data });
}
