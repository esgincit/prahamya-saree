import type { Metadata } from "next";
import { AuthLayout } from "@/components/account/AuthLayout";
import { VerifyEmailClient } from "@/components/account/VerifyEmailClient";

export const metadata: Metadata = {
  title: "Verify Your Email — Prahamya",
  description: "Confirm your email address to activate your Prahamya account.",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage() {
  return (
    <AuthLayout
      eyebrow="Almost there"
      title="One click to"
      accent="your account."
      description="We're confirming your email address so your orders, live tracking updates and wishlist stay safely connected to you."
    >
      <VerifyEmailClient />
    </AuthLayout>
  );
}
