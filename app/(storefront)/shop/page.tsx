import type { Metadata } from "next";
import { CollectionHero } from "@/components/shop/CollectionHero";
import { ShopClient } from "@/components/shop/ShopClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCategories, getProducts } from "@/lib/data";
import {
  DEFAULT_OG_IMAGE,
  SEO_KEYWORDS,
  absoluteUrl,
  breadcrumbSchema,
  collectionPageSchema,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const SHOP_TITLE = "Buy Authentic Sarees Online in Bangalore | All India Shipping";
const SHOP_DESCRIPTION =
  "Buy authentic handwoven sarees online at Prahamya — Kanjivaram, Banarasi, Chanderi, cotton, bridal, kids and gifting edits. Best sarees in Bangalore with all-India shipping, live tracking, COD & easy returns.";

export const metadata: Metadata = {
  title: { absolute: `${SHOP_TITLE} | Prahamya` },
  description: SHOP_DESCRIPTION,
  keywords: [...SEO_KEYWORDS, "buy sarees online", "handwoven sarees shop online", "authentic silk sarees online India"],
  alternates: { canonical: "/shop" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/shop",
    siteName: "Prahamya",
    title: `${SHOP_TITLE} | Prahamya`,
    description: SHOP_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "Prahamya — Authentic handwoven sarees with all-India shipping" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SHOP_TITLE} | Prahamya`,
    description: SHOP_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const [products, categories] = await Promise.all([getProducts({ limit: 200 }), getCategories()]);
  const lockedCategory = categories.some((c) => c.slug === sp.category) ? sp.category : undefined;

  return (
    <>
      <JsonLd
        data={[
          {
            ...breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Shop All Sarees", path: "/shop" },
            ]),
            "@id": `${absoluteUrl("/shop")}#breadcrumb`,
          },
          collectionPageSchema({
            name: "Buy Authentic Sarees Online — The Prahamya Saree Edit",
            description: SHOP_DESCRIPTION,
            path: "/shop",
            products,
            image: "/images/products/29049398.jpg",
          }),
        ]}
      />
      <CollectionHero
        eyebrow="The Complete Collection · All-India Shipping"
        title="The Saree"
        accent="Edit"
        description="Handpicked weaves from the looms of Kanchipuram, Varanasi, Chanderi, Bhagalpur and Arani — every saree certified authentic, every purchase supporting a weaver family. Delivered to Bangalore and across India."
        image="/images/products/29049398.jpg"
        crumb="Shop All"
      />
      <ShopClient
        products={products}
        categories={categories}
        initialQuery={sp.q ?? ""}
        initialSort={sp.sort ?? "newest"}
        lockedCategory={lockedCategory}
      />
    </>
  );
}
