"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

export function FloatingWhatsApp({ whatsapp, phone }: { whatsapp: string; phone: string }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/checkout")) return null;
  const number = (whatsapp || phone || "").replace(/\D/g, "");
  const href = `https://wa.me/${number}?text=${encodeURIComponent("Namaste Prahamya! I'd love some help choosing a saree.")}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-5 right-4 z-[60] flex items-center gap-3 md:bottom-7 md:right-6"
      aria-label="Chat with a Prahamya saree expert on WhatsApp"
    >
      <span className="pointer-events-none hidden translate-x-2 rounded-sm border border-gold/30 bg-ivory px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-wine opacity-0 shadow-lg transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:block">
        Ask a saree expert
      </span>
      <span className="relative flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#1f6b4f] text-white shadow-[0_10px_30px_-8px_rgba(15,60,43,0.7)] transition-transform duration-300 group-hover:scale-105">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#1f6b4f]/35 [animation-duration:2.6s]" />
        <MessageCircle size={23} strokeWidth={1.8} className="relative" />
      </span>
    </a>
  );
}
