import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { requireAdminPage } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin · Overview" };

export default async function AdminHomePage() {
  const admin = await requireAdminPage();
  return <AdminDashboard adminEmail={admin.email} />;
}
