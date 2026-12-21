import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { CollectionHero } from "@/components/shop/CollectionHero";
import { ShopClient } from "@/components/shop/ShopClient";
import { getCategories, getCategory, getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

const COPY: Record<string, { eyebrow: string; title: string; accent: string }> = {
  "daily-wear": { eyebrow: "Everyday Handlooms", title: "Shop for", accent: "Daily Wear" },
  event: { eyebrow: "For Every Celebration", title: "Shop for", accent: "Events & Soirées" },
  bride: { eyebrow: "The Bridal Atelier", title: "Shop for", accent: "the Bride" },
  kids: { eyebrow: "Little Drapes, Big Joy", title: "Shop for", accent: "Kids" },
  gifting: { eyebrow: "The Art of Gifting", title: "Shop for", accent: "Gifting" },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategory(slug);
  if (!cat) return { title: "Collection Not Found" };
  return {
    title: `Shop for ${cat.name} — ${cat.tagline}`,
    description: cat.description,
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const cat = await getCategory(slug);
  if (!cat || !cat.is_active) notFound();

  const [products, categories] = await Promise.all([getProducts({ category: slug, limit: 100 }), getCategories()]);
  const copy = COPY[slug] ?? { eyebrow: "The Prahamya Edit", title: "Shop for", accent: cat.name };
  const others = categories.filter((c) => c.slug !== slug);

  return (
    <>
      <CollectionHero
        eyebrow={copy.eyebrow}
        title={copy.title}
        accent={copy.accent}
        description={cat.description}
        image={cat.image}
        crumb={cat.name}
      />
      <ShopClient
        products={products}
        categories={categories}
        initialQuery={sp.q ?? ""}
        initialSort={sp.sort ?? "newest"}
        lockedCategory={slug}
      />

      {/* Explore other edits */}
      <section className="border-t border-[#e7dccb] bg-[#f7f1e7] py-12">
        <div className="shell">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="eyebrow eyebrow-dark">Keep exploring</p>
              <h2 className="mt-1.5 font-display text-[30px] text-wine md:text-[36px]">More from the house of Prahamya</h2>
            </div>
            <Link href="/shop" className="btn-link">
              View all sarees <ArrowRight size={13} />
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {others.map((c) => (
              <Link
                key={c.slug}
                href={`/collections/${c.slug}`}
                className="group flex items-center gap-2 border border-[#d9ccba] bg-ivory px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.15em] text-wine transition-all hover:border-wine hover:bg-wine hover:text-gold-pale"
              >
                {c.name}
                <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
