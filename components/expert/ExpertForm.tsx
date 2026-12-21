"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, CalendarDays, Check, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { cn } from "@/lib/format";

const OCCASIONS = [
  "Wedding Trousseau (Bride)",
  "Wedding Guest / Reception",
  "Engagement / Sangeet",
  "Festive / Diwali",
  "Daily Wear / Office",
  "Gifting for Someone Special",
  "Kids' Traditional Wear",
  "Just exploring — guide me",
];
const TIMES = ["Morning · 10 AM – 12 PM", "Afternoon · 12 PM – 4 PM", "Evening · 4 PM – 7 PM"];
const BUDGETS = ["Under ₹5,000", "₹5,000 – ₹15,000", "₹15,000 – ₹30,000", "Above ₹30,000", "Not sure yet"];

export function ExpertForm({ whatsapp, phone }: { whatsapp: string; phone: string }) {
  const [form, setForm] = useState({
    name: "", email: "", phone: "", occasion: "", city: "", preferred_date: "", preferred_time: "", budget: "", message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [done, setDone] = useState<{ id: string; name: string; occasion: string; preferred_date: string; preferred_time: string } | null>(null);

  const set = (key: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  const today = new Date().toISOString().slice(0, 10);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (form.name.trim().length < 2) err.name = "Please tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) err.email = "Enter a valid email address.";
    if (form.phone.replace(/\D/g, "").length < 10) err.phone = "Enter a valid mobile number.";
    if (!form.occasion) err.occasion = "Choose what you're shopping for.";
    setErrors(err);
    if (Object.keys(err).length) return;

    setLoading(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "We couldn't book your appointment. Please try again.");
        setLoading(false);
        return;
      }
      setDone({
        id: String(data.id).slice(0, 8).toUpperCase(),
        name: form.name.trim().split(" ")[0],
        occasion: form.occasion,
        preferred_date: form.preferred_date,
        preferred_time: form.preferred_time,
      });
      setLoading(false);
    } catch {
      setSubmitError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  };

  if (done) {
    const waNumber = whatsapp.replace(/\D/g, "");
    const waText = encodeURIComponent(`Namaste Prahamya! I just booked a styling consultation (Ref ${done.id}) for ${done.occasion}.`);
    return (
      <div className="border border-gold/40 bg-ivory p-7 text-center shadow-[0_28px_70px_-45px_rgba(58,11,24,0.55)] md:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#eaf3ed] text-forest">
          <CheckCircle2 size={30} strokeWidth={1.5} />
        </span>
        <p className="eyebrow eyebrow-dark mt-5">Appointment requested</p>
        <h3 className="mt-2 font-display text-[36px] leading-tight text-wine">
          Thank you, <em className="font-normal">{done.name}</em>.
        </h3>
        <p className="mx-auto mt-3 max-w-[440px] text-[13.5px] leading-relaxed text-muted">
          Your consultation request has reached our styling desk. A Prahamya expert will call or WhatsApp you within{" "}
          <strong className="font-medium text-ink">2 working hours</strong> to confirm your slot and understand your occasion.
        </p>
        <div className="mx-auto mt-6 max-w-[400px] space-y-2 border border-dashed border-gold/50 bg-[#fbf6ec] px-5 py-4 text-left text-[12.5px]">
          <p className="flex justify-between gap-3"><span className="text-muted">Reference</span><span className="font-medium tracking-wider text-wine">PRH-EXP-{done.id.slice(0, 6)}</span></p>
          <p className="flex justify-between gap-3"><span className="text-muted">Looking for</span><span className="text-right font-medium text-ink">{done.occasion}</span></p>
          {done.preferred_date && (
            <p className="flex justify-between gap-3"><span className="text-muted">Preferred date</span><span className="font-medium text-ink">{new Date(done.preferred_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span></p>
          )}
          {done.preferred_time && (
            <p className="flex justify-between gap-3"><span className="text-muted">Preferred time</span><span className="text-right font-medium text-ink">{done.preferred_time}</span></p>
          )}
        </div>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={`https://wa.me/${waNumber}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="btn btn-wine">
            <MessageCircle size={15} /> Message us on WhatsApp
          </a>
          <Link href="/shop" className="btn btn-outline">
            Browse Sarees <ArrowRight size={14} />
          </Link>
        </div>
        <button
          type="button"
          onClick={() => { setDone(null); setForm({ name: "", email: "", phone: "", occasion: "", city: "", preferred_date: "", preferred_time: "", budget: "", message: "" }); }}
          className="mt-5 text-[11px] font-medium uppercase tracking-[0.18em] text-muted underline underline-offset-4 hover:text-wine"
        >
          Book another consultation
        </button>
      </div>
    );
  }

  const inputClass = (key: string) => cn("field", errors[key] && "border-[#b33a3a]");

  return (
    <form onSubmit={submit} noValidate className="border border-[#e7dccb] bg-ivory p-6 shadow-[0_28px_70px_-48px_rgba(58,11,24,0.55)] md:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-[#fbf5ea] text-gold"><CalendarDays size={18} strokeWidth={1.5} /></span>
        <div>
          <h2 className="font-display text-[28px] leading-none text-wine">Book your free consultation</h2>
          <p className="mt-1 text-[12px] text-muted">20 minutes · Video call, WhatsApp or in-studio · No obligation</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="ex-name">Full name *</label>
          <input id="ex-name" className={inputClass("name")} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Ananya Sharma" autoComplete="name" />
          {errors.name && <p className="mt-1 text-[11.5px] text-[#a33]">{errors.name}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="ex-phone">Mobile / WhatsApp number *</label>
          <input id="ex-phone" className={inputClass("phone")} value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 98400 12345" autoComplete="tel" inputMode="tel" />
          {errors.phone && <p className="mt-1 text-[11.5px] text-[#a33]">{errors.phone}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="ex-email">Email address *</label>
          <input id="ex-email" type="email" className={inputClass("email")} value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" autoComplete="email" />
          {errors.email && <p className="mt-1 text-[11.5px] text-[#a33]">{errors.email}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="ex-city">City</label>
          <input id="ex-city" className="field" value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Chennai" autoComplete="address-level2" />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="ex-occasion">What are you shopping for? *</label>
          <select id="ex-occasion" className={inputClass("occasion")} value={form.occasion} onChange={(e) => set("occasion", e.target.value)}>
            <option value="">Select an occasion</option>
            {OCCASIONS.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
          {errors.occasion && <p className="mt-1 text-[11.5px] text-[#a33]">{errors.occasion}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="ex-date">Preferred date</label>
          <input id="ex-date" type="date" min={today} className="field" value={form.preferred_date} onChange={(e) => set("preferred_date", e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="ex-time">Preferred time</label>
          <select id="ex-time" className="field" value={form.preferred_time} onChange={(e) => set("preferred_time", e.target.value)}>
            <option value="">Any time</option>
            {TIMES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="ex-budget">Budget range</label>
          <div className="flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => set("budget", form.budget === b ? "" : b)}
                className={cn(
                  "border px-3.5 py-2 text-[11.5px] transition-colors",
                  form.budget === b ? "border-wine bg-wine text-gold-pale" : "border-[#d9ccba] bg-cream text-[#5e4c48] hover:border-wine",
                )}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="ex-message">Tell us a little more (optional)</label>
          <textarea
            id="ex-message"
            rows={3}
            className="field resize-none"
            value={form.message}
            onChange={(e) => set("message", e.target.value)}
            placeholder="The occasion, colours you love, a saree you've saved, wedding dates…"
          />
        </div>
      </div>

      {submitError && <p className="mt-4 border border-[#eccaca] bg-[#fbf1f1] px-3.5 py-2.5 text-[12.5px] text-[#8f2c2c]">{submitError}</p>}

      <button type="submit" disabled={loading} className="btn btn-wine mt-6 w-full">
        {loading ? <Loader2 size={15} className="animate-spin" /> : <CalendarDays size={15} />}
        {loading ? "Requesting your slot…" : "Request My Consultation"}
      </button>
      <p className="mt-3 flex items-center justify-center gap-2 text-[11px] text-muted">
        <Check size={13} className="text-gold" /> Free consultation · We never share your details · No spam calls
      </p>
      <p className="mt-1 text-center text-[11px] text-muted">
        Prefer to talk now? Call <a href={`tel:${phone.replace(/\s/g, "")}`} className="font-medium text-wine underline decoration-gold underline-offset-2">{phone}</a>
      </p>
    </form>
  );
}
