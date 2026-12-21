import type { Metadata } from "next";
import { AccountClient } from "@/components/account/AccountClient";

export const metadata: Metadata = {
  title: "My Account — Orders, Wishlist & More",
  description: "Sign in to your Prahamya account to view orders, track deliveries and manage your wishlist.",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return <AccountClient />;
}
