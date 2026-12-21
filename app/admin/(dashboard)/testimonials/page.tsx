import type { Metadata } from "next";
import { AdminTestimonials } from "@/components/admin/AdminTestimonials";

export const metadata: Metadata = { title: "Admin · Testimonials" };

export default function AdminTestimonialsPage() {
  return <AdminTestimonials />;
}
