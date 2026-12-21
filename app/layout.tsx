import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001"),
  title: {
    default: "Prahamya — Authentic Handwoven Sarees | Authentrix Sarees",
    template: "%s | Prahamya",
  },
  description:
    "Prahamya is a marketplace for authentic handwoven sarees — Kanjivarams, Banarasis, Chanderis, handloom cottons and more, sourced directly from India's master weavers.",
  keywords: ["Prahamya", "sarees", "Kanjivaram", "Banarasi", "handloom", "bridal sarees", "authentic sarees"],
  icons: { icon: "/icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#2a0812",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
