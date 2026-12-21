import type { Metadata } from "next";
import { OrderTracker } from "@/components/orders/OrderTracker";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Tracking",
  robots: { index: false, follow: false },
};

export default async function OrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const settings = await getSettings();
  return <OrderTracker orderNumber={decodeURIComponent(orderNumber)} whatsapp={settings.contact.whatsapp} />;
}
