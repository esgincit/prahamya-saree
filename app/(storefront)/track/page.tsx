import type { Metadata } from "next";
import { TrackForm } from "@/components/orders/TrackForm";

export const metadata: Metadata = {
  title: "Track Your Order — Live Order Tracking",
  description: "Follow your Prahamya order in real time, from our atelier to your doorstep.",
};

export default function TrackPage() {
  return (
    <section className="paper-texture relative overflow-hidden py-12 md:py-20">
      <div className="pointer-events-none absolute -left-24 top-20 h-[360px] w-[360px] rounded-full bg-gold/10 blur-3xl" />
      <div className="shell relative">
        <TrackForm />
      </div>
    </section>
  );
}
