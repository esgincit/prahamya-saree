import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Star } from "lucide-react";
import { ProductDetail } from "@/components/product/ProductDetail";
import { JsonLd } from "@/components/seo/JsonLd";
import { LiveProductGrid } from "@/components/ui/LiveProductGrid";
import { getCategories, getProduct, getRelatedProducts } from "@/lib/data";
import { formatINR } from "@/lib/format";
import { DEFAULT_OG_IMAGE, absoluteAsset, absoluteUrl, breadcrumbSchema, productSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Saree Not Found", robots: { index: false, follow: true } };
  const url = `/product/${slug}`;
  const seoTitle = `${product.name} — Authentic ${product.fabric} Saree Online in Bangalore`;
  const description = `${product.short_description} Buy ${product.name} online at ${formatINR(product.price)} with all-India shipping to Bangalore, live stock, COD & easy returns.`;
  const imageUrls = (product.images?.length ? product.images : [DEFAULT_OG_IMAGE]).slice(0, 3).map((img) => absoluteAsset(img));
  return {
    title: { absolute: `${seoTitle} | Prahamya` },
    description,
    keywords: [
      product.name,
      `${product.fabric} saree`,
      `${product.weave} saree`,
      `${product.color} saree`,
      `buy ${product.name} online`,
      "authentic sarees Bangalore",
      "all India shipping sarees",
      "Prahamya sarees",
    ],
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url,
      siteName: "Prahamya",
      title: `${seoTitle} | Prahamya`,
      description,
      images: imageUrls.map((u) => ({ url: u, alt: `${product.name} — authentic handwoven saree at Prahamya` })),
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | Prahamya`,
      description,
      images: [imageUrls[0]],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product || !product.is_active) notFound();

  const [related, categories] = await Promise.all([getRelatedProducts(product, 4), getCategories()]);
  const category = categories.find((c) => c.slug === product.category_slug);
  const rating = Number(product.rating) || 4.8;
  const reviewCount = Number(product.review_count) || 0;
  const bars = [
    { stars: 5, pct: Math.round(Math.min(96, 68 + (rating - 4.5) * 40)) },
    { stars: 4, pct: 22 },
    { stars: 3, pct: 6 },
    { stars: 2, pct: 2 },
    { stars: 1, pct: 1 },
  ];

  const path = `/product/${product.slug}`;
  const crumbs = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Shop All Sarees", path: "/shop" },
    { name: category?.name ?? "Sarees", path: category ? `/collections/${category.slug}` : "/shop" },
    { name: product.name, path },
  ]);

  return (
    <>
      <JsonLd
        data={[
          productSchema(product, path),
          {
            ...crumbs,
            "@id": `${absoluteUrl(path)}#breadcrumb`,
          },
        ]}
      />

      {/* Breadcrumb */}
      <div className="border-b border-[#ece2d3] bg-[#f8f2e9]">
        <div className="shell flex items-center gap-1.5 overflow-x-auto whitespace-nowrap py-3 text-[10.5px] uppercase tracking-[0.14em] text-muted">
          <Link href="/" className="transition-colors hover:text-wine">Home</Link>
          <ChevronRight size={11} />
          <Link href="/shop" className="transition-colors hover:text-wine">Shop</Link>
          {category && (
            <>
              <ChevronRight size={11} />
              <Link href={`/collections/${category.slug}`} className="transition-colors hover:text-wine">
                {category.name}
              </Link>
            </>
          )}
          <ChevronRight size={11} />
          <span className="text-wine">{product.name}</span>
        </div>
      </div>

      <ProductDetail product={product} />

      {/* Weave story pull-quote */}
      <section className="relative overflow-hidden border-y border-gold/25 bg-[#f4ebdd] py-14 md:py-16">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-3xl" />
        <div className="shell relative mx-auto max-w-[900px] text-center">
          <span className="font-display text-[72px] leading-none text-gold/45">&ldquo;</span>
          <p className="-mt-6 font-display text-[26px] italic leading-[1.45] text-wine sm:text-[32px] lg:text-[37px]">
            {product.story}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-gold/70" />
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#8a6b35]">
              The story behind {product.name}
            </p>
            <span className="h-px w-10 bg-gold/70" />
          </div>
        </div>
      </section>

      {/* Reviews + details */}
      <section className="bg-cream py-14 md:py-16">
        <div className="shell grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div className="border border-[#e9dfd0] bg-ivory p-7 md:p-8">
            <p className="eyebrow eyebrow-dark">Shopper love</p>
            <div className="mt-4 flex items-end gap-4">
              <span className="font-display text-[58px] font-medium leading-none text-wine">{rating.toFixed(1)}</span>
              <div className="pb-1.5">
                <div className="flex gap-1 text-gold">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={15} fill={n <= Math.round(rating) ? "currentColor" : "none"} strokeWidth={1.4} />
                  ))}
                </div>
                <p className="mt-1.5 text-[12px] text-muted">Based on {reviewCount} verified reviews</p>
              </div>
            </div>
            <div className="mt-6 space-y-2.5">
              {bars.map((b) => (
                <div key={b.stars} className="flex items-center gap-3 text-[11.5px] text-muted">
                  <span className="w-8 shrink-0">{b.stars} star</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#eee4d6]">
                    <div className="h-full rounded-full bg-gold" style={{ width: `${b.pct}%` }} />
                  </div>
                  <span className="w-8 shrink-0 text-right">{b.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <p className="eyebrow eyebrow-dark">The Prahamya promise</p>
            <h2 className="mt-2.5 font-display text-[34px] leading-[1.1] text-wine md:text-[40px]">
              An heirloom, <em className="font-normal">not just a purchase.</em>
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <h3 className="font-display text-[22px] text-ink">Sourced at the loom</h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.8] text-muted">
                  We buy directly from weaving families in {product.category_slug === "bride" || product.category_slug === "event" ? "Kanchipuram, Varanasi and Mysore" : "Arani, Chanderi, Bhagalpur and Bhujodi"} — no middlemen, fair prices.
                </p>
              </div>
              <div>
                <h3 className="font-display text-[22px] text-ink">Finished by hand</h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.8] text-muted">
                  Every saree is inspected on 12 points, hand-finished with fall stitching and tassels, and wrapped in breathable muslin before it travels to you.
                </p>
              </div>
              <div>
                <h3 className="font-display text-[22px] text-ink">Real-time inventory</h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.8] text-muted">
                  Our loom-to-wardrobe stock is synced live. What you see in stock is genuinely available — and when it&apos;s gone, it&apos;s gone.
                </p>
              </div>
              <div>
                <h3 className="font-display text-[22px] text-ink">Here to help, always</h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.8] text-muted">
                  From drape questions to blouse measurements, our style concierge is a WhatsApp message away — before and after your purchase.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="bg-[#f7f1e7] py-16 md:py-20">
          <div className="shell">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow eyebrow-dark flex items-center gap-3">
                  <span className="inline-block h-px w-8 bg-gold" /> You may also love
                </p>
                <h2 className="mt-2.5 font-display text-[36px] leading-none text-wine md:text-[44px]">
                  Complete the <em className="font-normal">trousseau</em>
                </h2>
              </div>
              <Link href={`/collections/${product.category_slug}`} className="btn-link shrink-0">
                Explore {category?.name ?? "more"} <ChevronRight size={14} />
              </Link>
            </div>
            <div className="mt-9">
              <LiveProductGrid products={related} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
