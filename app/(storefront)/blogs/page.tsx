import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { getBlogPosts } from "@/lib/data";
import { cn, formatDate } from "@/lib/format";
import { DEFAULT_OG_IMAGE, absoluteUrl, breadcrumbSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

const BLOG_TITLE = "The Saree Journal — Style Guides, Weaving Heritage & Care";
const BLOG_DESCRIPTION =
  "Saree styling guides, drape tutorials, bridal trousseau checklists and weaver stories from Prahamya — your guide to authentic handwoven sarees in Bangalore and across India.";

export const metadata: Metadata = {
  title: { absolute: `${BLOG_TITLE} | Prahamya` },
  description: BLOG_DESCRIPTION,
  keywords: ["saree styling guide", "how to drape a saree", "bridal trousseau checklist", "Kanjivaram weaving story", "saree care tips", "authentic sarees Bangalore", "handloom sarees India"],
  alternates: { canonical: "/blogs" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/blogs",
    siteName: "Prahamya",
    title: `${BLOG_TITLE} | Prahamya`,
    description: BLOG_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "The Prahamya Journal — stories of weave, grace and gifting" }],
  },
  twitter: { card: "summary_large_image", title: BLOG_TITLE, description: BLOG_DESCRIPTION, images: [DEFAULT_OG_IMAGE] },
};

export default async function BlogsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const sp = await searchParams;
  const posts = await getBlogPosts();
  const categories = Array.from(new Set(posts.map((p) => p.category)));
  const active = sp.category && categories.includes(sp.category) ? sp.category : "";
  const filtered = active ? posts.filter((p) => p.category === active) : posts;
  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <>
      <JsonLd
        data={[
          {
            ...breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "The Journal", path: "/blogs" },
            ]),
            "@id": `${absoluteUrl("/blogs")}#breadcrumb`,
          },
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            "@id": `${absoluteUrl("/blogs")}#blog`,
            name: "The Prahamya Journal",
            description: BLOG_DESCRIPTION,
            url: absoluteUrl("/blogs"),
            inLanguage: "en-IN",
            publisher: { "@id": `${absoluteUrl("/")}#organization` },
            blogPost: posts.map((p) => ({
              "@type": "BlogPosting",
              headline: p.title,
              url: absoluteUrl(`/blogs/${p.slug}`),
              datePublished: p.published_at,
              author: { "@type": "Person", name: p.author },
              image: absoluteUrl(p.cover_image),
            })),
          },
        ]}
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#270811] py-14 text-[#f7ead7] md:py-20">
        <div className="absolute inset-y-0 right-0 hidden w-[48%] md:block">
          <Image src="/images/products/10317106.jpg" alt="Stack of handwoven silk sarees" fill priority sizes="50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#270811] via-[#270811]/70 to-[#270811]/20" />
        </div>
        <div className="shell relative">
          <p className="eyebrow flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-gold" /> The Prahamya Journal
          </p>
          <h1 className="mt-4 max-w-[720px] font-display text-[46px] leading-[0.98] text-[#fcf2e2] sm:text-[58px] lg:text-[68px]">
            Notes on weave, <em className="font-normal text-gold-light">grace &amp; gifting.</em>
          </h1>
          <p className="mt-5 max-w-[560px] text-[15px] font-light leading-[1.9] text-[#e9dccb]/85">
            Stories from the loom, styling wisdom from our atelier and little rituals for caring for the heirlooms you
            bring home.
          </p>
        </div>
        <div className="h-[3px] w-full bg-gradient-to-r from-gold/20 via-gold to-gold/20" />
      </section>

      <section className="bg-cream py-12 md:py-16">
        <div className="shell">
          {/* Category pills */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-[#e7dccb] pb-5">
            <Link
              href="/blogs"
              className={cn(
                "shrink-0 border px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.16em] transition-colors",
                !active ? "border-wine bg-wine text-gold-pale" : "border-[#d9ccba] bg-ivory text-[#5e4c48] hover:border-wine",
              )}
            >
              All Stories
            </Link>
            {categories.map((c) => (
              <Link
                key={c}
                href={`/blogs?category=${encodeURIComponent(c)}`}
                className={cn(
                  "shrink-0 border px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.16em] transition-colors",
                  active === c ? "border-wine bg-wine text-gold-pale" : "border-[#d9ccba] bg-ivory text-[#5e4c48] hover:border-wine",
                )}
              >
                {c}
              </Link>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="py-24 text-center">
              <BookOpen size={32} className="mx-auto text-gold" />
              <h2 className="mt-4 font-display text-[32px] text-wine">No stories in this chapter yet</h2>
              <Link href="/blogs" className="btn btn-wine mt-6">Read all stories</Link>
            </div>
          ) : (
            <>
              {/* Featured */}
              {featured && (
                <Reveal className="mt-10">
                  <Link href={`/blogs/${featured.slug}`} className="group grid overflow-hidden border border-[#e7dccb] bg-ivory lg:grid-cols-[1.15fr_0.85fr]">
                    <div className="relative aspect-[16/10] overflow-hidden bg-sand lg:aspect-auto lg:min-h-[420px]">
                      <Image
                        src={featured.cover_image}
                        alt={featured.title}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                      />
                      <span className="absolute left-5 top-5 bg-wine px-3 py-1.5 text-[9.5px] font-medium uppercase tracking-[0.18em] text-gold-pale">
                        Featured · {featured.category}
                      </span>
                    </div>
                    <div className="flex flex-col justify-center px-7 py-8 md:px-10 lg:px-11">
                      <p className="text-[10.5px] uppercase tracking-[0.16em] text-muted">
                        {formatDate(featured.published_at)} · {featured.read_time}
                      </p>
                      <h2 className="mt-3 font-display text-[32px] leading-[1.1] text-ink transition-colors group-hover:text-wine md:text-[38px]">
                        {featured.title}
                      </h2>
                      <p className="mt-4 text-[14.5px] leading-[1.85] text-muted">{featured.excerpt}</p>
                      <div className="mt-6 flex items-center gap-3 text-[11.5px] text-muted">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-wine font-display text-[17px] italic text-gold-pale">
                          {featured.author.charAt(0)}
                        </span>
                        <span>By <span className="font-medium text-ink">{featured.author}</span></span>
                      </div>
                      <span className="btn-link mt-7 self-start">Read the story <ArrowRight size={13} /></span>
                    </div>
                  </Link>
                </Reveal>
              )}

              {/* Grid */}
              {rest.length > 0 && (
                <div className="mt-10 grid gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((post, i) => (
                    <Reveal key={post.id} delay={i * 70}>
                      <Link href={`/blogs/${post.slug}`} className="group block">
                        <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                          <Image
                            src={post.cover_image}
                            alt={post.title}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                          />
                          <span className="absolute left-4 top-4 bg-ivory/95 px-3 py-1.5 text-[9.5px] font-medium uppercase tracking-[0.18em] text-wine">
                            {post.category}
                          </span>
                        </div>
                        <div className="pt-5">
                          <p className="text-[10.5px] uppercase tracking-[0.16em] text-muted">
                            {formatDate(post.published_at)} · {post.read_time}
                          </p>
                          <h3 className="mt-2 font-display text-[26px] leading-[1.16] text-ink transition-colors group-hover:text-wine">
                            {post.title}
                          </h3>
                          <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-[1.8] text-muted">{post.excerpt}</p>
                          <span className="btn-link mt-4 text-[10.5px]">Read the story <ArrowRight size={13} /></span>
                        </div>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
