import type { Metadata } from "next";
import { WishlistClient } from "@/components/wishlist/WishlistClient";
import { getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Wishlist",
  description: "Sarees you have saved for later at Prahamya.",
};

export default async function WishlistPage() {
  const products = await getProducts({ limit: 200 });
  return (
    <>
      <section className="paper-texture border-b border-[#eadfce] py-10 md:py-14">
        <div className="shell">
          <p className="eyebrow eyebrow-dark flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-gold" /> Saved for later
          </p>
          <h1 className="mt-2.5 font-display text-[42px] leading-none text-wine md:text-[54px]">
            Your <em className="font-normal">wishlist</em>
          </h1>
        </div>
      </section>
      <section className="bg-cream py-10 md:py-14">
        <div className="shell">
          <WishlistClient products={products} />
        </div>
      </section>
    </>
  );
}
