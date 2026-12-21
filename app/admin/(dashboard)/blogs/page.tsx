import type { Metadata } from "next";
import { AdminBlogs } from "@/components/admin/AdminBlogs";

export const metadata: Metadata = { title: "Admin · Journal" };

export default function AdminBlogsPage() {
  return <AdminBlogs />;
}
