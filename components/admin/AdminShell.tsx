"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BookOpen,
  Boxes,
  CalendarDays,
  ExternalLink,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Quote,
  Settings2,
  Shirt,
  ShoppingBag,
  X,
} from "lucide-react";
import { cn } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Shirt },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/categories", label: "Categories", icon: LayoutGrid },
  { href: "/admin/blogs", label: "Journal", icon: BookOpen },
  { href: "/admin/testimonials", label: "Testimonials", icon: Quote },
  { href: "/admin/inquiries", label: "Appointments", icon: CalendarDays },
  { href: "/admin/settings", label: "Settings", icon: Settings2 },
];

export function AdminShell({ adminEmail, children }: { adminEmail: string; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [live, setLive] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const channel = supabase.channel("admin-presence").subscribe((status: string) => {
      setLive(status === "SUBSCRIBED");
    });
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const current = NAV.find((n) => (n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href)));

  const logout = async () => {
    const supabase = getSupabaseBrowserClient();
    await supabase?.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-[#240810] text-[#eadbc8]">
      <div className="flex items-center justify-between border-b border-gold/15 px-5 py-5">
        <Link href="/admin" className="flex items-center gap-3">
          <span className="relative block h-[46px] w-[69px] shrink-0 overflow-hidden rounded-[3px] border border-gold/35 bg-[#1d050b]">
            <Image src="/images/logo.webp" alt="Prahamya — Authentrix Sarees" fill sizes="69px" className="object-contain" />
          </span>
          <span>
            <span className="block text-[9px] font-medium uppercase tracking-[0.24em] text-gold">Atelier Console</span>
            <span className="block font-display text-[20px] leading-tight text-[#fbf2e2]">Prahamya</span>
          </span>
        </Link>
        <button type="button" onClick={() => setOpen(false)} className="text-gold-pale lg:hidden" aria-label="Close menu">
          <X size={19} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-gold-pale/40">Manage</p>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-sm px-3 py-2.5 text-[13px] transition-colors",
                active
                  ? "bg-gradient-to-r from-gold/25 to-gold/5 font-medium text-gold-light shadow-[inset_2px_0_0_#c19a4b]"
                  : "text-[#d8c8b4]/80 hover:bg-white/5 hover:text-gold-light",
              )}
            >
              <Icon size={16} strokeWidth={1.7} className={active ? "text-gold" : "text-gold-pale/55"} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gold/15 px-4 py-4">
        <div className="mb-3 flex items-center gap-2 rounded-sm border border-gold/15 bg-black/20 px-3 py-2.5">
          <span className={cn("live-dot", !live && "live-dot-amber")} />
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-gold-light">
              {live ? "Realtime connected" : "Connecting…"}
            </p>
            <p className="truncate text-[10.5px] text-gold-pale/50">Inventory, orders &amp; events</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-[12px] font-semibold text-[#240810]">
              {adminEmail.charAt(0).toUpperCase()}
            </span>
            <span className="truncate text-[11.5px] text-gold-pale/85">{adminEmail}</span>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/25 text-gold-pale/75 transition-colors hover:bg-gold hover:text-[#240810]"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f2ea] text-ink">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[250px] lg:block">{sidebar}</aside>

      {/* Mobile sidebar */}
      <div className={cn("fixed inset-0 z-[90] bg-black/45 transition-opacity lg:hidden", open ? "opacity-100" : "pointer-events-none opacity-0")} onClick={() => setOpen(false)} />
      <aside className={cn("fixed inset-y-0 left-0 z-[100] w-[270px] shadow-2xl transition-transform duration-300 lg:hidden", open ? "translate-x-0" : "-translate-x-full")}>
        {sidebar}
      </aside>

      <div className="lg:pl-[250px]">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#e9dfd0] bg-[#fbf7f0]/92 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setOpen(true)} className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#e2d7c7] text-wine lg:hidden" aria-label="Open menu">
              <Menu size={18} />
            </button>
            <div>
              <p className="text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#a08555]">Prahamya Admin</p>
              <h2 className="font-display text-[22px] leading-tight text-[#2a1d1d]">{current?.label ?? "Console"}</h2>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-sm border border-[#e2d7c7] bg-[#fffdf9] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-wine transition-colors hover:border-wine sm:flex"
            >
              View storefront <ExternalLink size={12} />
            </Link>
            <span className="flex items-center gap-2 rounded-sm bg-[#f4ecdf] px-3 py-2 text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#7c5b22]">
              <span className={cn("live-dot", !live && "live-dot-amber")} /> Live
            </span>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
