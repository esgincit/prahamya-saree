import type { Metadata } from "next";
import { AdminInquiries } from "@/components/admin/AdminInquiries";

export const metadata: Metadata = { title: "Admin · Expert Appointments" };

export default function AdminInquiriesPage() {
  return <AdminInquiries />;
}
