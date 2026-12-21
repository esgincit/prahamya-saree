import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Heart, Leaf, MapPin, Sparkles } from "lucide-react";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: { absolute: "Our Story — The House of Prahamya | Authentic Handwoven Sarees from India" },
  description:
    "Prahamya exists to take authentic handwoven sarees from India's master weavers directly to your wardrobe — fairly priced, honestly made and delivered to Bangalore and across India.",
  keywords: ["Prahamya story", "authentic handwoven sarees India", "direct from weavers sarees", "Silk Mark sarees", "sarees Bangalore online"],
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/about",
    siteName: "Prahamya",
    title: "Our Story — The House of Prahamya",
    description: "Authentic handwoven sarees, sourced directly from India's master weavers and delivered across India.",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "Prahamya — The Best Sarees in Bangalore · Authentic handwoven sarees" }],
  },
};

export default async function AboutPage() {
  const settings = await getSettings();
  const about = settings.about;

  return (
    <>
      <section className="relative overflow-hidden bg-[#270811] py-14 text-[#f7ead7] md:py-20">
        <div className="absolute inset-y-0 right-0 hidden w-[52%] md:block">
          <Image src={about.image} alt="Handwoven sarees at Prahamya" fill priority sizes="55vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#270811] via-[#270811]/70 to-[#270811]/20" />
        </div>
        <div className="shell relative">
          <p className="eyebrow flex items-center gap-3"><span className="inline-block h-px w-8 bg-gold" /> {about.eyebrow}</p>
          <h1 className="mt-4 max-w-[760px] whitespace-pre-line font-display text-[42px] leading-[1.02] text-[#fcf2e2] sm:text-[54px] lg:text-[64px]">
            {about.title.split("\n").map((line, i) => (
              <span key={i} className="block">
                {i === 0 ? line : <em className="font-normal text-gold-light">{line}</em>}
              </span>
            ))}
          </h1>
          <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            {[
              { value: "180+", label: "Weaver families" },
              { value: "12,000+", label: "Heirlooms delivered" },
              { value: "18", label: "Countries shipped to" },
              { value: "100%", label: "Authentic weaves" },
            ].map((s) => (
              <div key={s.label}>
                <p className="font-display text-[34px] leading-none text-gold-light">{s.value}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-[#e9dccb]/65">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="paper-texture py-16 md:py-24">
        <div className="shell grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="relative mx-auto w-full max-w-[520px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[220px] rounded-b-[3px]">
              <Image src="/images/products/29049358.jpg" alt="Weaver's Kanjivaram drape" fill sizes="(max-width: 1024px) 90vw, 45vw" className="object-cover" />
            </div>
            <div className="pointer-events-none absolute -inset-3 rounded-t-[240px] rounded-b-[3px] border border-gold/45" />
            <div className="absolute -bottom-5 -right-2 max-w-[230px] border border-gold/40 bg-ivory px-5 py-4 shadow-xl md:-right-6">
              <p className="font-display text-[21px] italic leading-tight text-wine">&ldquo;Fair price. Real hands. Honest weave.&rdquo;</p>
              <p className="mt-2 text-[9.5px] uppercase tracking-[0.18em] text-muted">Our only three rules</p>
            </div>
          </div>
          <div>
            <p className="eyebrow eyebrow-dark flex items-center gap-3"><span className="inline-block h-px w-8 bg-gold" /> Why we began</p>
            <h2 className="mt-3 font-display text-[38px] leading-[1.05] text-wine md:text-[46px]">
              A saree should carry a story, <em className="font-normal">not a markup.</em>
            </h2>
            <div className="mt-5 space-y-4 text-[15px] leading-[1.95] text-[#5c4a46]">
              <p>{about.text}</p>
              <p>
                Today, Prahamya works with over 180 weaving families across Kanchipuram, Arani, Varanasi, Chanderi,
                Bhagalpur, Yeola and Bhujodi. Every saree is photographed as it leaves the loom, inspected on 12 points
                in our Chennai atelier, finished by hand and delivered in muslin you can keep for decades.
              </p>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-5">
              {[
                { icon: Heart, title: "Fair to weavers", text: "Weavers set their price. We never bargain down their craft." },
                { icon: Award, title: "Certified authentic", text: "Silk Mark and Handloom Mark on every eligible weave." },
                { icon: Leaf, title: "Kinder by design", text: "Plastic-free muslin packaging, reusable gift trunks." },
                { icon: MapPin, title: "Rooted in Chennai", text: "Our atelier and flagship studio live in T. Nagar." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-ivory text-gold"><Icon size={16} strokeWidth={1.6} /></span>
                  <div>
                    <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-wine">{title}</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wine-texture py-16 text-center text-[#f5ead8] md:py-20">
        <div className="shell mx-auto max-w-[820px]">
          <Sparkles size={20} className="mx-auto text-gold" />
          <p className="mt-5 font-display text-[30px] italic leading-[1.45] text-[#fcf2e2] sm:text-[38px]">
            “We don&apos;t sell sarees. We carry forward a legacy — one loom, one weaver and one drape at a time.”
          </p>
          <p className="mt-5 text-[10.5px] font-medium uppercase tracking-[0.22em] text-gold-light">The Prahamya Atelier · Chennai</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/shop" className="btn btn-gold">Explore the Collection <ArrowRight size={14} /></Link>
            <Link href="/expert" className="btn btn-outline-light">Talk to our Expert</Link>
          </div>
        </div>
      </section>
    </>
  );
}
