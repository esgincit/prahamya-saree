import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock,
  MapPin,
  Package,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { LiveProductGrid } from "@/components/ui/LiveProductGrid";
import { Reveal } from "@/components/ui/Reveal";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import {
  DEFAULT_OG_IMAGE,
  SEO_KEYWORDS,
  absoluteUrl,
  breadcrumbSchema,
  faqSchema,
  itemListSchema,
  organizationSchema,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const PAGE_PATH = "/best-sarees-in-bangalore";
const PAGE_TITLE = "Best Sarees in Bangalore — Authentic Handwoven Sarees, All India Shipping";
const PAGE_DESCRIPTION =
  "Looking for the best sarees in Bangalore? Buy authentic handwoven Kanjivaram, Banarasi, Chanderi and handloom cotton sarees online at Prahamya with all-India shipping, live tracking, COD and easy 7-day returns.";

export const metadata: Metadata = {
  title: { absolute: `${PAGE_TITLE} | Prahamya` },
  description: PAGE_DESCRIPTION,
  keywords: [
    ...SEO_KEYWORDS,
    "best saree shop in Bangalore online",
    "buy authentic sarees Bangalore",
    "designer sarees Bangalore",
    "silk sarees Bangalore",
    "sarees online India shipping",
    "handloom sarees Bangalore",
  ],
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: PAGE_PATH,
    siteName: "Prahamya",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Prahamya — The Best Sarees in Bangalore · Authentic handwoven sarees · All-India shipping",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

const FAQS = [
  {
    q: "Where can I buy the best sarees in Bangalore?",
    a: "Prahamya is an online destination for authentic handwoven sarees, delivering to Bangalore and every state in India. You can shop Kanjivaram, Banarasi, Chanderi, tissue, organza and handloom cotton sarees online with live stock, Silk Mark assurance and tracked delivery to your door.",
  },
  {
    q: "Do you ship sarees across all of India?",
    a: "Yes. Every Prahamya order ships across India with insured, tracked delivery. Orders are hand-finished in our atelier within 2–3 working days and typically reach Bangalore in 4–6 working days; other pincodes depend on location. Shipping is complimentary on orders above ₹2,999 and Cash on Delivery is available on most serviceable pincodes.",
  },
  {
    q: "Are Prahamya sarees authentic and handwoven?",
    a: "Yes. We source directly from weaving clusters including Kanchipuram, Arani, Varanasi, Chanderi and Bhagalpur. Pure silk sarees carry Silk Mark certification and every saree is inspected on 12 quality points before dispatch. We never pass off synthetic fabric as pure silk.",
  },
  {
    q: "What are the best sarees for a Bangalore bride?",
    a: "For weddings and receptions in Bangalore, our bridal stylists recommend a pure zari Kanjivaram or Banarasi katan in red, crimson or gold for the muhurtham, a tissue or organza saree for the reception, and a lightweight georgette or Chanderi for sangeet and haldi. Book a free styling consultation and we will curate a trousseau to your ceremonies and budget.",
  },
  {
    q: "How long does saree delivery to Bangalore take?",
    a: "Each saree is hand-finished — fall stitching, tassels and final press — and quality-checked within 2–3 working days. Delivery to Bangalore usually takes another 4–6 working days, so most orders arrive within a week. You can follow every step on your live order tracking page.",
  },
  {
    q: "Is Cash on Delivery available in Bangalore and across India?",
    a: "Yes, Cash on Delivery is available on most serviceable pincodes in Bangalore and across India. You can also pay online via UPI, cards or net banking — our concierge shares a secure payment link after you place the order.",
  },
];

const BANGALORE_AREAS = [
  "Whitefield",
  "Indiranagar",
  "Koramangala",
  "HSR Layout",
  "Jayanagar",
  "JP Nagar",
  "Electronic City",
  "Marathahalli",
  "Bellandur",
  "Hebbal",
  "Yelahanka",
  "Rajajinagar",
  "Malleshwaram",
  "Basavanagudi",
  "Banashankari",
  "Sarjapur Road",
];

const INDIA_CITIES = ["Bangalore", "Mumbai", "Delhi NCR", "Hyderabad", "Chennai", "Pune", "Kolkata", "Kochi", "Ahmedabad", "Jaipur", "Chandigarh", "Coimbatore"];

export default async function BestSareesInBangalorePage() {
  const [products, categories, settings] = await Promise.all([
    getProducts({ limit: 200 }),
    getCategories(),
    getSettings(),
  ]);

  const bestSellers = [...products]
    .filter((p) => p.is_active)
    .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || b.rating - a.rating || b.review_count - a.review_count)
    .slice(0, 8);

  const seoItemList = {
    ...itemListSchema({
      name: "Best Sarees in Bangalore — Authentic Handwoven Sarees with All-India Shipping",
      description: PAGE_DESCRIPTION,
      products: bestSellers,
      path: PAGE_PATH,
    }),
    "@id": `${absoluteUrl(PAGE_PATH)}#best-sarees`,
  };

  const webPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl(PAGE_PATH)}#webpage`,
    url: absoluteUrl(PAGE_PATH),
    name: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    inLanguage: "en-IN",
    isPartOf: { "@id": `${absoluteUrl("/")}#website` },
    about: [
      { "@type": "Thing", name: "Best sarees in Bangalore" },
      { "@type": "Thing", name: "Authentic handwoven sarees" },
      { "@type": "Thing", name: "All-India saree shipping" },
    ],
    primaryImageOfPage: absoluteUrl(DEFAULT_OG_IMAGE),
    breadcrumb: { "@id": `${absoluteUrl(PAGE_PATH)}#breadcrumb` },
    mainEntity: { "@id": `${absoluteUrl(PAGE_PATH)}#faq` },
  };

  const breadcrumbs = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Best Sarees in Bangalore", path: PAGE_PATH },
  ]);

  return (
    <>
      <JsonLd
        data={[
          organizationSchema(settings),
          webPage,
          { ...breadcrumbs, "@id": `${absoluteUrl(PAGE_PATH)}#breadcrumb` },
          { ...faqSchema(FAQS), "@id": `${absoluteUrl(PAGE_PATH)}#faq` },
          seoItemList,
        ]}
      />

      {/* ─────────────── HERO ─────────────── */}
      <section className="paper-texture relative overflow-hidden">
        <div className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-gold/15 blur-3xl" />
        <div className="shell relative grid items-center gap-12 pb-14 pt-8 md:pb-20 md:pt-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.16em] text-muted">
              <Link href="/" className="transition-colors hover:text-wine">Home</Link>
              <span className="text-gold">/</span>
              <span className="text-wine">Best Sarees in Bangalore</span>
            </nav>

            <p className="eyebrow eyebrow-dark mt-7 flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-gold" /> Authentic Sarees · Bangalore · All-India Shipping
            </p>
            <h1 className="mt-4 font-display text-[44px] leading-[0.98] text-[#2a0a14] sm:text-[56px] lg:text-[66px]">
              The best sarees in Bangalore,
              <br />
              <em className="font-normal text-wine">woven for you.</em>
            </h1>
            <p className="mt-6 max-w-[580px] text-[15.5px] leading-[1.9] text-[#5a4946]">
              Searching for the <strong className="font-medium text-ink">best sarees in Bangalore</strong>? Prahamya brings you{" "}
              <strong className="font-medium text-ink">authentic handwoven sarees</strong> — pure zari Kanjivarams, Banarasi
              katans, Chanderis and handloom cottons — sourced directly from India&apos;s master weavers and delivered to
              Bangalore and every pincode across India.
            </p>

            <ul className="mt-6 grid max-w-[560px] gap-2.5 sm:grid-cols-2">
              {[
                "100% authentic handloom & pure silk sarees",
                "All-India insured shipping, including Bangalore",
                "Silk Mark & handloom-certified weaves",
                "Free styling consultation before you buy",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-[13.5px] leading-snug text-[#5c4a46]">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#ead9b8] text-wine">
                    <Check size={10} strokeWidth={2.6} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#best-sellers" className="btn btn-wine">
                Shop Best Sellers <ArrowRight size={14} />
              </a>
              <Link href="/expert" className="btn btn-outline">
                Talk to Our Saree Expert
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="flex items-center gap-2">
                <span className="flex gap-0.5 text-gold">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={13} fill="currentColor" strokeWidth={0} />
                  ))}
                </span>
                <span className="text-[12.5px] text-muted"><strong className="font-medium text-ink">4.9 / 5</strong> · 2,400+ happy customers</span>
              </div>
              <span className="hidden h-4 w-px bg-[#d9ccba] sm:block" />
              <p className="flex items-center gap-1.5 text-[12.5px] text-muted"><Truck size={14} className="text-gold" /> Delivering across India</p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[470px] lg:mr-2">
            <div className="arch-mask pointer-events-none absolute -inset-x-3 -top-3 bottom-3 border border-gold/55" />
            <div className="arch-mask relative aspect-[4/5] overflow-hidden bg-sand shadow-[0_35px_80px_-30px_rgba(58,11,24,0.55)]">
              <Image
                src="/images/products/29049358.jpg"
                alt="Authentic handwoven Kanjivaram silk saree — best sarees in Bangalore at Prahamya"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 44vw"
                className="object-cover object-[center_22%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#260810]/55 via-transparent to-transparent" />
              <div className="absolute bottom-28 right-5 max-w-[190px] text-right">
                <p className="font-display text-[20px] italic leading-tight text-gold-pale drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
                  Meenakshi Kanjivaram
                  <span className="mt-1 block font-sans text-[10px] not-italic uppercase tracking-[0.18em] text-gold-light/90">
                    Pure zari · Woven in Kanchipuram
                  </span>
                </p>
              </div>
            </div>

            <div className="absolute -left-3 top-8 z-10 border border-gold/45 bg-ivory px-4 py-3 shadow-xl md:-left-8">
              <p className="flex items-center gap-2 font-display text-[20px] italic leading-none text-wine"><BadgeCheck size={17} className="text-gold" /> 100% Authentic</p>
              <p className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.16em] text-muted">Silk Mark &amp; Handloom Certified</p>
            </div>
            <div className="absolute -bottom-5 left-2 right-2 z-10 border border-gold/40 bg-ivory/95 px-4 py-3 shadow-xl backdrop-blur-sm sm:left-6 sm:right-6">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f6eee2] text-gold"><MapPin size={16} /></span>
                <div>
                  <p className="text-[11.5px] font-medium uppercase tracking-[0.1em] text-wine">Bangalore &amp; all of India</p>
                  <p className="mt-0.5 text-[11px] text-muted">Insured, tracked delivery to your doorstep</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── TRUST STRIP ─────────────── */}
      <section className="border-y border-gold/25 bg-[#3a0b18] py-5 text-gold-pale">
        <div className="shell grid grid-cols-2 gap-x-6 gap-y-4 text-center md:grid-cols-4">
          {[
            { icon: BadgeCheck, label: "100% Authentic Sarees" },
            { icon: Truck, label: "All-India Shipping" },
            { icon: Package, label: "Live Order Tracking" },
            { icon: RefreshCcw, label: "Easy 7-Day Returns" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center justify-center gap-2.5">
              <Icon size={17} className="shrink-0 text-gold" strokeWidth={1.6} />
              <span className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-gold-pale/90">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ─────────────── WHY PR AHAMYA FOR BANGALORE ─────────────── */}
      <section className="bg-cream py-16 md:py-24">
        <div className="shell">
          <Reveal className="mx-auto max-w-[760px] text-center">
            <p className="eyebrow eyebrow-dark">The Bangalore edit</p>
            <h2 className="mt-3 font-display text-[36px] leading-[1.06] text-wine md:text-[48px]">
              Why Bangalore loves <em className="font-normal">Prahamya sarees</em>
            </h2>
            <p className="mt-4 text-[14.5px] leading-relaxed text-muted">
              From silk sarees for a Bangalore wedding to breathable handlooms for everyday work, here is what makes
              Prahamya a trusted place to buy authentic sarees online in Bangalore.
            </p>
          </Reveal>

          <div className="mt-11 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Sparkles,
                title: "Sourced direct from master weavers",
                text: "No middlemen and no mystery markups. We buy at the loom from weaving families in Kanchipuram, Arani, Varanasi, Chanderi, Bhagalpur and Yeola — so every saree is genuinely handwoven.",
              },
              {
                icon: BadgeCheck,
                title: "Authenticity you can verify",
                text: "Pure silk sarees carry Silk Mark certification and handloom weaves are handloom-certified. Every piece passes our 12-point inspection for zari, weave, colour and finish before it is dispatched.",
              },
              {
                icon: MapPin,
                title: "Curated for Bangalore occasions",
                text: "Whether it is a muhurtham, reception, Karaga, Ugadi, a corporate Diwali party or a close friend's sangeet, our stylists help you find the right weave, colour and drape for the occasion.",
              },
              {
                icon: Truck,
                title: "All-India shipping, reliably done",
                text: "Every order is packed in breathable muslin, insured in transit and tracked door-to-door. Bangalore deliveries usually arrive within 4–6 working days of hand-finishing.",
              },
              {
                icon: ShieldCheck,
                title: "Transparent, honest pricing",
                text: "Fair prices for you and fair pay for the weaver. What you see is what you pay — inclusive of taxes, with a free blouse piece and no hidden charges at checkout.",
              },
              {
                icon: Clock,
                title: "Real-time stock & live tracking",
                text: "Our inventory syncs live, so the saree you love is genuinely available. Follow your order from artisan finishing to quality check to your doorstep on a live tracking page.",
              },
            ].map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 60}>
                <article className="h-full border border-[#e9dfd0] bg-ivory p-6 transition-colors hover:border-gold/60">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-[#faf4e9] text-gold">
                    <Icon size={19} strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-4 font-display text-[24px] leading-[1.15] text-ink">{title}</h3>
                  <p className="mt-2.5 text-[13.5px] leading-[1.8] text-muted">{text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── BEST SELLERS ─────────────── */}
      <section id="best-sellers" className="scroll-mt-32 border-y border-[#e9dfd0] bg-[#f7f1e7] py-16 md:py-24">
        <div className="shell">
          <Reveal className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow eyebrow-dark flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-gold" /> Handpicked for Bangalore
              </p>
              <h2 className="mt-3 max-w-[720px] font-display text-[36px] leading-[1.06] text-wine md:text-[46px]">
                Best-selling authentic sarees, <em className="font-normal">delivered to your door</em>
              </h2>
              <p className="mt-3 max-w-[620px] text-[14px] leading-relaxed text-muted">
                Explore the sarees our customers in Bangalore and across India reach for most — bridal Kanjivarams, festive
                Banarasis, easy handloom cottons and gift-ready heirlooms. All prices include taxes and a matching blouse piece.
              </p>
            </div>
            <Link href="/shop" className="btn-link shrink-0">
              View all sarees <ArrowRight size={14} />
            </Link>
          </Reveal>

          <div className="mt-10">
            <LiveProductGrid products={bestSellers} />
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">Popular in Bangalore:</span>
            {[
              { label: "Kanjivaram sarees", href: "/shop?q=Kanjivaram" },
              { label: "Banarasi sarees", href: "/shop?q=Banarasi" },
              { label: "Bridal sarees", href: "/collections/bride" },
              { label: "Daily wear sarees", href: "/collections/daily-wear" },
              { label: "Saree gifting", href: "/collections/gifting" },
            ].map((chip) => (
              <Link key={chip.label} href={chip.href} className="border border-[#d9ccba] bg-ivory px-3.5 py-2 text-[11px] font-medium text-wine transition-colors hover:border-wine hover:bg-wine hover:text-gold-pale">
                {chip.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── SHOP BY OCCASION ─────────────── */}
      <section className="bg-cream py-16 md:py-20">
        <div className="shell">
          <Reveal className="mx-auto max-w-[680px] text-center">
            <p className="eyebrow eyebrow-dark">Shop by occasion</p>
            <h2 className="mt-3 font-display text-[36px] leading-[1.06] text-wine md:text-[44px]">
              Find your weave, <em className="font-normal">whatever the celebration</em>
            </h2>
          </Reveal>
          <div className="mt-9 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat, i) => (
              <Reveal key={cat.slug} delay={i * 60}>
                <Link href={`/collections/${cat.slug}`} className="group relative block aspect-[3/4] overflow-hidden bg-sand">
                  <Image src={cat.image} alt={`${cat.name} sarees — Prahamya Bangalore`} fill sizes="(max-width: 768px) 50vw, 20vw" className="object-cover transition-transform duration-[1100ms] group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1d060c]/90 via-[#1d060c]/15 to-transparent" />
                  <div className="absolute inset-x-4 bottom-5 text-center">
                    <h3 className="font-display text-[26px] leading-none text-[#fbf2e2]">{cat.name}</h3>
                    <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.18em] text-gold-light">Explore edit →</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── ALL-INDIA SHIPPING ─────────────── */}
      <section className="wine-texture relative overflow-hidden py-16 text-[#f5ead8] md:py-24">
        <div className="pointer-events-none absolute -right-24 top-10 h-[380px] w-[380px] rounded-full bg-gold/10 blur-3xl" />
        <div className="shell relative grid items-start gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-gold" /> All-India shipping · Bangalore delivery
            </p>
            <h2 className="mt-3 font-display text-[36px] leading-[1.05] text-[#fcf2e2] md:text-[46px]">
              From our atelier to your doorstep — <em className="font-normal text-gold-light">anywhere in India.</em>
            </h2>
            <p className="mt-5 max-w-[580px] text-[15px] leading-[1.9] text-[#eadbc8]/85">
              Every Prahamya saree is hand-finished in our Chennai atelier, wrapped in muslin and dispatched with insured,
              tracked shipping. Whether you are in Whitefield, Indiranagar, Jayanagar or anywhere else in Bangalore — or
              in Mumbai, Delhi, Hyderabad or a small town in India — your weave reaches you safely.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { icon: Sparkles, step: "01", title: "Hand-finished", text: "Fall stitching, tassels and final press in 2–3 working days." },
                { icon: ShieldCheck, step: "02", title: "Packed & insured", text: "Muslin wrap, tamper-proof packing and transit insurance." },
                { icon: Truck, step: "03", title: "Tracked delivery", text: "4–6 working days to Bangalore; pan-India in 4–8 days." },
              ].map(({ icon: Icon, step, title, text }) => (
                <div key={step} className="border border-gold/25 bg-[#22070f]/45 p-4">
                  <div className="flex items-center justify-between">
                    <Icon size={18} className="text-gold" />
                    <span className="font-display text-[22px] italic text-gold/50">{step}</span>
                  </div>
                  <h3 className="mt-3 font-display text-[22px] leading-none text-[#fcf2e2]">{title}</h3>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-[#e6d7c5]/75">{text}</p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">Delivering across Bangalore</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {BANGALORE_AREAS.map((area) => (
                  <span key={area} className="border border-gold/20 bg-black/15 px-2.5 py-1 text-[11px] text-[#eadbc8]/85">{area}</span>
                ))}
              </div>
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">And across India</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {INDIA_CITIES.map((city) => (
                  <span key={city} className="border border-gold/20 bg-black/15 px-2.5 py-1 text-[11px] text-[#eadbc8]/85">{city}</span>
                ))}
                <span className="px-1 py-1 text-[11px] italic text-gold-light/80">…and every serviceable pincode</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="border border-gold/35 bg-[#22070f]/60 p-6 backdrop-blur-sm md:p-8">
              <p className="eyebrow">Shipping at a glance</p>
              <h3 className="mt-2 font-display text-[30px] leading-tight text-[#fcf2e2]">Simple, transparent delivery.</h3>
              <ul className="mt-6 space-y-4">
                {[
                  { label: "Bangalore delivery", value: "4–6 working days after dispatch" },
                  { label: "All-India delivery", value: "4–8 working days, tracked & insured" },
                  { label: "Shipping charges", value: "Free above ₹2,999 · else ₹149" },
                  { label: "Cash on Delivery", value: "Available on most pincodes" },
                  { label: "Online payment", value: "UPI, cards & netbanking via secure link" },
                  { label: "Returns & exchanges", value: "Easy 7-day return window" },
                ].map((row) => (
                  <li key={row.label} className="flex items-start justify-between gap-4 border-b border-gold/15 pb-3.5 last:border-0 last:pb-0">
                    <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-gold-light/85">{row.label}</span>
                    <span className="max-w-[220px] text-right text-[13px] leading-snug text-[#f1e3d1]">{row.value}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-col gap-3">
                <Link href="/track" className="btn btn-gold w-full">
                  <Package size={15} /> Track Your Order
                </Link>
                <Link href="/expert" className="btn btn-outline-light w-full">
                  <Sparkles size={14} /> Ask About Delivery to Your Pincode
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─────────────── AUTHENTICITY ─────────────── */}
      <section className="paper-texture py-16 md:py-24">
        <div className="shell grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal className="relative mx-auto w-full max-w-[460px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[190px] rounded-b-[3px] bg-sand">
              <Image src="/images/products/38890438.jpg" alt="Authentic Banarasi silk saree with gold zari — Prahamya" fill sizes="(max-width: 1024px) 90vw, 42vw" className="object-cover" />
            </div>
            <div className="pointer-events-none absolute -inset-3 rounded-t-[210px] rounded-b-[3px] border border-gold/45" />
            <div className="absolute -bottom-5 -right-2 max-w-[240px] border border-gold/40 bg-ivory px-5 py-4 shadow-xl md:-right-6">
              <p className="font-display text-[21px] italic leading-tight text-wine">&ldquo;If it isn&apos;t handwoven, it isn&apos;t Prahamya.&rdquo;</p>
              <p className="mt-2 text-[9.5px] uppercase tracking-[0.18em] text-muted">Our promise on every saree</p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <p className="eyebrow eyebrow-dark flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-gold" /> Authentic sarees, not imitations
            </p>
            <h2 className="mt-3 font-display text-[36px] leading-[1.05] text-wine md:text-[46px]">
              How we guarantee <em className="font-normal">authentic handwoven sarees</em>
            </h2>
            <p className="mt-4 max-w-[600px] text-[14.5px] leading-[1.9] text-[#5c4a46]">
              The saree market is full of power-loom copies sold as handloom and polyester sold as silk. We exist to make
              buying authentic sarees online simple and trustworthy — wherever in India you live.
            </p>
            <ul className="mt-7 grid gap-4 sm:grid-cols-2">
              {[
                { title: "Direct-from-loom sourcing", text: "We buy straight from weaving families in Kanchipuram, Arani, Varanasi, Chanderi, Bhagalpur and Yeola." },
                { title: "Certified authenticity", text: "Silk Mark on pure silk sarees and Handloom Mark on handloom weaves, with certificates on request." },
                { title: "12-point quality inspection", text: "Every saree is checked for weave density, zari, colour bleed, length, finishing and packaging." },
                { title: "Real materials, honest labels", text: "If a saree is art silk or a cotton blend, we say so clearly. No misleading labels, ever." },
                { title: "Hand-finished before dispatch", text: "Fall stitching, tassels and final press are done in-house, so your saree is drape-ready on arrival." },
                { title: "7-day easy returns", text: "Not satisfied? Return your saree in original condition within 7 days for a smooth refund or exchange." },
              ].map((item) => (
                <li key={item.title} className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ead9b8] text-wine">
                    <Check size={11} strokeWidth={2.6} />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-medium uppercase tracking-[0.08em] text-wine">{item.title}</p>
                    <p className="mt-1 text-[12.5px] leading-[1.75] text-muted">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/about" className="btn btn-wine">Read Our Story <ArrowRight size={14} /></Link>
              <Link href="/expert" className="btn btn-outline">Talk to an Expert</Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─────────────── FAQ ─────────────── */}
      <section className="border-t border-[#e8ddcd] bg-[#f6efe4] py-16 md:py-24">
        <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow eyebrow-dark">Sarees in Bangalore · FAQs</p>
            <h2 className="mt-3 font-display text-[36px] leading-[1.05] text-wine md:text-[44px]">
              Your questions, <em className="font-normal">answered.</em>
            </h2>
            <p className="mt-4 max-w-[380px] text-[14.5px] leading-[1.9] text-[#5c4a46]">
              Everything you need to know about buying authentic sarees online, delivery to Bangalore and shipping across India.
            </p>
            <div className="mt-7 border border-[#e3d6c2] bg-ivory p-5">
              <p className="eyebrow eyebrow-dark">Still unsure?</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#5c4a46]">
                Our saree stylists reply within minutes on WhatsApp and can check delivery to your pincode before you order.
              </p>
              <Link href="/expert" className="btn btn-wine mt-4 !py-3 !text-[10px]">
                Talk to Our Expert <ArrowRight size={13} />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="space-y-3">
              {FAQS.map((item) => (
                <details key={item.q} className="group border border-[#e7dccb] bg-ivory px-5 py-4 open:border-gold/60">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[22px] leading-tight text-ink [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span className="shrink-0 text-[22px] leading-none text-gold transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-[13.5px] leading-[1.85] text-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─────────────── FINAL CTA ─────────────── */}
      <section className="bg-cream py-14 md:py-16">
        <div className="shell">
          <div className="wine-texture relative overflow-hidden px-6 py-12 text-center text-[#f5ead8] md:px-12 md:py-14">
            <div className="pointer-events-none absolute left-1/2 top-0 h-px w-[70%] -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
            <p className="eyebrow">Your search ends here</p>
            <h2 className="mx-auto mt-3 max-w-[760px] font-display text-[36px] leading-[1.06] text-[#fcf2e2] md:text-[46px]">
              Ready to drape <em className="font-normal text-gold-light">six yards of heritage?</em>
            </h2>
            <p className="mx-auto mt-4 max-w-[560px] text-[14.5px] leading-[1.9] text-[#eadbc8]/85">
              Shop authentic handwoven sarees online with all-India shipping — from our looms to Bangalore, and everywhere in between.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/shop" className="btn btn-gold">Shop All Sarees <ArrowRight size={14} /></Link>
              <Link href="/expert" className="btn btn-outline-light">Talk to Our Expert</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
