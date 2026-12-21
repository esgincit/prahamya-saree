import type { Metadata } from "next";
import { AuthLayout } from "@/components/account/AuthLayout";
import { ForgotPasswordClient } from "@/components/account/ForgotPasswordClient";

export const metadata: Metadata = {
  title: "Forgot Password — Prahamya",
  description: "Request a secure password reset link for your Prahamya account.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Happens to the"
      accent="best of us."
      description="We'll email you a secure, single-use link so you can choose a new password and get back to your heirlooms in no time."
    >
      <ForgotPasswordClient />
    </AuthLayout>
  );
}
