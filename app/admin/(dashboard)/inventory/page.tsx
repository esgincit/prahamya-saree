import type { Metadata } from "next";
import { AdminInventory } from "@/components/admin/AdminInventory";

export const metadata: Metadata = { title: "Admin · Live Inventory" };

export default function AdminInventoryPage() {
  return <AdminInventory />;
}
