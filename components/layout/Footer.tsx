import Image from "next/image";
import Link from "next/link";
import { Instagram, Facebook, Mail, MapPin, Phone, Clock } from "lucide-react";
import type { Category, SiteSettings } from "@/lib/types";
import { NewsletterForm } from "./NewsletterForm";

export function Footer({ settings, categories }: { settings: SiteSettings; categories: Category[] }) {
  const year = new Date().getFullYear();
  const c = settings.contact;
  return (
    <footer className="wine-texture relative overflow-hidden text-[#e9dcc8]">
      {/* Newsletter band */}
      <div className="border-b border-gold/20">
        <div className="shell flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between md:py-14">
          <div>
            <p className="eyebrow">The Prahamya Circle</p>
            <h3 className="mt-2 max-w-[560px] font-display text-[30px] leading-[1.15] text-[#fbf1df] md:text-[38px]">
              Stories from the loom, new weaves & private previews —{" "}
              <em className="text-gold-light">straight to your inbox.</em>
            </h3>
          </div>
          <div className="w-full md:max-w-[420px]">
            <NewsletterForm />
            <p className="mt-3 text-[11px] leading-relaxed text-[#c9b8a4]/70">
              No noise, only six letters a year. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </div>

      <div className="shell grid grid-cols-2 gap-x-6 gap-y-11 py-14 md:grid-cols-12 md:py-16">
        {/* Brand */}
        <div className="col-span-2 md:col-span-4">
          <Link href="/" className="inline-block" aria-label="Prahamya home">
            <span className="relative block h-[88px] w-[132px] overflow-hidden rounded-[3px] border border-gold/35 bg-[#1d050b]">
              <Image src="/images/logo.webp" alt="Prahamya — Authentrix Sarees" fill sizes="132px" className="object-contain" />
            </span>
          </Link>
          <p className="mt-5 max-w-[330px] text-[13.5px] leading-[1.85] text-[#d8c9b6]/85">
            Authentic handwoven sarees, sourced directly from the looms of India and delivered to Bangalore and across
            India. Every weave carries a weaver&apos;s name, a fair price and a story worth passing down.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a
              href={c.instagram || "https://instagram.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 text-gold-pale transition-colors hover:bg-gold hover:text-[#2a0812]"
              aria-label="Instagram"
            >
              <Instagram size={15} />
            </a>
            <a
              href="#"
              onClick={undefined}
              aria-label="Facebook"
              className="pointer-events-none flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 text-gold-pale"
            >
              <Facebook size={15} />
            </a>
            <a
              href={`mailto:${c.email}`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 text-gold-pale transition-colors hover:bg-gold hover:text-[#2a0812]"
              aria-label="Email us"
            >
              <Mail size={15} />
            </a>
          </div>
        </div>

        {/* Shop */}
        <div className="md:col-span-2">
          <h4 className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-gold">Shop</h4>
          <ul className="mt-5 space-y-3 text-[13.5px]">
            {categories.map((cat) => (
              <li key={cat.slug}>
                <Link href={`/collections/${cat.slug}`} className="text-[#e4d7c5]/85 transition-colors hover:text-gold-light">
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/shop" className="text-[#e4d7c5]/85 transition-colors hover:text-gold-light">
                All Sarees
              </Link>
            </li>
          </ul>
        </div>

        {/* Discover */}
        <div className="md:col-span-2">
          <h4 className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-gold">Discover</h4>
          <ul className="mt-5 space-y-3 text-[13.5px]">
            <li><Link href="/about" className="text-[#e4d7c5]/85 transition-colors hover:text-gold-light">Our Story</Link></li>
            <li><Link href="/best-sarees-in-bangalore" className="font-medium text-gold-light transition-colors hover:text-gold-pale">Best Sarees in Bangalore</Link></li>
            <li><Link href="/blogs" className="text-[#e4d7c5]/85 transition-colors hover:text-gold-light">The Journal</Link></li>
            <li><Link href="/expert" className="text-[#e4d7c5]/85 transition-colors hover:text-gold-light">Talk to our Expert</Link></li>
            <li><Link href="/track" className="text-[#e4d7c5]/85 transition-colors hover:text-gold-light">Track Your Order</Link></li>
            <li><Link href="/wishlist" className="text-[#e4d7c5]/85 transition-colors hover:text-gold-light">Your Wishlist</Link></li>
            <li><Link href="/account" className="text-[#e4d7c5]/85 transition-colors hover:text-gold-light">My Account</Link></li>
            <li><Link href="/blogs/care-for-handwoven-heirlooms" className="text-[#e4d7c5]/85 transition-colors hover:text-gold-light">Saree Care Guide</Link></li>
          </ul>
        </div>

        {/* Visit */}
        <div className="col-span-2 md:col-span-4">
          <h4 className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-gold">Visit our studio</h4>
          <ul className="mt-5 space-y-4 text-[13.5px] leading-relaxed text-[#e4d7c5]/85">
            <li className="flex gap-3">
              <MapPin size={16} className="mt-0.5 shrink-0 text-gold" />
              <span>{c.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone size={16} className="mt-0.5 shrink-0 text-gold" />
              <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="transition-colors hover:text-gold-light">
                {c.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail size={16} className="mt-0.5 shrink-0 text-gold" />
              <a href={`mailto:${c.email}`} className="transition-colors hover:text-gold-light">
                {c.email}
              </a>
            </li>
            <li className="flex gap-3">
              <Clock size={16} className="mt-0.5 shrink-0 text-gold" />
              <span>{c.hours}</span>
            </li>
          </ul>
          <div className="mt-6 rounded-sm border border-gold/25 bg-[#1c050c]/40 px-4 py-3 text-[12px] leading-relaxed text-gold-pale/85">
            <span className="font-medium text-gold-light">Silk Mark & Handloom Certified</span> · Fair-trade woven · Every
            order supports a weaver family.
          </div>
        </div>
      </div>

      <div className="border-t border-gold/15">
        <div className="shell flex flex-col items-center justify-between gap-3 py-5 text-[11.5px] text-[#c9b8a4]/65 md:flex-row">
          <p>© {year} Prahamya · Authentrix Sarees. All rights reserved.</p>
          <p className="text-center font-display text-[15px] italic text-gold-light/80">
            Woven with devotion. Draped with love.
          </p>
          <p className="flex items-center gap-3">
            <span>Secure payments</span>
            <span className="text-gold/50">·</span>
            <span>UPI</span>
            <span className="text-gold/50">·</span>
            <span>Cards</span>
            <span className="text-gold/50">·</span>
            <span>COD</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
