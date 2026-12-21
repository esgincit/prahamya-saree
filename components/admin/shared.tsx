"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/format";

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = "lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: "md" | "lg" | "xl" | "2xl";
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = { md: "max-w-[560px]", lg: "max-w-[760px]", xl: "max-w-[960px]", "2xl": "max-w-[1120px]" };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#160408]/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cn("relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-md bg-[#fffdf9] shadow-2xl", widths[width])}>
        <div className="flex items-start justify-between gap-4 border-b border-[#ece2d4] px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-[26px] leading-tight text-wine">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[12px] text-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e2d7c7] text-muted transition-colors hover:border-wine hover:bg-wine hover:text-gold-pale"
            aria-label="Close"
          >
            <X size={15} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#ece2d4] bg-[#fbf8f2] px-5 py-4 sm:px-6">{footer}</div>}
      </div>
    </div>
  );
}

export function Toast({ message, tone = "success" }: { message: string | null; tone?: "success" | "error" }) {
  if (!message) return null;
  return (
    <div
      className={cn(
        "fixed bottom-6 left-1/2 z-[200] -translate-x-1/2 animate-fade-up rounded-sm border px-5 py-3 text-[13px] font-medium shadow-xl",
        tone === "success" ? "border-[#cfe3d5] bg-[#f2f8f4] text-forest" : "border-[#eccaca] bg-[#fbf1f1] text-[#8f2c2c]",
      )}
      role="status"
    >
      {message}
    </div>
  );
}

export function useToast(): [string | null, (msg: string | null) => void] {
  // simple helper type reference to keep components consistent
  return [null, () => undefined];
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-20 text-[13px] text-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-gold border-t-transparent" />
      {label}
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="font-display text-[50px] leading-none text-gold/45">✦</span>
      <h3 className="mt-3 font-display text-[26px] text-wine">{title}</h3>
      <p className="mt-1.5 max-w-[360px] text-[13px] leading-relaxed text-muted">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeading({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-[34px] leading-none text-[#2a1d1d]">{title}</h1>
        {subtitle && <p className="mt-2 text-[13px] text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
