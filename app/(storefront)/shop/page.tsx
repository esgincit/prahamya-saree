import type { Metadata } from "next";
import { CollectionHero } from "@/components/shop/CollectionHero";
import { ShopClient } from "@/components/shop/ShopClient";
import { getCategories, getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Sarees — Handwoven Silk, Cotton & Bridal Edits",
  description:
    "Explore the complete Prahamya collection of authentic handwoven sarees — Kanjivaram, Banarasi, Chanderi, cottons, bridal silks, kids and gifting.",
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
      <CollectionHero
        eyebrow="The Complete Collection"
        title="The Saree"
        accent="Edit"
        description="Thirty handpicked weaves from the looms of Kanchipuram, Varanasi, Chanderi, Bhagalpur and Arani — every saree certified, every purchase supporting a weaver family."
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
