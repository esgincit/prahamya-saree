import { CartDrawer } from "@/components/layout/CartDrawer";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { StoreProvider } from "@/components/store/StoreProvider";
import { getCategories, getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  return (
    <StoreProvider
      shippingThreshold={settings.store.free_shipping_threshold}
      shippingFee={settings.store.shipping_fee}
    >
      <div className="flex min-h-screen flex-col">
        <Header settings={settings} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} categories={categories} />
      </div>
      <CartDrawer />
      <FloatingWhatsApp whatsapp={settings.contact.whatsapp} phone={settings.contact.phone} />
    </StoreProvider>
  );
}
