import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { CollectionHero } from "@/components/shop/CollectionHero";
import { ShopClient } from "@/components/shop/ShopClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCategories, getCategory, getProducts } from "@/lib/data";
import {
  DEFAULT_OG_IMAGE,
  SEO_KEYWORDS,
  absoluteUrl,
  breadcrumbSchema,
  collectionPageSchema,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const COPY: Record<string, { eyebrow: string; title: string; accent: string }> = {
  "daily-wear": { eyebrow: "Everyday Handlooms", title: "Shop for", accent: "Daily Wear" },
  event: { eyebrow: "For Every Celebration", title: "Shop for", accent: "Events & Soirées" },
  bride: { eyebrow: "The Bridal Atelier", title: "Shop for", accent: "the Bride" },
  kids: { eyebrow: "Little Drapes, Big Joy", title: "Shop for", accent: "Kids" },
  gifting: { eyebrow: "The Art of Gifting", title: "Shop for", accent: "Gifting" },
};

const SEO: Record<string, { title: string; description: string; keywords: string[] }> = {
  "daily-wear": {
    title: "Best Daily Wear Sarees in Bangalore | Authentic Handloom Cottons & Chanderis",
    description:
      "Shop authentic daily wear sarees online in Bangalore — breathable handloom cottons, Chanderi, linen and tussar sarees at Prahamya. Lightweight, handwoven sarees with all-India shipping, COD and easy returns.",
    keywords: ["daily wear sarees Bangalore", "handloom cotton sarees online", "Chanderi sarees Bangalore", "linen sarees online India", "office sarees Bangalore", ...SEO_KEYWORDS],
  },
  event: {
    title: "Designer Sarees for Events & Soirées in Bangalore | Kanjivaram, Banarasi & Organza",
    description:
      "Find the best designer sarees for weddings, receptions and festive events in Bangalore — pure Kanjivarams, Banarasi katans, hand-embroidered organzas and tissue silks at Prahamya with all-India shipping.",
    keywords: ["designer sarees Bangalore", "party wear sarees Bangalore", "Banarasi sarees online", "Kanjivaram sarees for reception", "organza sarees India", ...SEO_KEYWORDS],
  },
  bride: {
    title: "Best Bridal Sarees in Bangalore | Pure Zari Kanjivaram & Banarasi Bridal Silks",
    description:
      "Shop the best bridal sarees in Bangalore at Prahamya — pure zari Kanjivarams, Banarasi katan bridal silks, Paithani and temple-border sarees for the muhurtham and reception, with all-India shipping.",
    keywords: ["best bridal sarees in Bangalore", "bridal Kanjivaram sarees", "wedding sarees Bangalore", "Banarasi bridal saree online", "pure zari silk sarees", ...SEO_KEYWORDS],
  },
  kids: {
    title: "Kids Traditional Sarees & Lehenga Sets Online | Bangalore & All India Shipping",
    description:
      "Shop soft, skin-friendly kids' traditional wear at Prahamya — ready-to-wear sarees, lehenga sarees and festive lehenga sets for Diwali, weddings and celebrations. Delivered to Bangalore and across India.",
    keywords: ["kids sarees online", "kids lehenga sets Bangalore", "traditional wear for kids India", "girls festive wear online", "kids Diwali outfits", ...SEO_KEYWORDS],
  },
  gifting: {
    title: "Saree Gifting Online — Heirloom Silk Gift Boxes | Bangalore & All India Delivery",
    description:
      "Gift authentic handwoven sarees with Prahamya's muslin-wrapped heirloom boxes, handwritten notes and reusable trunks. Saree gifting with all-India shipping to Bangalore, Mumbai, Delhi and beyond.",
    keywords: ["saree gifting online", "silk saree gift box India", "gift saree for mother", "Diwali saree gift Bangalore", "bridal trousseau gift", ...SEO_KEYWORDS],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategory(slug);
  if (!cat) return { title: "Collection Not Found", robots: { index: false, follow: true } };
  const seo = SEO[slug] ?? {
    title: `Best ${cat.name} Sarees in Bangalore | Authentic Handwoven Sarees | All India Shipping`,
    description: `${cat.description} Shop authentic ${cat.name.toLowerCase()} sarees online at Prahamya with all-India shipping, live tracking, COD and easy returns.`,
    keywords: [`${cat.name} sarees Bangalore`, ...SEO_KEYWORDS],
  };
  const url = `/collections/${slug}`;
  const title = `${seo.title} | Prahamya`;
  return {
    title: { absolute: title },
    description: seo.description,
    keywords: seo.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url,
      siteName: "Prahamya",
      title: seo.title,
      description: seo.description,
      images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: `${cat.name} sarees at Prahamya — authentic handwoven sarees with all-India shipping` }],
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: [DEFAULT_OG_IMAGE] },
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
  const path = `/collections/${slug}`;
  const seo = SEO[slug];
  const heading = `${cat.name} Sarees in Bangalore — Authentic Handwoven Edit`;
  const description = seo?.description ?? cat.description;
  const pageTitle = copy.title === "Shop for" && copy.accent === "the Bride" ? "Bridal Sarees" : `${cat.name} Sarees`;

  return (
    <>
      <JsonLd
        data={[
          {
            ...breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Shop All Sarees", path: "/shop" },
              { name: cat.name, path },
            ]),
            "@id": `${absoluteUrl(path)}#breadcrumb`,
          },
          {
            ...collectionPageSchema({
              name: heading,
              description,
              path,
              products,
              image: cat.image,
            }),
            about: [
              { "@type": "Thing", name: `${pageTitle} in Bangalore` },
              { "@type": "Thing", name: "Authentic handwoven sarees" },
            ],
          },
        ]}
      />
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
              <h2 className="mt-1.5 font-display text-[30px] text-wine md:text-[36px]">More authentic sarees, delivered across India</h2>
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
            <Link
              href="/best-sarees-in-bangalore"
              className="group flex items-center gap-2 border border-gold/60 bg-[#fbf4e8] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.15em] text-wine transition-all hover:border-wine hover:bg-wine hover:text-gold-pale"
            >
              Best Sarees in Bangalore
              <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
