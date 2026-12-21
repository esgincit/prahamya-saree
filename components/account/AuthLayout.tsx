import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export function AuthLayout({
  eyebrow,
  title,
  accent,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="paper-texture relative overflow-hidden py-12 md:py-20">
      <div className="pointer-events-none absolute -right-24 top-10 h-[360px] w-[360px] rounded-full bg-gold/10 blur-3xl" />
      <div className="shell relative grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
        <div>
          <Link href="/account" className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-wine">
            <ArrowLeft size={13} /> Back to account
          </Link>
          <p className="eyebrow eyebrow-dark mt-8 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-gold" /> {eyebrow}
          </p>
          <h1 className="mt-3 font-display text-[42px] leading-[0.98] text-wine md:text-[54px]">
            {title} <em className="font-normal">{accent}</em>
          </h1>
          <p className="mt-5 max-w-[440px] text-[15px] leading-[1.9] text-[#5c4a46]">{description}</p>
          <ul className="mt-7 space-y-3">
            {[
              "Secure one-time links that expire automatically",
              "Live order updates and tracking on your account",
              "Concierge support — just reply to any of our emails",
            ].map((t) => (
              <li key={t} className="flex items-center gap-3 text-[13.5px] text-[#5c4a46]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f1e5d2] text-gold"><Sparkles size={12} /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="border border-[#e7dccb] bg-ivory p-7 shadow-[0_28px_70px_-48px_rgba(58,11,24,0.55)] md:p-10">{children}</div>
      </div>
    </section>
  );
}

export function AuthNotice({ tone, children }: { tone: "success" | "error" | "info"; children: ReactNode }) {
  const cls =
    tone === "success"
      ? "border-[#cfe3d5] bg-[#f2f8f4] text-forest"
      : tone === "error"
        ? "border-[#eccaca] bg-[#fbf1f1] text-[#8f2c2c]"
        : "border-[#ead9b8] bg-[#fbf5ea] text-[#7c5b22]";
  return <p className={`rounded-sm border px-4 py-3 text-[12.5px] leading-relaxed ${cls}`}>{children}</p>;
}
