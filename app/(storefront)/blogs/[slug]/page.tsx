import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Clock, Sparkles } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { getBlogPost, getBlogPosts } from "@/lib/data";
import { formatDate, renderArticle } from "@/lib/format";
import { DEFAULT_OG_IMAGE, absoluteAsset, absoluteUrl, articleSchema, breadcrumbSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) return { title: "Story Not Found", robots: { index: false, follow: true } };
  const url = `/blogs/${slug}`;
  const title = `${post.title} | Prahamya Journal`;
  return {
    title: { absolute: title },
    description: post.excerpt,
    keywords: [post.title, post.category, "saree guide", "authentic sarees Bangalore", "handwoven sarees India", "Prahamya journal"],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "en_IN",
      url,
      siteName: "Prahamya",
      title,
      description: post.excerpt,
      publishedTime: post.published_at,
      modifiedTime: post.updated_at || post.published_at,
      authors: [post.author],
      section: post.category,
      images: [{ url: absoluteAsset(post.cover_image || DEFAULT_OG_IMAGE), alt: post.title }],
    },
    twitter: { card: "summary_large_image", title, description: post.excerpt, images: [absoluteAsset(post.cover_image || DEFAULT_OG_IMAGE)] },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post || !post.is_published) notFound();
  const all = await getBlogPosts();
  const related = all.filter((p) => p.id !== post.id && p.is_published).slice(0, 3);
  const html = renderArticle(post.content);
  const path = `/blogs/${slug}`;

  return (
    <article className="bg-cream pb-20">
      <JsonLd
        data={[
          articleSchema(post, path),
          {
            ...breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "The Journal", path: "/blogs" },
              { name: post.title, path },
            ]),
            "@id": `${absoluteUrl(path)}#breadcrumb`,
          },
        ]}
      />
      {/* Header */}
      <header className="paper-texture relative overflow-hidden border-b border-[#eadfce] pb-10 pt-10 md:pb-12 md:pt-14">
        <div className="shell mx-auto max-w-[880px] text-center">
          <Link href="/blogs" className="inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted transition-colors hover:text-wine">
            <ArrowLeft size={13} /> Back to the Journal
          </Link>
          <div className="mt-6">
            <span className="inline-flex items-center gap-2 border border-gold/50 bg-[#fbf5ea] px-3.5 py-1.5 text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#7c5b22]">
              <Sparkles size={11} /> {post.category}
            </span>
          </div>
          <h1 className="mx-auto mt-4 max-w-[820px] font-display text-[40px] leading-[1.04] text-[#2a0a14] sm:text-[50px] lg:text-[60px]">
            {post.title}
          </h1>
          <p className="mx-auto mt-5 max-w-[650px] text-[15.5px] leading-[1.85] text-[#5c4a46]">{post.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11.5px] uppercase tracking-[0.12em] text-muted">
            <span className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-wine font-display text-[15px] normal-case italic text-gold-pale">
                {post.author.charAt(0)}
              </span>
              <span className="normal-case tracking-normal text-ink">{post.author}</span>
            </span>
            <span className="hidden h-3 w-px bg-[#d9ccba] sm:block" />
            <span className="flex items-center gap-1.5"><CalendarDays size={13} className="text-gold" /> {formatDate(post.published_at)}</span>
            <span className="hidden h-3 w-px bg-[#d9ccba] sm:block" />
            <span className="flex items-center gap-1.5"><Clock size={13} className="text-gold" /> {post.read_time}</span>
          </div>
        </div>
      </header>

      {/* Cover */}
      <div className="shell mx-auto max-w-[1080px]">
        <div className="relative -mt-0 aspect-[16/9] overflow-hidden bg-sand shadow-[0_30px_70px_-45px_rgba(58,11,24,0.55)] md:mt-0">
          <Image src={post.cover_image} alt={post.title} fill priority sizes="(max-width: 1080px) 100vw, 1080px" className="object-cover" />
        </div>
      </div>

      {/* Body */}
      <div className="shell mx-auto mt-10 max-w-[780px] md:mt-14">
        <div className="article-prose" dangerouslySetInnerHTML={{ __html: html }} />

        {/* Author / CTA */}
        <div className="mt-12 flex flex-col items-start justify-between gap-5 border-y border-[#e7dccb] py-7 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-wine font-display text-[24px] italic text-gold-pale">
              {post.author.charAt(0)}
            </span>
            <div>
              <p className="text-[9.5px] uppercase tracking-[0.18em] text-muted">Written by</p>
              <p className="font-display text-[22px] leading-tight text-ink">{post.author}</p>
              <p className="text-[11.5px] text-muted">The Prahamya Journal · {post.category}</p>
            </div>
          </div>
          <Link href="/shop" className="btn btn-wine">
            Explore the Collection <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="shell mx-auto mt-14 max-w-[1160px] border-t border-[#e7dccb] pt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow eyebrow-dark">Continue reading</p>
              <h2 className="mt-2 font-display text-[34px] leading-none text-wine md:text-[40px]">More from the Journal</h2>
            </div>
            <Link href="/blogs" className="btn-link hidden shrink-0 sm:inline-flex">All stories <ArrowRight size={13} /></Link>
          </div>
          <div className="mt-8 grid gap-7 sm:grid-cols-3">
            {related.map((p) => (
              <Link key={p.id} href={`/blogs/${p.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                  <Image src={p.cover_image} alt={p.title} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover transition-transform duration-[1100ms] group-hover:scale-105" />
                  <span className="absolute left-3.5 top-3.5 bg-ivory/95 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.16em] text-wine">{p.category}</span>
                </div>
                <p className="mt-3.5 text-[10.5px] uppercase tracking-[0.14em] text-muted">{formatDate(p.published_at)} · {p.read_time}</p>
                <h3 className="mt-1.5 font-display text-[23px] leading-[1.18] text-ink transition-colors group-hover:text-wine">{p.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
