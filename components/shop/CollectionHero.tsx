import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function CollectionHero({
  eyebrow,
  title,
  accent,
  description,
  image,
  crumb,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  description: string;
  image: string;
  crumb: string;
}) {
  return (
    <section className="relative overflow-hidden bg-[#270811] text-[#f7ead7]">
      <div className="absolute inset-y-0 right-0 hidden w-[62%] md:block">
        <Image src={image} alt={title} fill priority sizes="65vw" className="object-cover object-[center_25%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#270811] via-[#270811]/65 to-[#270811]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#270811]/70 via-transparent to-transparent" />
      </div>
      <div className="absolute inset-0 md:hidden">
        <Image src={image} alt={title} fill priority sizes="100vw" className="object-cover object-[center_25%] opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#270811]/80 via-[#270811]/85 to-[#270811]" />
      </div>
      <div className="pointer-events-none absolute -left-24 top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-gold/10 blur-3xl" />

      <div className="shell relative py-12 md:py-16 lg:py-20">
        <nav className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.16em] text-gold-pale/65" aria-label="Breadcrumb">
          <Link href="/" className="transition-colors hover:text-gold-light">Home</Link>
          <ChevronRight size={11} />
          <span className="text-gold-light">{crumb}</span>
        </nav>
        <p className="eyebrow mt-8 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold" />
          {eyebrow}
        </p>
        <h1 className="mt-3 max-w-[720px] font-display text-[42px] leading-[0.98] text-[#fcf2e2] sm:text-[54px] lg:text-[66px]">
          {title}
          {accent && (
            <>
              {" "}
              <em className="font-normal text-gold-light">{accent}</em>
            </>
          )}
        </h1>
        <p className="mt-5 max-w-[540px] text-[14.5px] font-light leading-[1.9] text-[#e9dccb]/85">{description}</p>
      </div>
      <div className="h-[3px] w-full bg-gradient-to-r from-gold/20 via-gold to-gold/20" />
    </section>
  );
}
