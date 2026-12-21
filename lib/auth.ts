import "server-only";
import { redirect } from "next/navigation";
import { createAdminClient } from "./supabase/admin";
import { createServerSupabaseClient } from "./supabase/server";

export interface AdminUser {
  id: string;
  email: string;
}

export async function getAdminUser(): Promise<AdminUser | null> {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const { data: profile, error } = await createAdminClient()
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (error || profile?.role !== "admin") return null;
    return { id: user.id, email: user.email ?? "" };
  } catch {
    return null;
  }
}

export async function requireAdminPage(): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");
  return admin;
}
