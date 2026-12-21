"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Star } from "lucide-react";
import { cn, formatDate } from "@/lib/format";

const LABELS: Record<number, string> = {
  0: "Tap a star to rate",
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Loved it!",
};

export interface OrderRatingResult {
  rating: number;
  review: string | null;
  rated_at: string;
}

export function OrderRating({
  orderNumber,
  token,
  contact,
  initialRating = null,
  initialReview = null,
  initialRatedAt = null,
  onRated,
  className,
}: {
  orderNumber: string;
  token?: string | null;
  contact?: string | null;
  initialRating?: number | null;
  initialReview?: string | null;
  initialRatedAt?: string | null;
  onRated?: (result: OrderRatingResult) => void;
  className?: string;
}) {
  const [rating, setRating] = useState<number>(initialRating ?? 0);
  const [hover, setHover] = useState<number>(0);
  const [review, setReview] = useState<string>(initialReview ?? "");
  const [ratedAt, setRatedAt] = useState<string | null>(initialRatedAt);
  const [editing, setEditing] = useState<boolean>(initialRating == null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep in sync with polling / realtime updates while the user isn't actively editing.
  useEffect(() => {
    if (editing) return;
    setRating(initialRating ?? 0);
    setReview(initialReview ?? "");
    setRatedAt(initialRatedAt);
  }, [initialRating, initialReview, initialRatedAt, editing]);

  const submit = async () => {
    if (rating < 1) {
      setError("Please tap a star to choose your rating.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}/rating`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: token || undefined,
          contact: token ? undefined : contact || undefined,
          rating,
          review: review.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "We couldn't save your rating right now. Please try again.");
        return;
      }
      const saved: OrderRatingResult = {
        rating: Number(data.rating),
        review: data.review ?? null,
        rated_at: data.rated_at,
      };
      setRating(saved.rating);
      setReview(saved.review ?? "");
      setRatedAt(saved.rated_at);
      setEditing(false);
      onRated?.(saved);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  // ───────── Saved view ─────────
  if (!editing && rating > 0) {
    return (
      <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between", className)}>
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="flex items-center gap-0.5" aria-label={`You rated this order ${rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={18}
                  strokeWidth={1.4}
                  fill={n <= rating ? "currentColor" : "none"}
                  className={n <= rating ? "text-gold" : "text-[#d5c5ad]"}
                />
              ))}
            </span>
            <span className="ml-1 text-[12.5px] font-medium text-wine">{rating}.0 / 5</span>
            <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#e9f3ec] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-forest">
              <Check size={10} strokeWidth={3} /> {LABELS[rating]}
            </span>
          </div>
          {review && (
            <p className="mt-2 max-w-[600px] font-display text-[18px] italic leading-[1.55] text-[#3b2b2a]">
              &ldquo;{review}&rdquo;
            </p>
          )}
          <p className="mt-1.5 text-[11px] text-muted">
            Thank you for rating your order{ratedAt ? ` · ${formatDate(ratedAt)}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setEditing(true);
          }}
          className="btn-link shrink-0 self-start text-[10px]"
        >
          Edit rating
        </button>
      </div>
    );
  }

  // ───────── Editing view ─────────
  const active = hover || rating;
  return (
    <div className={className}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-wine">
          {initialRating ? "Update your rating" : "How was your order?"}
        </p>
        <span className="text-[11.5px] text-muted">{LABELS[active] ?? "Tap a star to rate"}</span>
      </div>

      <div className="mt-2 flex items-center gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Order star rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n === 1 ? "" : "s"} — ${LABELS[n]}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => {
              setRating(n);
              setError(null);
            }}
            className="rounded-sm p-0.5 transition-transform duration-150 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
          >
            <Star
              size={30}
              strokeWidth={1.35}
              fill={n <= active ? "currentColor" : "none"}
              className={cn("transition-colors", n <= active ? "text-gold" : "text-[#cfbea3]")}
            />
          </button>
        ))}
      </div>

      <textarea
        value={review}
        onChange={(e) => setReview(e.target.value)}
        rows={2}
        maxLength={600}
        placeholder="Share a few words (optional) — the weave, the packaging, the delivery…"
        className="mt-3 w-full resize-none rounded-sm border border-[#e0d4c2] bg-[#fffdf9] px-3 py-2.5 text-[13px] leading-relaxed text-ink outline-none transition-colors placeholder:text-[#a99a92] focus:border-gold"
      />

      {error && (
        <p className="mt-2 rounded-sm border border-[#eccaca] bg-[#fbf1f1] px-3 py-2 text-[12px] leading-relaxed text-[#8f2c2c]">{error}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => void submit()}
          disabled={saving || rating < 1}
          className="btn btn-wine !px-5 !py-2.5 !text-[10px] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Star size={13} />}
          {saving ? "Saving your rating…" : initialRating ? "Update Rating" : "Submit Rating"}
        </button>
        {initialRating && (
          <button
            type="button"
            onClick={() => {
              setRating(initialRating);
              setReview(initialReview ?? "");
              setError(null);
              setEditing(false);
            }}
            disabled={saving}
            className="rounded-sm border border-[#e2d7c7] px-4 py-2.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#6c5a56] transition-colors hover:border-wine hover:text-wine disabled:opacity-50"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
