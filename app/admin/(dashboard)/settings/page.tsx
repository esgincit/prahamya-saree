import type { Metadata } from "next";
import { AdminSettings } from "@/components/admin/AdminSettings";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Admin · Site Settings" };

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  return <AdminSettings initialSettings={settings} />;
}
