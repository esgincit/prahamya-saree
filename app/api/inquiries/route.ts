import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: Record<string, string | undefined>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim().toLowerCase();
  const phone = (body.phone ?? "").trim();
  if (!name || !email || !phone) {
    return NextResponse.json({ error: "Name, email and phone are required." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("inquiries")
    .insert({
      type: "expert",
      name,
      email,
      phone,
      occasion: (body.occasion ?? "").trim(),
      city: (body.city ?? "").trim(),
      preferred_date: body.preferred_date ? body.preferred_date : null,
      preferred_time: (body.preferred_time ?? "").trim(),
      budget: (body.budget ?? "").trim(),
      message: (body.message ?? "").trim(),
      status: "new",
    })
    .select("id, created_at")
    .single();
  if (error) {
    console.error("[POST /api/inquiries]", error.message);
    return NextResponse.json({ error: "We could not book your appointment. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ id: data.id, created_at: data.created_at }, { status: 201 });
}
