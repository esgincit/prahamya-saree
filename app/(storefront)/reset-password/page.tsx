import type { Metadata } from "next";
import { AuthLayout } from "@/components/account/AuthLayout";
import { ResetPasswordClient } from "@/components/account/ResetPasswordClient";

export const metadata: Metadata = {
  title: "Choose a New Password — Prahamya",
  description: "Reset your Prahamya account password using a secure one-time link.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="A fresh key to"
      accent="your heirlooms."
      description="Choose a new password for your Prahamya account. For your security, the reset link works only once and expires 60 minutes after it was requested."
    >
      <ResetPasswordClient />
    </AuthLayout>
  );
}
