import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Secure Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <CheckoutClient
      shippingThreshold={settings.store.free_shipping_threshold}
      shippingFee={settings.store.shipping_fee}
      codEnabled={settings.store.cod_enabled}
      onlineEnabled={settings.store.online_enabled}
    />
  );
}
