"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Heart, Menu, Search, ShoppingBag, Sparkles, User, X, Truck, Gift, Phone } from "lucide-react";
import { cn } from "@/lib/format";
import type { SiteSettings } from "@/lib/types";
import { useStore } from "../store/StoreProvider";

const NAV = [
  { label: "New In", href: "/shop?sort=newest" },
  { label: "Daily Wear", href: "/collections/daily-wear", key: "daily-wear" },
  { label: "Events", href: "/collections/event", key: "event" },
  { label: "Bride", href: "/collections/bride", key: "bride" },
  { label: "Kids", href: "/collections/kids", key: "kids" },
  { label: "Gifting", href: "/collections/gifting", key: "gifting" },
  { label: "Journal", href: "/blogs" },
  { label: "Track Order", href: "/track" },
];

export function Header({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const router = useRouter();
  const { count, openCart, wishlist, hydrated } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
    setSearchOpen(false);
    setMobileOpen(false);
  };

  const isActive = (href: string) => {
    if (href.includes("?")) return false;
    if (href === "/blogs") return pathname.startsWith("/blogs");
    if (href === "/track") return pathname.startsWith("/track") || pathname.startsWith("/orders");
    return pathname === href;
  };

  return (
    <>
      {settings.announcement.is_active && (
        <div className="bg-[#190509] text-gold-pale">
          <div className="shell flex h-[34px] items-center justify-center gap-3 text-center">
            <Sparkles size={11} className="shrink-0 text-gold" />
            <p className="truncate text-[10px] font-normal uppercase tracking-[0.18em] sm:text-[10.5px]">
              {settings.announcement.text}
            </p>
            <Sparkles size={11} className="hidden shrink-0 text-gold sm:block" />
          </div>
        </div>
      )}

      <div className="sticky top-0 z-50">
        {/* Main bar */}
        <div
          className={cn(
            "relative z-20 bg-[#2a0812] transition-shadow duration-300",
            scrolled && "shadow-[0_14px_40px_-18px_rgba(20,3,8,0.8)]",
          )}
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 50% 0%, rgba(193,154,75,0.2), transparent 58%), linear-gradient(90deg, #1d050b, #360c19 50%, #1d050b)",
            }}
          />
          <div className="shell relative flex h-[66px] items-center justify-between gap-5 md:h-[82px]">
            {/* Mobile menu button */}
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center text-gold-pale lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} strokeWidth={1.5} />
            </button>

            <Link href="/" className="shrink-0" aria-label="Prahamya — Authentrix Sarees, home">
              <span className="relative block h-[61px] w-[92px] overflow-hidden rounded-[3px] border border-gold/45 bg-[#1d050b] shadow-[0_6px_20px_-6px_rgba(0,0,0,0.7)] md:h-[76px] md:w-[114px]">
                <Image
                  src="/images/logo.webp"
                  alt="Prahamya — Authentrix Sarees"
                  fill
                  sizes="114px"
                  className="object-contain"
                  priority
                />
              </span>
            </Link>

            {/* Desktop search */}
            <form onSubmit={submitSearch} className="hidden flex-1 justify-center lg:flex">
              <div className="group relative flex w-full max-w-[360px] items-center border-b border-gold/35 transition-colors focus-within:border-gold">
                <Search size={15} className="mr-2.5 shrink-0 text-gold/80" strokeWidth={1.6} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search sarees, silks, occasions…"
                  className="h-10 w-full bg-transparent text-[13px] font-light tracking-wide text-gold-pale outline-none placeholder:text-gold-pale/45"
                  aria-label="Search"
                />
              </div>
            </form>

            <div className="flex items-center gap-0.5 text-gold-pale sm:gap-1.5">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                className="flex h-10 w-9 items-center justify-center transition-colors hover:text-gold lg:hidden"
                aria-label="Search"
              >
                <Search size={19} strokeWidth={1.5} />
              </button>
              <Link
                href="/wishlist"
                className="relative hidden h-10 w-9 items-center justify-center transition-colors hover:text-gold sm:flex"
                aria-label="Wishlist"
              >
                <Heart size={19} strokeWidth={1.5} />
                {hydrated && wishlist.length > 0 && (
                  <span className="absolute -right-0.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-semibold text-[#2a0812]">
                    {wishlist.length}
                  </span>
                )}
              </Link>
              <Link
                href="/account"
                className="hidden h-10 w-9 items-center justify-center transition-colors hover:text-gold sm:flex"
                aria-label="My account"
              >
                <User size={19} strokeWidth={1.5} />
              </Link>
              <Link
                href="/track"
                className="hidden items-center gap-1.5 px-3 text-[10px] font-medium uppercase tracking-[0.16em] text-gold-pale/85 transition-colors hover:text-gold xl:flex"
              >
                <Truck size={15} strokeWidth={1.5} />
                Track
              </Link>
              <button
                type="button"
                onClick={openCart}
                className="relative flex h-10 items-center gap-2 pl-2 pr-1 transition-colors hover:text-gold"
                aria-label={`Open shopping bag, ${count} items`}
              >
                <span className="relative">
                  <ShoppingBag size={20} strokeWidth={1.5} />
                  {hydrated && count > 0 && (
                    <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-semibold text-[#2a0812]">
                      {count}
                    </span>
                  )}
                </span>
                <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] md:inline">
                  Bag
                </span>
              </button>
            </div>
          </div>

          {/* Mobile search panel */}
          {searchOpen && (
            <div className="absolute inset-x-0 top-full z-30 border-t border-gold/20 bg-[#2a0812] px-4 py-4 shadow-xl lg:hidden">
              <form onSubmit={submitSearch} className="flex items-center gap-2 border border-gold/35 px-3">
                <Search size={16} className="text-gold" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search sarees, silks, occasions…"
                  className="h-11 flex-1 bg-transparent text-[14px] text-gold-pale outline-none placeholder:text-gold-pale/40"
                />
                <button type="submit" className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
                  Search
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Nav strip */}
        <nav className="relative z-10 border-b border-[#e7dccb] bg-[#fbf7f0]/95 backdrop-blur-md">
          <div className="shell flex h-[42px] items-center justify-between gap-6">
            <div className="no-scrollbar flex flex-1 items-center gap-7 overflow-x-auto xl:gap-9">
              {NAV.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "nav-link flex items-center gap-1",
                    item.key && pathname === `/collections/${item.key}` && "active",
                    !item.key && isActive(item.href) && "active",
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/expert"
                className={cn(
                  "nav-link flex items-center gap-1.5 font-medium text-wine xl:hidden",
                  pathname === "/expert" && "active",
                )}
              >
                <Sparkles size={12} className="text-gold" />
                Talk to our Expert
              </Link>
            </div>
            <Link
              href="/expert"
              className="hidden shrink-0 items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-wine transition-colors hover:text-gold xl:flex"
            >
              <Sparkles size={13} className="text-gold" />
              Talk to our Expert
            </Link>
          </div>
        </nav>
      </div>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-[80] bg-[#160408]/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setMobileOpen(false)}
        aria-hidden={!mobileOpen}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-[90] flex w-[88%] max-w-[380px] flex-col bg-cream shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
        aria-hidden={!mobileOpen}
      >
        <div className="flex items-center justify-between bg-[#2a0812] px-6 py-5">
          <span className="relative block h-[60px] w-[90px] overflow-hidden rounded-[3px] border border-gold/40 bg-[#1d050b]">
            <Image src="/images/logo.webp" alt="Prahamya — Authentrix Sarees" fill sizes="90px" className="object-contain" />
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 text-gold-pale"
            aria-label="Close menu"
          >
            <X size={17} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-7">
          <p className="eyebrow eyebrow-dark mb-4">Shop by occasion</p>
          <div className="flex flex-col">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#e8dece] py-3.5 font-display text-[24px] leading-none text-ink transition-colors hover:text-wine"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3">
            <Link
              href="/wishlist"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 border border-[#e0d4c2] px-4 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-wine"
            >
              <Heart size={14} /> Wishlist {hydrated && wishlist.length > 0 ? `(${wishlist.length})` : ""}
            </Link>
            <Link
              href="/account"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 border border-[#e0d4c2] px-4 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-wine"
            >
              <User size={14} /> My Account
            </Link>
          </div>

          <Link
            href="/expert"
            onClick={() => setMobileOpen(false)}
            className="btn btn-wine mt-5 w-full"
          >
            <Sparkles size={13} /> Talk to our Expert
          </Link>

          <div className="mt-8 space-y-2.5 text-[13px] text-muted">
            <a href={`tel:${settings.contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-2.5 hover:text-wine">
              <Phone size={14} className="text-gold" /> {settings.contact.phone}
            </a>
            <p className="flex items-start gap-2.5">
              <Gift size={14} className="mt-0.5 shrink-0 text-gold" />
              Complimentary gift wrap on every order
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
