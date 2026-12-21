import type { BlogPost, Product, SiteSettings } from "./types";

export const SITE_NAME = "Prahamya";
export const SITE_LEGAL_NAME = "Prahamya — Authentrix Sarees";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001").replace(/\/+$/, "");
export const DEFAULT_OG_IMAGE = "/images/og-image.jpg";

export const SEO_KEYWORDS = [
  "best sarees in Bangalore",
  "best sarees in Bengaluru",
  "authentic sarees",
  "authentic handwoven sarees",
  "buy sarees online Bangalore",
  "Kanjivaram sarees Bangalore",
  "Banarasi sarees online India",
  "bridal sarees Bangalore",
  "handloom sarees online",
  "all India shipping sarees",
  "Prahamya sarees",
  "silk mark certified sarees",
];

export const DEFAULT_DESCRIPTION =
  "Shop the best authentic handwoven sarees in Bangalore with all-India shipping. Prahamya brings you Silk Mark Kanjivarams, Banarasis, Chanderis and handloom cottons direct from master weavers.";

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function absoluteAsset(path: string): string {
  return /^https?:\/\//i.test(path) ? path : absoluteUrl(path);
}

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function organizationSchema(settings?: Pick<SiteSettings, "contact">) {
  const contact = settings?.contact;
  const sameAs: string[] = [];
  if (contact?.instagram) sameAs.push(contact.instagram);
  return {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    "@id": ORG_ID,
    name: SITE_NAME,
    legalName: SITE_LEGAL_NAME,
    alternateName: ["Prahamya Sarees", "Prahamya Authentrix Sarees"],
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/images/logo.webp"),
      width: 900,
      height: 600,
    },
    image: [absoluteUrl(DEFAULT_OG_IMAGE), absoluteUrl("/images/products/29049336.jpg")],
    description:
      "Prahamya is an online marketplace for authentic handwoven sarees — Kanjivarams, Banarasis, Chanderis, cottons and bridal silks — sourced directly from master weavers and delivered to Bangalore and across India.",
    slogan: "Six yards of quiet luxury. Authentic sarees, woven for you.",
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    paymentAccepted: "UPI, Credit Card, Debit Card, Net Banking, Cash on Delivery",
    address: {
      "@type": "PostalAddress",
      streetAddress: "No. 12, Temple Street, T. Nagar",
      addressLocality: "Chennai",
      addressRegion: "Tamil Nadu",
      postalCode: "600017",
      addressCountry: "IN",
    },
    areaServed: [
      { "@type": "City", name: "Bangalore", alternateName: "Bengaluru", containedInPlace: { "@type": "State", name: "Karnataka" } },
      { "@type": "Country", name: "India" },
    ],
    serviceArea: [
      { "@type": "City", name: "Bangalore" },
      { "@type": "Country", name: "India" },
    ],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "10:00",
      closes: "19:00",
    },
    telephone: contact?.phone || "+91 98480 12345",
    email: contact?.email || "care@prahamya.com",
    sameAs: sameAs.length ? sameAs : undefined,
    knowsAbout: [
      "Authentic handwoven sarees",
      "Kanjivaram silk sarees",
      "Banarasi sarees",
      "Bridal sarees",
      "Handloom cotton sarees",
      "Best sarees in Bangalore",
      "All India saree shipping",
    ],
    makesOffer: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "All-India insured saree shipping" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Complimentary saree styling consultation" } },
    ],
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: "Prahamya — Authentrix Sarees",
    description: DEFAULT_DESCRIPTION,
    inLanguage: "en-IN",
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbSchema(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function productSchema(product: Product, path = `/product/${product.slug}`) {
  const url = absoluteUrl(path);
  const inStock = product.is_active && product.stock > 0;
  const images = (product.images ?? []).map((img) => absoluteAsset(img));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    description: product.short_description || product.description,
    sku: product.sku,
    mpn: product.sku,
    image: images.length ? images : [absoluteUrl(DEFAULT_OG_IMAGE)],
    url,
    category: product.category_slug,
    color: product.color,
    material: product.fabric,
    brand: { "@type": "Brand", name: SITE_NAME },
    manufacturer: { "@id": ORG_ID },
    countryOfOrigin: { "@type": "Country", name: "India" },
    ...(product.review_count > 0 && product.rating > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.review_count,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      "@id": `${url}#offer`,
      url,
      priceCurrency: "INR",
      price: Number(product.price),
      priceValidUntil: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90).toISOString().slice(0, 10),
      itemCondition: "https://schema.org/NewCondition",
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@id": ORG_ID },
      areaServed: [
        { "@type": "City", name: "Bangalore" },
        { "@type": "Country", name: "India" },
      ],
    },
  };
}

export function itemListSchema(opts: { name: string; description?: string; products: Product[]; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: opts.name,
    description: opts.description,
    numberOfItems: opts.products.length,
    itemListElement: opts.products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      url: absoluteUrl(`/product/${p.slug}`),
    })),
  };
}

export function collectionPageSchema(opts: {
  name: string;
  description: string;
  path: string;
  products: Product[];
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absoluteUrl(opts.path)}#collection`,
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    isPartOf: { "@id": WEBSITE_ID },
    primaryImageOfPage: opts.image ? absoluteAsset(opts.image) : undefined,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: opts.products.length,
      itemListElement: opts.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
        url: absoluteUrl(`/product/${p.slug}`),
      })),
    },
  };
}

export function faqSchema(faqs: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function articleSchema(post: BlogPost, path = `/blogs/${post.slug}`) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.excerpt,
    image: [absoluteAsset(post.cover_image)],
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
    author: { "@type": "Person", name: post.author },
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    articleSection: post.category,
    inLanguage: "en-IN",
    isPartOf: { "@id": WEBSITE_ID },
  };
}
