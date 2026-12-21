"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    try {
      const list = JSON.parse(localStorage.getItem("prahamya_newsletter") || "[]");
      if (!list.includes(email)) list.push(email);
      localStorage.setItem("prahamya_newsletter", JSON.stringify(list));
    } catch {
      /* ignore */
    }
    setDone(true);
  };

  if (done) {
    return (
      <p className="flex items-center gap-2.5 text-[13px] text-gold-pale">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold text-[#2a0812]">
          <Check size={13} strokeWidth={2.5} />
        </span>
        Welcome to the Prahamya circle. Your first letter is on its way.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="flex max-w-[380px] items-center border-b border-gold/45">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email address"
        aria-label="Email address for newsletter"
        className="h-11 flex-1 bg-transparent text-[13.5px] font-light tracking-wide text-gold-pale outline-none placeholder:text-gold-pale/40"
      />
      <button
        type="submit"
        className="flex h-11 items-center gap-2 px-2 text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold transition-colors hover:text-gold-pale"
      >
        Join <ArrowRight size={13} />
      </button>
    </form>
  );
}
