import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  MapPin,
  MessageCircle,
  RefreshCcw,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Video,
} from "lucide-react";
import { ProductTabs } from "@/components/home/ProductTabs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { getBlogPosts, getCategories, getProducts, getSettings, getTestimonials } from "@/lib/data";
import { formatDate } from "@/lib/format";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  SEO_KEYWORDS,
  SITE_NAME,
  SITE_URL,
  itemListSchema,
  organizationSchema,
  websiteSchema,
} from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Best Sarees in Bangalore | Authentic Handwoven Sarees Online | Prahamya" },
  description:
    "Looking for the best sarees in Bangalore? Shop authentic handwoven Kanjivaram, Banarasi, Chanderi & handloom cotton sarees with all-India shipping, live tracking, COD & easy returns.",
  keywords: SEO_KEYWORDS,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: SITE_NAME,
    title: "Prahamya — Best Authentic Sarees in Bangalore | All India Shipping",
    description: DEFAULT_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "Prahamya — The Best Sarees in Bangalore · Authentic handwoven sarees · All-India shipping" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Prahamya — Best Authentic Sarees in Bangalore | All India Shipping",
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

const MARQUEE = [
  "Handloom Certified Weaves",
  "Sourced Directly from Master Weavers",
  "Complimentary Shipping Above ₹2,999",
  "Easy 7-Day Returns",
  "Silk Mark Assured",
  "Worldwide Gifting",
];

const WEAVES = [
  { title: "Kanjivaram", sub: "Temple-town pure zari silks", image: "/images/products/29049358.jpg", href: "/shop?q=Kanjivaram" },
  { title: "Banarasi", sub: "Regal brocades from Varanasi", image: "/images/products/38890438.jpg", href: "/shop?q=Banarasi" },
  { title: "Handloom Cottons", sub: "Breathable weaves for every day", image: "/images/products/35108774.jpg", href: "/shop?q=Cotton" },
  { title: "Fluid Silks", sub: "Mysore, organza & georgette", image: "/images/products/33703566.jpg", href: "/shop?q=Silk" },
];

export default async function HomePage() {
  const [settings, categories, products, posts, testimonials] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts({ limit: 100 }),
    getBlogPosts(),
    getTestimonials(),
  ]);

  const hero = settings.hero;
  const bride = settings.editorial_bride;
  const gift = settings.editorial_gift;
  const titleLines = hero.title.split("\n");
  const brideLines = bride.title.split("\n");
  const waNumber = (settings.contact.whatsapp || "").replace(/\D/g, "");
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent("Namaste Prahamya! I'd like a styling consultation.")}`;
  const recentPosts = posts.slice(0, 3);
  const homeTestimonials = testimonials.slice(0, 3);
  const featuredSeo = [...products]
    .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || b.rating - a.rating)
    .slice(0, 8);

  return (
    <>
      <JsonLd
        data={[
          organizationSchema(settings),
          websiteSchema(),
          {
            ...itemListSchema({
              name: "Best Sarees in Bangalore — Authentic Handwoven Sarees with All-India Shipping",
              description: DEFAULT_DESCRIPTION,
              products: featuredSeo,
              path: "/",
            }),
            "@id": `${SITE_URL}/#featured-sarees`,
          },
        ]}
      />

      {/* ─────────────── HERO ─────────────── */}
      <section className="paper-texture relative overflow-hidden">
        <div className="pointer-events-none absolute -left-40 top-10 h-[480px] w-[480px] rounded-full bg-[#e9c98e]/20 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-1/2 h-[520px] w-[520px] -translate-y-1/2 rounded-full bg-[#8f1d35]/10 blur-3xl" />

        <div className="shell relative grid items-center gap-12 pb-16 pt-10 md:pb-20 md:pt-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14 lg:pb-24 lg:pt-16">
          {/* Copy */}
          <div className="relative z-10 text-center lg:text-left">
            <p className="eyebrow eyebrow-dark inline-flex items-center gap-3">
              <span className="hidden h-px w-9 bg-gold sm:inline-block" />
              {hero.eyebrow}
              <span className="hidden h-px w-9 bg-gold sm:inline-block" />
            </p>
            <h1 className="mt-5 font-display text-[50px] font-medium leading-[0.95] tracking-[-0.02em] text-[#2a0a14] sm:text-[66px] lg:text-[76px] xl:text-[92px]">
              {titleLines.map((line, i) => (
                <span key={i} className="block">
                  {i === 0 ? (
                    line
                  ) : (
                    <em className="font-normal italic text-wine">{line}</em>
                  )}
                </span>
              ))}
            </h1>

            <div className="mt-6 flex items-center justify-center gap-3 lg:justify-start">
              <span className="h-px w-12 bg-gold/70" />
              <Sparkles size={13} className="text-gold" />
              <span className="h-px w-12 bg-gold/70" />
            </div>

            <p className="mx-auto mt-5 max-w-[560px] text-[15px] font-light leading-[1.9] text-[#5a4946] lg:mx-0 lg:text-[16px]">
              {hero.subtitle}
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link href={hero.primary_link} className="btn btn-wine min-w-[210px]">
                {hero.primary_label} <ArrowRight size={14} />
              </Link>
              <Link href={hero.secondary_link} className="btn btn-outline min-w-[210px]">
                {hero.secondary_label}
              </Link>
            </div>

            {/* Trust row */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-4 border-t border-[#e3d6c2] pt-6 lg:justify-start">
              <div>
                <div className="flex items-center gap-1 text-gold">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={12} fill="currentColor" strokeWidth={0} />
                  ))}
                  <span className="ml-1.5 text-[12px] font-medium text-ink">4.9 / 5</span>
                </div>
                <p className="mt-1 text-[11px] tracking-wide text-muted">Loved by 2,400+ saree lovers</p>
              </div>
              <span className="hidden h-9 w-px bg-[#e3d6c2] sm:block" />
              <div>
                <p className="font-display text-[25px] font-medium leading-none text-wine">12,000+</p>
                <p className="mt-1 text-[11px] tracking-wide text-muted">Heirlooms delivered worldwide</p>
              </div>
              <span className="hidden h-9 w-px bg-[#e3d6c2] sm:block" />
              <div>
                <p className="font-display text-[25px] font-medium leading-none text-wine">180+</p>
                <p className="mt-1 text-[11px] tracking-wide text-muted">Weaver families supported</p>
              </div>
            </div>
          </div>

          {/* Image */}
          <div className="relative mx-auto w-full max-w-[520px] lg:mr-2">
            <div className="arch-mask pointer-events-none absolute -inset-x-3 -top-3 bottom-3 border border-gold/55 md:-inset-x-4 md:-top-4" />
            <div className="arch-mask relative aspect-[4/5] overflow-hidden bg-sand shadow-[0_35px_80px_-30px_rgba(58,11,24,0.55)]">
              <Image
                src={hero.image}
                alt="Bride in a handwoven silk saree under a temple arch"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 46vw"
                className="object-cover object-[center_28%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#260810]/45 via-transparent to-transparent" />
              <div className="absolute bottom-6 right-5 max-w-[180px] text-right sm:max-w-[210px]">
                <p className="font-display text-[19px] italic leading-tight text-gold-pale drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)] sm:text-[21px]">
                  The Kanjivaram Edit
                  <span className="mt-0.5 block text-[11px] font-sans not-italic uppercase tracking-[0.18em] text-gold-light/90">
                    Handwoven in Kanchipuram
                  </span>
                </p>
              </div>
            </div>

            {/* Circular seal */}
            <div className="absolute -left-2 top-6 z-10 flex h-[92px] w-[92px] -rotate-6 flex-col items-center justify-center rounded-full border border-gold/70 bg-[#fbf7f0] text-center shadow-[0_12px_30px_-10px_rgba(58,11,24,0.4)] md:-left-8 md:h-[108px] md:w-[108px]">
              <span className="absolute inset-[6px] rounded-full border border-dashed border-gold/60" />
              <BadgeCheck size={18} className="text-gold" strokeWidth={1.6} />
              <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.2em] text-wine">Silk Mark</span>
              <span className="text-[7.5px] uppercase tracking-[0.16em] text-muted">Certified Weave</span>
            </div>

            {/* Floating note */}
            <div className="absolute -bottom-7 left-2 z-10 max-w-[270px] border border-gold/35 bg-ivory/95 px-5 py-4 shadow-[0_18px_45px_-18px_rgba(58,11,24,0.5)] backdrop-blur-sm sm:-left-6 md:max-w-[300px] md:px-6 md:py-5">
              <span className="absolute left-0 top-0 h-full w-[3px] bg-gradient-to-b from-gold-light via-gold to-gold/40" />
              <p className="whitespace-pre-line font-display text-[20px] leading-[1.25] text-wine md:text-[22px]">
                {hero.note_title}
              </p>
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted">{hero.note_text}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── MARQUEE / VALUES ─────────────── */}
      <div className="overflow-hidden border-y border-gold/25 bg-[#3a0b18] py-3.5 text-gold-pale">
        <div className="flex w-max animate-marquee items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center" aria-hidden={dup === 1}>
              {MARQUEE.map((text) => (
                <span key={text + dup} className="flex items-center">
                  <span className="px-7 text-[10.5px] font-medium uppercase tracking-[0.24em] text-gold-pale/90">
                    {text}
                  </span>
                  <span className="text-gold/70">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ─────────────── SHOP BY OCCASION ─────────────── */}
      <section className="relative bg-[#f7f1e7] py-16 md:py-24">
        <div className="shell">
          <Reveal className="mx-auto max-w-[680px] text-center">
            <p className="eyebrow eyebrow-dark">Curated for every chapter</p>
            <h2 className="mt-3 font-display text-[38px] leading-[1.05] text-wine md:text-[52px]">
              Shop by <em className="font-normal">occasion</em>
            </h2>
            <p className="mt-4 text-[14.5px] leading-relaxed text-muted">
              From boardroom to mandap, first Diwali to golden jubilee — find the weave that belongs to your moment.
            </p>
          </Reveal>

          <div className="mt-11 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
            {categories.map((cat, idx) => (
              <Reveal
                key={cat.slug}
                delay={idx * 70}
                className={`${idx === categories.length - 1 ? "col-span-2 md:col-span-1" : ""}`}
              >
                <Link href={`/collections/${cat.slug}`} className="group block">
                  <div
                    className={`relative overflow-hidden rounded-t-[170px] rounded-b-[3px] bg-sand ${
                      idx === categories.length - 1 ? "aspect-[16/11] md:aspect-[3/4.35]" : "aspect-[3/4.35]"
                    }`}
                  >
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 768px) 50vw, 20vw"
                      className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1d060c]/90 via-[#1d060c]/20 to-transparent" />
                    <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 top-10 rounded-t-[150px] border border-gold-pale/35 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                    <span className="absolute left-1/2 top-5 -translate-x-1/2 font-display text-[13px] italic tracking-widest text-gold-pale/85">
                      N° {String(idx + 1).padStart(2, "0")}
                    </span>

                    <div className="absolute inset-x-0 bottom-0 p-4 text-center md:p-5">
                      <p className="text-[8.5px] font-medium uppercase tracking-[0.22em] text-gold-light">
                        {cat.tagline}
                      </p>
                      <h3 className="mt-1.5 font-display text-[25px] leading-tight text-[#fdf5e7] md:text-[27px]">
                        {cat.name}
                      </h3>
                      <span className="mt-3 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-gold-pale transition-all duration-300 group-hover:gap-3.5 group-hover:text-gold-light">
                        Explore <ArrowRight size={12} />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── NEW ARRIVALS / TABS ─────────────── */}
      <ProductTabs products={products} categories={categories} />

      {/* ─────────────── BRIDAL EDITORIAL ─────────────── */}
      <section className="wine-texture relative overflow-hidden py-16 text-[#f5ead8] md:py-24">
        <div className="pointer-events-none absolute left-1/2 top-0 h-px w-[80%] -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
        <div className="shell grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto max-w-[470px]">
              <div className="pointer-events-none absolute -inset-3 border border-gold/35 md:-inset-4" />
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src={bride.image}
                  alt="Prahamya bridal Kanjivaram"
                  fill
                  sizes="(max-width: 1024px) 90vw, 40vw"
                  className="object-cover object-[center_20%] transition-transform duration-[1400ms] hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1e050b]/60 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3">
                  <p className="font-display text-[20px] italic text-gold-pale">
                    The Rani Bhava Kanjivaram
                  </p>
                  <Link
                    href="/product/rani-bhava-bridal-kanjivaram"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-pale/60 text-gold-pale transition-colors hover:bg-gold hover:text-[#260810]"
                    aria-label="View Rani Bhava Bridal Kanjivaram"
                  >
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              </div>
              <div className="absolute -right-2 -top-4 hidden border border-gold/50 bg-[#260810] px-4 py-2.5 text-center md:block lg:-right-8">
                <p className="text-[8.5px] uppercase tracking-[0.2em] text-gold">48 days on the loom</p>
                <p className="font-display text-[17px] italic text-gold-pale">Pure zari · Silk Mark</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-7">
            <p className="eyebrow">{bride.eyebrow}</p>
            <h2 className="mt-4 font-display text-[40px] leading-[1.02] text-[#fcf2e1] sm:text-[52px] lg:text-[60px]">
              {brideLines.map((line, i) => (
                <span key={i} className="block">
                  {i === 0 ? line : <em className="font-normal text-gold-light">{line}</em>}
                </span>
              ))}
            </h2>
            <p className="mt-6 max-w-[570px] text-[15px] font-light leading-[1.95] text-[#eadbc8]/85">{bride.text}</p>

            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {[
                "Private in-studio or video consultation",
                "Trousseau curation across all ceremonies",
                "Complimentary blouse & drape guidance",
                "Hand-finished falls, tassels & packaging",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-[13.5px] text-[#f0e2cf]/90">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold">
                    <Check size={10} strokeWidth={2.5} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href={bride.cta_link} className="btn btn-gold">
                {bride.cta_label} <ArrowRight size={14} />
              </Link>
              <Link href="/expert" className="btn btn-outline-light">
                <CalendarDays size={14} /> Book a Bridal Consultation
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─────────────── SHOP BY WEAVE ─────────────── */}
      <section className="bg-cream py-16 md:py-24">
        <div className="shell">
          <Reveal className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow eyebrow-dark flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-gold" /> The weave library
              </p>
              <h2 className="mt-3 font-display text-[38px] leading-[1.05] text-wine md:text-[50px]">
                Find your <em className="font-normal">signature weave</em>
              </h2>
            </div>
            <p className="max-w-[420px] text-[13.5px] leading-relaxed text-muted">
              Every region of India weaves a different story. Begin with the one that speaks to you.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
            {WEAVES.map((w, i) => (
              <Reveal key={w.title} delay={i * 80}>
                <Link href={w.href} className="group relative block aspect-[3/4] overflow-hidden bg-sand">
                  <Image
                    src={w.image}
                    alt={w.title}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1c060c]/85 via-[#1c060c]/15 to-transparent transition-opacity group-hover:from-[#1c060c]/92" />
                  <div className="absolute inset-x-4 bottom-5 text-center">
                    <h3 className="font-display text-[27px] leading-none text-[#fbf2e2] md:text-[31px]">{w.title}</h3>
                    <p className="mt-1.5 text-[10.5px] uppercase tracking-[0.18em] text-gold-light/90">{w.sub}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-gold-pale opacity-80 transition-all group-hover:gap-3 group-hover:opacity-100">
                      Shop weave <ArrowRight size={12} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── GIFTING EDITORIAL ─────────────── */}
      <section className="relative overflow-hidden bg-[#f3e6da] py-16 md:py-24">
        <div className="shell">
          <div className="grid overflow-hidden border border-gold/30 shadow-[0_30px_70px_-40px_rgba(58,11,24,0.55)] lg:grid-cols-2">
            <Reveal className="relative flex flex-col justify-center bg-[#fbf5ec] px-7 py-12 sm:px-12 md:py-16 lg:px-14">
              <div className="pointer-events-none absolute right-6 top-6 h-24 w-24 rounded-full border border-gold/25" />
              <div className="pointer-events-none absolute right-10 top-10 h-16 w-16 rounded-full border border-dashed border-gold/35" />
              <p className="eyebrow eyebrow-dark">{gift.eyebrow}</p>
              <h2 className="mt-4 whitespace-pre-line font-display text-[40px] leading-[1.03] text-wine md:text-[50px]">
                {gift.title.split("\n").map((line, i) => (
                  <span key={i} className="block">
                    {i === 0 ? line : <em className="font-normal text-[#9a6b2d]">{line}</em>}
                  </span>
                ))}
              </h2>
              <p className="mt-5 max-w-[470px] text-[14.5px] leading-[1.9] text-[#5d4c48]">{gift.text}</p>

              <div className="mt-7 flex flex-wrap gap-2">
                {["Muslin wrap", "Handwritten note", "Reusable trunk", "Discreet invoicing"].map((tag) => (
                  <span
                    key={tag}
                    className="border border-[#d8c7ad] bg-cream px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#6e542c]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-9">
                <Link href={gift.cta_link} className="btn btn-wine">
                  {gift.cta_label} <ArrowRight size={14} />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={100} className="relative min-h-[340px] lg:min-h-[560px]">
              <Image
                src={gift.image}
                alt="Heirloom sarees wrapped for gifting"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#260810]/35 via-transparent to-transparent" />
              <div className="absolute right-6 top-6 rounded-sm border border-gold/40 bg-[#260810]/80 px-4 py-2.5 text-right backdrop-blur-sm">
                <p className="text-[8.5px] uppercase tracking-[0.2em] text-gold-light">Complimentary</p>
                <p className="font-display text-[18px] italic text-gold-pale">Gift wrapping & note</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ─────────────── TALK TO AN EXPERT ─────────────── */}
      <section className="paper-texture relative overflow-hidden py-16 md:py-24">
        <div className="shell grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="relative mx-auto w-full max-w-[500px] lg:col-span-5">
            <div className="relative aspect-[4/5] w-[82%] overflow-hidden rounded-t-[180px] rounded-b-[3px]">
              <Image
                src="/images/products/28943572.jpg"
                alt="Prahamya style expert at a handloom market"
                fill
                sizes="(max-width: 1024px) 80vw, 36vw"
                className="object-cover"
              />
            </div>
            <div className="absolute bottom-6 right-0 w-[46%] overflow-hidden rounded-t-[110px] rounded-b-[3px] border-4 border-cream shadow-xl">
              <div className="relative aspect-[3/4]">
                <Image
                  src="/images/products/33703566.jpg"
                  alt="Handwoven silk detail"
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="absolute left-0 top-8 -rotate-3 border border-gold/45 bg-ivory px-4 py-3 shadow-lg">
              <p className="font-display text-[22px] italic leading-none text-wine">1,200+</p>
              <p className="mt-1 text-[8.5px] uppercase tracking-[0.18em] text-muted">Styling sessions hosted</p>
            </div>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-7">
            <p className="eyebrow eyebrow-dark flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-gold" /> Prahamya Styling Concierge
            </p>
            <h2 className="mt-3 font-display text-[38px] leading-[1.04] text-wine md:text-[52px]">
              Not sure which saree is yours?{" "}
              <em className="font-normal">Let&apos;s find it together.</em>
            </h2>
            <p className="mt-5 max-w-[580px] text-[15px] leading-[1.9] text-[#5c4a46]">
              Tell us about the occasion, your colours, your budget and your timeline. Our style experts will curate a
              personal edit, arrange fabric close-ups on video and guide you on blouse, drape and jewellery — all from
              the comfort of your home.
            </p>

            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              {[
                { icon: Video, title: "Video or in-studio", text: "20-minute complimentary consultation" },
                { icon: Scissors, title: "Drape & blouse advice", text: "Tailored to your body & occasion" },
                { icon: ShieldCheck, title: "No obligation", text: "Honest guidance, zero pressure" },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="border-l border-gold/50 pl-4">
                  <Icon size={19} className="text-gold" strokeWidth={1.5} />
                  <p className="mt-2.5 text-[12px] font-medium uppercase tracking-[0.12em] text-wine">{title}</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-muted">{text}</p>
                </div>
              ))}
            </div>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/expert" className="btn btn-wine">
                <CalendarDays size={14} /> Talk to our Expert
              </Link>
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <MessageCircle size={15} /> Chat on WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─────────────── TESTIMONIALS ─────────────── */}
      <section className="relative overflow-hidden bg-[#f6eee3] py-16 md:py-24">
        <div className="shell">
          <Reveal className="mx-auto max-w-[640px] text-center">
            <p className="eyebrow eyebrow-dark">From our saree circle</p>
            <h2 className="mt-3 font-display text-[38px] leading-[1.05] text-wine md:text-[50px]">
              Draped in <em className="font-normal">their words</em>
            </h2>
            <div className="mt-5 flex items-center justify-center gap-1.5 text-gold">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} size={14} fill="currentColor" strokeWidth={0} />
              ))}
              <span className="ml-2 text-[12px] tracking-wide text-muted">4.9 average from 2,400+ verified reviews</span>
            </div>
          </Reveal>

          <div className="mt-11 grid gap-5 md:grid-cols-3">
            {homeTestimonials.map((t, i) => (
              <Reveal key={t.id} delay={i * 90}>
                <figure className="relative flex h-full flex-col border border-[#e8dccb] bg-ivory px-7 pb-8 pt-9 shadow-[0_18px_40px_-32px_rgba(58,11,24,0.5)]">
                  <span className="absolute -top-4 left-7 flex h-9 w-9 items-center justify-center rounded-full bg-wine font-display text-[34px] leading-none text-gold-pale">
                    &ldquo;
                  </span>
                  <div className="flex gap-1 text-gold">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} size={12} fill="currentColor" strokeWidth={0} />
                    ))}
                  </div>
                  <blockquote className="mt-4 flex-1 font-display text-[21px] italic leading-[1.5] text-[#3b2b2a]">
                    {t.quote}
                  </blockquote>
                  <figcaption className="mt-7 border-t border-[#eee3d3] pt-4">
                    <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-wine">
                      {t.name} <span className="font-normal text-muted">· {t.city}</span>
                    </p>
                    <p className="mt-1 text-[11px] italic text-muted">Purchased: {t.product}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── JOURNAL ─────────────── */}
      <section className="bg-cream py-16 md:py-24">
        <div className="shell">
          <Reveal className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow eyebrow-dark flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-gold" /> The Prahamya Journal
              </p>
              <h2 className="mt-3 font-display text-[38px] leading-[1.05] text-wine md:text-[50px]">
                Notes on weave, <em className="font-normal">grace & gifting</em>
              </h2>
            </div>
            <Link href="/blogs" className="btn-link shrink-0">
              Read all stories <ArrowRight size={14} />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6 lg:gap-8">
            {recentPosts.map((post, i) => (
              <Reveal key={post.id} delay={i * 90}>
                <Link href={`/blogs/${post.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                    <Image
                      src={post.cover_image}
                      alt={post.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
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
                    <h3 className="mt-2 font-display text-[25px] leading-[1.18] text-ink transition-colors group-hover:text-wine">
                      {post.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-relaxed text-muted">{post.excerpt}</p>
                    <span className="btn-link mt-4 text-[10.5px]">
                      Read the story <ArrowRight size={13} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── SEO: BEST SAREES IN BANGALORE · ALL-INDIA SHIPPING ─────────────── */}
      <section className="relative overflow-hidden border-t border-gold/25 bg-[#f4ebdd] py-14 md:py-20">
        <div className="pointer-events-none absolute -right-24 top-0 h-[360px] w-[360px] rounded-full bg-gold/10 blur-3xl" />
        <div className="shell relative grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow eyebrow-dark flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-gold" /> Authentic Sarees · Bangalore &amp; All India Shipping
            </p>
            <h2 className="mt-3 font-display text-[36px] leading-[1.04] text-wine md:text-[46px]">
              Searching for the <em className="font-normal">best sarees in Bangalore?</em>
            </h2>
            <p className="mt-4 max-w-[600px] text-[14.5px] leading-[1.9] text-[#5c4a46]">
              Prahamya brings you <strong className="font-medium text-ink">authentic handwoven sarees</strong> — pure zari
              Kanjivarams, Banarasi katans, Chanderis and breathable handloom cottons — sourced directly from master
              weavers and delivered to <strong className="font-medium text-ink">Bangalore and every pincode across India</strong>.
              Every saree is Silk Mark or handloom certified, hand-finished in our atelier, and backed by live order
              tracking, easy 7-day returns and Cash on Delivery.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {["All-India Shipping", "Bangalore Delivery in 4–6 Days", "COD Available", "Free Shipping Above ₹2,999", "7-Day Returns"].map((tag) => (
                <span key={tag} className="inline-flex items-center gap-1.5 border border-[#dccbb0] bg-ivory px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#6e542c]">
                  <Check size={11} className="text-gold" /> {tag}
                </span>
              ))}
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/best-sarees-in-bangalore" className="btn btn-wine">
                Explore Sarees in Bangalore <ArrowRight size={14} />
              </Link>
              <Link href="/shop" className="btn btn-outline">
                Shop All Sarees
              </Link>
            </div>

            <p className="mt-5 text-[12px] leading-relaxed text-muted">
              Popular searches:{" "}
              <Link href="/shop?q=Kanjivaram" className="text-wine underline decoration-gold underline-offset-4">Kanjivaram sarees online</Link>{" · "}
              <Link href="/collections/bride" className="text-wine underline decoration-gold underline-offset-4">bridal sarees in Bangalore</Link>{" · "}
              <Link href="/collections/daily-wear" className="text-wine underline decoration-gold underline-offset-4">handloom cotton sarees</Link>{" · "}
              <Link href="/collections/gifting" className="text-wine underline decoration-gold underline-offset-4">saree gifting</Link>
            </p>
          </Reveal>

          <Reveal delay={100}>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: MapPin, title: "Bangalore delivery", text: "Hand-finished in 2–3 days and delivered to Bangalore in 4–6 working days." },
                { icon: Truck, title: "All-India shipping", text: "Insured, tracked delivery to every serviceable pincode across India." },
                { icon: BadgeCheck, title: "100% authentic sarees", text: "Silk Mark certified silks and handloom-certified weaves, direct from the loom." },
                { icon: Sparkles, title: "Free styling consultation", text: "Video or WhatsApp help choosing your saree, blouse and drape." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="border border-[#e3d6c2] bg-ivory/80 p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-[#f8f1e6] text-gold">
                    <Icon size={18} strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-3.5 font-display text-[22px] leading-none text-wine">{title}</h3>
                  <p className="mt-2 text-[12.5px] leading-[1.75] text-muted">{text}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─────────────── ASSURANCE STRIP ─────────────── */}
      <section className="border-t border-[#e7dccb] bg-[#fbf7f0] py-10">
        <div className="shell grid grid-cols-2 gap-6 md:grid-cols-4">
          {[
            { icon: BadgeCheck, title: "Authenticity assured", text: "Silk Mark & handloom certified" },
            { icon: Truck, title: "Insured worldwide shipping", text: "Complimentary above ₹2,999" },
            { icon: RefreshCcw, title: "Easy 7-day returns", text: "No questions, no hassle" },
            { icon: ShieldCheck, title: "Secure checkout", text: "UPI, cards & cash on delivery" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-[#f6efe4] text-gold">
                <Icon size={19} strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-wine">{title}</p>
                <p className="mt-1 text-[12px] text-muted">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
