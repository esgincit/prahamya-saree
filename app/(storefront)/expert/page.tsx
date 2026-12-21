import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Heart, MessageCircle, Phone, Scissors, Sparkles, Star, Video } from "lucide-react";
import { ExpertForm } from "@/components/expert/ExpertForm";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSettings } from "@/lib/data";
import { DEFAULT_OG_IMAGE, SEO_KEYWORDS, absoluteUrl, breadcrumbSchema, faqSchema } from "@/lib/seo";

const EXPERT_TITLE = "Talk to Our Expert — Free Saree Styling Consultation in Bangalore & Online";
const EXPERT_DESCRIPTION =
  "Book a free styling consultation with a Prahamya saree expert. Personal curation for brides, wedding guests and gifting — on video, WhatsApp or in-studio. Serving Bangalore and all of India.";

export const metadata: Metadata = {
  title: EXPERT_TITLE,
  description: EXPERT_DESCRIPTION,
  keywords: ["saree stylist consultation", "bridal saree consultation Bangalore", "saree styling expert online", "personal saree shopper India", ...SEO_KEYWORDS],
  alternates: { canonical: "/expert" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/expert",
    siteName: "Prahamya",
    title: `${EXPERT_TITLE} | Prahamya`,
    description: EXPERT_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "Talk to a Prahamya saree expert — free styling consultation" }],
  },
  twitter: { card: "summary_large_image", title: EXPERT_TITLE, description: EXPERT_DESCRIPTION, images: [DEFAULT_OG_IMAGE] },
};

const FAQS = [
  { q: "Is the consultation really free?", a: "Yes, completely. There is no charge and no obligation to buy. We want you to find the right saree, even if it is not from us today." },
  { q: "Can you help me choose a bridal trousseau?", a: "Absolutely. Share your wedding dates, ceremonies and colour palette, and your expert will curate a ceremony-by-ceremony plan across Kanjivarams, Banarasis, tissues and georgettes." },
  { q: "Do you help with blouse design and draping?", a: "Yes. We guide you on necklines, sleeves, fabrics and the drape style that suits your body and occasion. Our tailor can also stitch your blouse to your measurements." },
  { q: "Can you arrange fabric close-ups or a video call?", a: "Of course. For outstation and international clients we arrange a live video walkthrough, or send detailed daylight videos of the sarees you shortlist." },
  { q: "Do you offer saree styling consultations for customers in Bangalore?", a: "Yes. Our stylists help customers across Bangalore and all of India over video call or WhatsApp — with fabric close-ups, drape guidance and blouse recommendations. We also welcome clients to our studio in Chennai by appointment." },
];

export default async function ExpertPage() {
  const settings = await getSettings();
  const c = settings.contact;
  const waNumber = c.whatsapp.replace(/\D/g, "");
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent("Namaste Prahamya! I'd like to book a styling consultation.")}`;

  return (
    <>
      <JsonLd
        data={[
          {
            ...breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Talk to Our Expert", path: "/expert" },
            ]),
            "@id": `${absoluteUrl("/expert")}#breadcrumb`,
          },
          {
            ...faqSchema(FAQS),
            "@id": `${absoluteUrl("/expert")}#faq`,
          },
          {
            "@context": "https://schema.org",
            "@type": "Service",
            "@id": `${absoluteUrl("/expert")}#service`,
            name: "Prahamya Saree Styling Consultation",
            serviceType: "Personal saree styling and bridal trousseau consultation",
            description: EXPERT_DESCRIPTION,
            provider: { "@id": `${absoluteUrl("/")}#organization` },
            areaServed: [
              { "@type": "City", name: "Bangalore" },
              { "@type": "Country", name: "India" },
            ],
            offers: { "@type": "Offer", price: 0, priceCurrency: "INR", availability: "https://schema.org/InStock" },
          },
        ]}
      />

      {/* Hero */}
      <section className="paper-texture relative overflow-hidden">
        <div className="pointer-events-none absolute -right-32 top-0 h-[460px] w-[460px] rounded-full bg-gold/10 blur-3xl" />
        <div className="shell relative grid items-center gap-12 py-12 md:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
          <div>
            <p className="eyebrow eyebrow-dark flex items-center gap-3">
              <span className="inline-block h-px w-9 bg-gold" /> Talk to our Expert
            </p>
            <h1 className="mt-4 font-display text-[46px] leading-[0.96] text-[#2a0a14] sm:text-[60px] lg:text-[72px]">
              Six yards, chosen
              <br />
              <em className="font-normal text-wine">just for you.</em>
            </h1>
            <p className="mt-6 max-w-[530px] text-[15.5px] leading-[1.9] text-[#5a4946]">
              Choosing a saree is personal. Our style experts have helped over 1,200 brides, bridesmaids, mothers and
              gifting shoppers find the weave that felt unmistakably theirs — and they would love to help you too.
            </p>

            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
              {[
                { icon: Video, label: "Video / WhatsApp / In-studio" },
                { icon: CalendarDays, label: "20-minute private session" },
                { icon: Heart, label: "Always complimentary" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2.5 text-[12.5px] text-[#5c4a46]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/40 bg-ivory text-gold">
                    <Icon size={15} strokeWidth={1.6} />
                  </span>
                  {label}
                </div>
              ))}
            </div>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="#book" className="btn btn-wine">
                <CalendarDays size={15} /> Book Your Consultation
              </a>
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <MessageCircle size={16} /> Chat on WhatsApp
              </a>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <div className="flex gap-1 text-gold">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={13} fill="currentColor" strokeWidth={0} />
                ))}
              </div>
              <p className="text-[12px] text-muted">
                <span className="font-medium text-ink">4.9 / 5</span> from 2,400+ saree lovers across 18 countries
              </p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="arch-mask pointer-events-none absolute -inset-x-3 -top-3 bottom-3 border border-gold/50" />
            <div className="arch-mask relative aspect-[4/4.9] overflow-hidden bg-sand shadow-[0_35px_80px_-35px_rgba(58,11,24,0.55)]">
              <Image
                src="/images/products/28943572.jpg"
                alt="Prahamya saree styling expert at a handloom market"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 44vw"
                className="object-cover object-[center_20%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#22070f]/70 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <p className="eyebrow">Your style expert</p>
                <p className="mt-2 font-display text-[27px] leading-tight text-[#fcf2e2]">
                  Lakshmi Priya <span className="text-gold-light">·</span> Bridal &amp; Handloom Specialist
                </p>
                <p className="mt-1 text-[12px] text-[#eadbc8]/80">12 years curating trousseaus · 400+ brides styled</p>
              </div>
            </div>
            <div className="absolute -left-3 top-10 border border-gold/45 bg-ivory px-5 py-4 shadow-xl md:-left-8">
              <p className="font-display text-[34px] leading-none text-wine">1,200+</p>
              <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.18em] text-muted">Happy consultations</p>
            </div>
            <div className="absolute -bottom-5 right-3 flex items-center gap-2.5 border border-gold/40 bg-ivory px-4 py-3 shadow-xl md:right-6">
              <span className="live-dot" />
              <p className="text-[11px] font-medium text-ink">Experts online now · replies in ~2 min</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-[#e8ddcd] bg-[#f6efe4] py-12 md:py-16">
        <div className="shell">
          <Reveal className="mx-auto max-w-[620px] text-center">
            <p className="eyebrow eyebrow-dark">Simple, personal, pressure-free</p>
            <h2 className="mt-2.5 font-display text-[36px] leading-tight text-wine md:text-[44px]">
              How your consultation <em className="font-normal">works</em>
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { n: "01", icon: CalendarDays, title: "Tell us about your moment", text: "Share the occasion, date, colours you love and a comfortable budget. No question is too small." },
              { n: "02", icon: Scissors, title: "We curate your personal edit", text: "Your expert handpicks 5–8 sarees from our looms, with fabric close-ups, weight, drape and blouse suggestions." },
              { n: "03", icon: Sparkles, title: "You choose with confidence", text: "See them on a live video call or in-studio, sleep on it, and order only what truly feels like you." },
            ].map(({ n, icon: Icon, title, text }, i) => (
              <Reveal key={n} delay={i * 90}>
                <div className="relative h-full border border-[#e7dccb] bg-ivory p-7">
                  <span className="absolute right-6 top-5 font-display text-[42px] italic text-gold/35">{n}</span>
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-wine text-gold-pale">
                    <Icon size={21} strokeWidth={1.5} />
                  </span>
                  <h3 className="mt-5 font-display text-[25px] leading-tight text-ink">{title}</h3>
                  <p className="mt-2.5 text-[13.5px] leading-[1.8] text-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Booking form */}
      <section id="book" className="scroll-mt-32 bg-cream py-14 md:py-20">
        <div className="shell grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
          <div>
            <p className="eyebrow eyebrow-dark flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-gold" /> Book an appointment
            </p>
            <h2 className="mt-3 font-display text-[38px] leading-[1.04] text-wine md:text-[46px]">
              Let&apos;s find the saree <em className="font-normal">that feels like you.</em>
            </h2>
            <p className="mt-4 text-[14.5px] leading-[1.9] text-[#5c4a46]">
              Fill in a few details and we will call or WhatsApp you within 2 working hours to confirm a time that suits
              you. Prefer talking right away? We are just a message away.
            </p>

            <div className="mt-8 space-y-4">
              <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="group flex items-center gap-4 border border-[#e3d7c6] bg-ivory p-4 transition-colors hover:border-gold">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f6eee2] text-wine"><Phone size={18} strokeWidth={1.6} /></span>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">Call our styling desk</p>
                  <p className="mt-0.5 text-[15px] font-medium text-wine">{c.phone}</p>
                </div>
              </a>
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 border border-[#e3d7c6] bg-ivory p-4 transition-colors hover:border-gold">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#eaf3ed] text-forest"><MessageCircle size={18} strokeWidth={1.6} /></span>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">WhatsApp a saree expert</p>
                  <p className="mt-0.5 text-[15px] font-medium text-wine">Chat now · {c.hours}</p>
                </div>
              </a>
              <div className="flex items-start gap-4 border border-[#e3d7c6] bg-ivory p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f6eee2] text-wine"><Sparkles size={18} strokeWidth={1.6} /></span>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">Visit our studio</p>
                  <p className="mt-0.5 text-[13.5px] font-medium leading-relaxed text-ink">{c.address}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 border-l-2 border-gold bg-[#faf4ea] p-5">
              <p className="font-display text-[21px] italic leading-relaxed text-wine">
                “The right saree does not just fit you — it feels like a memory you haven&apos;t made yet.”
              </p>
              <p className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">— Lakshmi Priya, Bridal Specialist</p>
            </div>

            <Link href="/shop" className="btn-link mt-8">
              Or browse the collection first <ArrowRight size={13} />
            </Link>
          </div>

          <div id="expert-form">
            <ExpertForm whatsapp={c.whatsapp} phone={c.phone} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-[#e8ddcd] bg-[#f8f2e9] py-14">
        <div className="shell mx-auto max-w-[820px]">
          <p className="eyebrow eyebrow-dark text-center">Good to know</p>
          <h2 className="mt-2 text-center font-display text-[34px] text-wine md:text-[42px]">Questions, answered</h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((item) => (
              <details key={item.q} className="group border border-[#e7dccb] bg-ivory px-5 py-4 open:border-gold/60">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[22px] leading-tight text-ink [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="shrink-0 text-gold transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[13.5px] leading-[1.85] text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
