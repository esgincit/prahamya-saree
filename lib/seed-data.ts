import type {
  BlogPost,
  Category,
  Coupon,
  Order,
  Product,
  SiteSettings,
  Testimonial,
} from "./types";

const img = (id: string) => `/images/products/${id}.jpg`;

export const defaultSettings: SiteSettings = {
  announcement: {
    text: "Complimentary shipping on orders above ₹2,999  ·  Handloom-certified weaves, woven by master artisans",
    is_active: true,
  },
  hero: {
    eyebrow: "The Wedding & Festive Edit · 2026",
    title: "Six yards of\nquiet luxury.",
    subtitle:
      "Handpicked Kanjivarams, Banarasis and heirloom handlooms — sourced directly from the looms of India, finished by hand, and delivered to your doorstep.",
    primary_label: "Explore the Edit",
    primary_link: "/shop",
    secondary_label: "Book a Styling Session",
    secondary_link: "/expert",
    image: img("29049336"),
    note_title: "Woven for the moments\nthat become memories.",
    note_text: "Every Prahamya saree carries the signature of the hands that made it.",
  },
  editorial_bride: {
    eyebrow: "The Bridal Atelier",
    title: "For the bride who\ncarries tradition\nwith grace.",
    text: "A handpicked trousseau of pure zari Kanjivarams, Banarasi katans and temple-border silks. Book a private appointment with our bridal stylist and we will help you curate every ceremony, from haldi to reception.",
    cta_label: "Shop the Bridal Edit",
    cta_link: "/collections/bride",
    image: img("12999437"),
  },
  editorial_gift: {
    eyebrow: "The Art of Gifting",
    title: "Give her six yards\nof heritage.",
    text: "Silk sarees arrive wrapped in muslin, tied with gold ribbon and nestled in a reusable heirloom trunk — with a handwritten note for the woman who means the world.",
    cta_label: "Discover Gift-Ready Sarees",
    cta_link: "/collections/gifting",
    image: img("39070874"),
  },
  store: {
    free_shipping_threshold: 2999,
    shipping_fee: 149,
    cod_enabled: true,
    online_enabled: true,
  },
  contact: {
    phone: "+91 98480 12345",
    email: "care@prahamya.com",
    whatsapp: "919840012345",
    address: "No. 12, Temple Street, T. Nagar, Chennai, Tamil Nadu 600017",
    hours: "Mon – Sat · 10:00 AM to 7:00 PM IST",
    instagram: "https://instagram.com/prahamya",
  },
  about: {
    eyebrow: "The House of Prahamya",
    title: "We don't sell sarees.\nWe carry forward a legacy.",
    text: "Prahamya began with a simple belief — that an authentic handwoven saree should need no middlemen, no markup and no compromise. We travel to weaving clusters across Kanchipuram, Varanasi, Chanderi and Bhagalpur to bring you heirlooms that honour the hands behind them. Every purchase pays the weaver fairly, preserves a dying craft and puts six yards of quiet luxury in your wardrobe.",
    image: img("10317106"),
  },
};

export const categories: Category[] = [
  {
    id: "c1000000-0000-0000-0000-000000000001",
    slug: "daily-wear",
    name: "Daily Wear",
    tagline: "Everyday handlooms, effortlessly elegant",
    description:
      "Breathable cottons, soft chanderis and easy linen blends for the everywoman. Light as a breeze, strong enough for the every day — from morning meetings to evening filter coffee.",
    image: img("28943543"),
    sort_order: 1,
    is_active: true,
  },
  {
    id: "c1000000-0000-0000-0000-000000000002",
    slug: "event",
    name: "Events & Soirées",
    tagline: "For the evenings you'll be remembered at",
    description:
      "Lustrous katan silks, hand-embroidered organzas and jewel-toned Kanjivarams for cocktails, receptions, temple festivals and every celebration in between.",
    image: img("29049398"),
    sort_order: 2,
    is_active: true,
  },
  {
    id: "c1000000-0000-0000-0000-000000000003",
    slug: "bride",
    name: "The Bride",
    tagline: "Heirloom silks for your once-in-a-lifetime",
    description:
      "Pure zari bridal Kanjivarams, Banarasi katan and Paithani heirlooms — personally inspected, hand-finished and blessed with the stories of the weavers who made them.",
    image: img("36951185"),
    sort_order: 3,
    is_active: true,
  },
  {
    id: "c1000000-0000-0000-0000-000000000004",
    slug: "kids",
    name: "Kids",
    tagline: "Little drapes for little celebrations",
    description:
      "Soft, skin-friendly and joyful traditional wear for your little ones. Ready-to-wear sarees, lehenga sarees and festive sets for Diwali, weddings and every excuse to twirl.",
    image: img("15142195"),
    sort_order: 4,
    is_active: true,
  },
  {
    id: "c1000000-0000-0000-0000-000000000005",
    slug: "gifting",
    name: "Gifting",
    tagline: "The gift she will remember for decades",
    description:
      "Gift-ready handwoven sarees presented in our signature muslin wrap and reusable heirloom trunk. A handwritten card, a silk mark and a story — every time.",
    image: img("39070874"),
    sort_order: 5,
    is_active: true,
  },
];

type ProductSeed = Partial<Product> & {
  id: string;
  slug: string;
  name: string;
  category_slug: string;
  price: number;
  mrp: number;
  stock: number;
  images: string[];
};

function makeProduct(seed: ProductSeed, index: number): Product {
  return {
    short_description: "",
    description: "",
    story:
      "Woven on traditional pit looms by our partner weaving families, each saree takes between four days and six weeks to complete. Slight variations in weave and motif are the signatures of a handmade heirloom.",
    sku: `PRH-${String(index + 1).padStart(3, "0")}`,
    fabric: "Handloom Silk",
    weave: "Handwoven",
    color: "Heritage",
    color_hex: "#7a1f2b",
    blouse_details: "Unstitched blouse piece (0.80 m) in matching fabric, attached at the reverse end.",
    saree_length: "5.50 m saree + 0.80 m blouse piece",
    care: ["Dry clean only", "Store wrapped in muslin", "Avoid direct perfume spray", "Air once every three months"],
    occasion: ["Festive"],
    badge: null,
    is_featured: false,
    is_active: true,
    rating: 4.8,
    review_count: 48,
    created_at: new Date(Date.UTC(2026, 10, 1 + index)).toISOString(),
    updated_at: new Date(Date.UTC(2026, 10, 1 + index)).toISOString(),
    ...seed,
  };
}

const rawProducts: ProductSeed[] = [
  // ───────────── DAILY WEAR ─────────────
  {
    id: "a1000000-0000-0000-0000-000000000001",
    slug: "aranya-handloom-cotton",
    name: "Aranya Handloom Cotton Saree",
    category_slug: "daily-wear",
    short_description: "Moss green handloom cotton with a woven temple border and a soft, breathable drape.",
    description:
      "A love letter to everyday elegance. The Aranya is woven in fine 80-count cotton with a plain body, a contrast woven temple border and a subtly textured pallu. It drapes in seconds, breathes through long days and only grows softer with every wash.",
    story:
      "Woven in Arani, Tamil Nadu — a cluster of weavers who have kept the craft alive for four generations. The border motif is inspired by the stepped gopurams of the local temple.",
    price: 2499,
    mrp: 3299,
    stock: 18,
    fabric: "Handloom Cotton",
    weave: "Jamdani",
    color: "Moss Green",
    color_hex: "#5f6f4e",
    blouse_details: "Unstitched 0.80 m blouse piece in matching cotton with woven border.",
    saree_length: "5.50 m saree + 0.80 m blouse piece",
    care: ["Hand wash in cold water", "Use mild detergent only", "Dry in shade", "Iron on medium heat"],
    occasion: ["Daily Wear", "Office", "Festive"],
    images: [img("35108774"), img("10317106"), img("14935628")],
    badge: "Bestseller",
    is_featured: true,
    rating: 4.9,
    review_count: 124,
  },
  {
    id: "a1000000-0000-0000-0000-000000000002",
    slug: "gulmohar-soft-cotton",
    name: "Gulmohar Soft Cotton Saree",
    category_slug: "daily-wear",
    short_description: "Sage green handwoven cotton with fine woven stripes — your new weekday favourite.",
    description:
      "Light, airy and quietly elegant. The Gulmohar features fine tonal stripes across a sage green body, finished with a neat selvedge and a contrast pallu. A saree that feels like a deep breath at the end of a long day.",
    story:
      "Woven by a women-led self-help collective near Kanchipuram. Every purchase supports their cooperative's children's education fund.",
    price: 1899,
    mrp: 2599,
    stock: 24,
    fabric: "Soft Cotton",
    weave: "Striped Handloom",
    color: "Sage Green",
    color_hex: "#8a9a7b",
    blouse_details: "Unstitched 0.80 m blouse piece in matching sage cotton.",
    care: ["Machine wash gentle", "Wash with similar colours", "Line dry in shade"],
    occasion: ["Daily Wear", "Office", "Lounge"],
    images: [img("28943593"), img("10317106"), img("14935628")],
    badge: "New",
    is_featured: true,
    rating: 4.7,
    review_count: 63,
  },
  {
    id: "a1000000-0000-0000-0000-000000000003",
    slug: "sindoori-cotton-silk",
    name: "Sindoori Cotton Silk Saree",
    category_slug: "daily-wear",
    short_description: "Rust-red cotton-silk with a fine gold zari border — festive enough for any day.",
    description:
      "A warm rust red that flatters every skin tone, woven in a cotton-silk blend with a slender antique gold border. The Sindoori is proof that everyday does not have to mean ordinary.",
    story:
      "The colour is inspired by the red earth of Chettinad and the sindoor worn by generations of women in our founder's family.",
    price: 2799,
    mrp: 3699,
    stock: 12,
    fabric: "Cotton Silk",
    weave: "Korvai",
    color: "Rust Red",
    color_hex: "#a84a32",
    blouse_details: "Unstitched 0.80 m contrast blouse in deep maroon cotton silk.",
    care: ["Dry clean recommended", "Gentle hand wash separately", "Iron on reverse"],
    occasion: ["Daily Wear", "Office", "Festive", "Pooja"],
    images: [img("28943543"), img("5439054"), img("10317106")],
    badge: "Handloom",
    is_featured: false,
    rating: 4.8,
    review_count: 51,
  },
  {
    id: "a1000000-0000-0000-0000-000000000004",
    slug: "kesari-chanderi",
    name: "Kesari Chanderi Saree",
    category_slug: "daily-wear",
    short_description: "Marigold Chanderi silk with a golden sheen and featherlight glossy finish.",
    description:
      "Woven in the historic town of Chanderi, this marigold saree has a translucent, glass-like sheen that catches the light beautifully. Its featherlight drape makes it a joy for long workdays and festive lunches alike.",
    story:
      "Handwoven on a pit loom using the traditional extra-weft technique that gives Chanderi its signature shimmer.",
    price: 3299,
    mrp: 4199,
    stock: 9,
    fabric: "Chanderi Silk",
    weave: "Extra-weft Butti",
    color: "Marigold",
    color_hex: "#d99a2b",
    blouse_details: "Unstitched 0.80 m brocade blouse piece in deep rust.",
    care: ["Dry clean only", "Store in muslin cloth", "Do not wring"],
    occasion: ["Daily Wear", "Office", "Festive", "Haldi"],
    images: [img("28943611"), img("38890438"), img("10317106")],
    badge: null,
    is_featured: false,
    rating: 4.8,
    review_count: 39,
  },
  {
    id: "a1000000-0000-0000-0000-000000000005",
    slug: "neelambari-linen",
    name: "Neelambari Linen Saree",
    category_slug: "daily-wear",
    short_description: "Charcoal handwoven linen with a slim gold stripe — understated, modern, forever.",
    description:
      "For the minimalist who still wants to turn heads. Pure 100-count linen in a deep charcoal, with a slim woven gold stripe near the pallu. Crisp, textured and made for the modern wardrobe.",
    story:
      "Woven in Bhagalpur, the silk city of Bihar, by weavers who have worked with linen for over three decades.",
    price: 2299,
    mrp: 2999,
    stock: 16,
    fabric: "Pure Linen",
    weave: "Handwoven Stripe",
    color: "Charcoal",
    color_hex: "#2f3033",
    blouse_details: "Unstitched 0.80 m charcoal linen blouse with gold stripe.",
    care: ["Dry clean for first wash", "Gentle machine wash later", "Iron while slightly damp"],
    occasion: ["Daily Wear", "Office", "Dinner"],
    images: [img("38701440"), img("14935628"), img("39070874")],
    badge: "Editor's Pick",
    is_featured: false,
    rating: 4.7,
    review_count: 44,
  },
  {
    id: "a1000000-0000-0000-0000-000000000006",
    slug: "madhubani-tussar",
    name: "Madhubani Tussar Saree",
    category_slug: "daily-wear",
    short_description: "Mehendi green tussar silk with hand-painted Madhubani motifs on the pallu.",
    description:
      "An artisanal tussar saree with a natural golden texture, hand-painted in Madhubani motifs by women artists of Bihar. The earthy mehendi green body is finished with a deep red border.",
    story:
      "Each saree carries roughly 18 hours of hand painting. The artists sign the pallu, making every piece a one-of-a-kind canvas.",
    price: 2199,
    mrp: 2899,
    stock: 21,
    fabric: "Tussar Silk",
    weave: "Hand-painted",
    color: "Mehendi Green",
    color_hex: "#587047",
    blouse_details: "Unstitched 0.80 m deep red tussar blouse piece.",
    care: ["Dry clean only", "Do not soak", "Iron on reverse with low heat"],
    occasion: ["Daily Wear", "Office", "Festive", "Pooja"],
    images: [img("28943571"), img("5439054"), img("10317106")],
    badge: null,
    is_featured: false,
    rating: 4.8,
    review_count: 57,
  },
  {
    id: "a1000000-0000-0000-0000-000000000007",
    slug: "kanak-linen-zari",
    name: "Kanak Linen Zari Saree",
    category_slug: "daily-wear",
    short_description: "Marigold linen with handwoven zari checks — a quiet festive mood for every day.",
    description:
      "A luminous marigold linen with a fine zari check running through the body and a contrasting woven border. Dress it up with gold hoops for a festive lunch, or wear it to work with a crisp blouse.",
    story:
      "Woven in a family-run workshop in Bhujodi, where the zari checks are still drawn by hand before weaving.",
    price: 3599,
    mrp: 4499,
    stock: 7,
    fabric: "Linen Zari",
    weave: "Zari Check",
    color: "Marigold",
    color_hex: "#e0a23a",
    blouse_details: "Unstitched 0.80 m maroon linen blouse with zari border.",
    care: ["Dry clean only", "Fold in muslin", "Avoid direct sunlight"],
    occasion: ["Daily Wear", "Office", "Festive"],
    images: [img("28943610"), img("5439054"), img("14935628")],
    badge: null,
    is_featured: false,
    rating: 4.6,
    review_count: 28,
  },

  // ───────────── EVENTS ─────────────
  {
    id: "a1000000-0000-0000-0000-000000000008",
    slug: "meenakshi-kanjivaram",
    name: "Meenakshi Kanjivaram Silk Saree",
    category_slug: "event",
    short_description: "Emerald green pure Kanjivaram with a contrast crimson border and gold zari.",
    description:
      "A pure mulberry silk Kanjivaram in deep emerald, woven with a traditional korvai crimson border and rich gold zari brocade across the body and pallu. Weighty, luminous and made to be handed down.",
    story:
      "Woven in Kanchipuram over 22 days by a third-generation master weaver. The pallu features the classic annam (swan) and rudraksham motifs.",
    price: 14999,
    mrp: 18999,
    stock: 6,
    fabric: "Pure Mulberry Silk",
    weave: "Kanjivaram · Korvai",
    color: "Emerald Green",
    color_hex: "#1e5b45",
    blouse_details: "Unstitched 0.80 m crimson silk blouse piece with gold zari border.",
    saree_length: "5.50 m saree + 0.80 m blouse piece",
    care: ["Dry clean only", "Store in muslin saree cover", "Refold every 3 months", "Keep away from naphthalene"],
    occasion: ["Wedding Guest", "Reception", "Festive", "Temple"],
    images: [img("29049358"), img("10317106"), img("5439054")],
    badge: "Bestseller",
    is_featured: true,
    rating: 4.9,
    review_count: 86,
  },
  {
    id: "a1000000-0000-0000-0000-000000000009",
    slug: "rajarani-banarasi-katan",
    name: "Rajarani Banarasi Katan Silk Saree",
    category_slug: "event",
    short_description: "Royal purple Banarasi katan silk with all-over gold jaal and a rich brocade pallu.",
    description:
      "Regal purple katan silk from the ghats of Varanasi, featuring an intricate all-over gold zari jaal, a magenta selvedge and a grand pallu. An outfit that needs no jewellery to announce itself.",
    story:
      "Woven in the Banaras brocade tradition using real silver-gold zari. The jaal pattern takes the weaver's family nearly three weeks on the loom.",
    price: 11999,
    mrp: 15499,
    stock: 8,
    fabric: "Katan Silk",
    weave: "Banarasi Brocade",
    color: "Royal Purple",
    color_hex: "#4b2d73",
    blouse_details: "Unstitched 0.80 m contrasting magenta brocade blouse piece.",
    saree_length: "5.50 m saree + 0.80 m blouse piece",
    care: ["Dry clean only", "Store rolled in muslin", "Never hang a silk saree"],
    occasion: ["Wedding Guest", "Reception", "Sangeet", "Festive"],
    images: [img("29049398"), img("10317113"), img("10317106")],
    badge: "Limited Edition",
    is_featured: false,
    rating: 4.9,
    review_count: 61,
  },
  {
    id: "a1000000-0000-0000-0000-000000000010",
    slug: "garnet-rani-katan",
    name: "Garnet Rani Katan Silk Saree",
    category_slug: "event",
    short_description: "Deep garnet katan silk with a fine zari butti scatter and a statement pallu.",
    description:
      "A rich garnet red katan silk with delicate gold butti motifs scattered across the body and a generously brocaded pallu. Classic, warm and endlessly flattering.",
    story:
      "A revival of a 1960s Banarasi pattern from our founder's grandmother's trousseau, recreated with master weavers in Varanasi.",
    price: 7999,
    mrp: 9999,
    stock: 14,
    fabric: "Katan Silk",
    weave: "Banarasi Kadhwa",
    color: "Garnet Red",
    color_hex: "#8e1f2f",
    blouse_details: "Unstitched 0.80 m gold brocade blouse piece.",
    care: ["Dry clean only", "Store in muslin", "Avoid spraying perfume on silk"],
    occasion: ["Wedding Guest", "Engagement", "Festive", "Diwali"],
    images: [img("28943579"), img("5439054"), img("10317113")],
    badge: null,
    is_featured: false,
    rating: 4.8,
    review_count: 42,
  },
  {
    id: "a1000000-0000-0000-0000-000000000011",
    slug: "aabha-hand-embroidered-organza",
    name: "Aabha Hand-Embroidered Organza Saree",
    category_slug: "event",
    short_description: "Midnight organza with delicate gold zardozi and sequin hand embroidery.",
    description:
      "Modern, featherlight and utterly romantic. Sheer midnight-black organza is hand-embroidered with gold zardozi vines and tiny sequins, finished with a satin-bound edge. Perfect for cocktail evenings and receptions.",
    story:
      "Hand embroidered over 120 hours by our karigar partners in Lucknow, each sequin placed by hand.",
    price: 6499,
    mrp: 8499,
    stock: 11,
    fabric: "Silk Organza",
    weave: "Zardozi Hand Embroidery",
    color: "Midnight Black",
    color_hex: "#18181c",
    blouse_details: "Unstitched 0.80 m black silk-satin blouse with embroidered sleeve border.",
    care: ["Dry clean only", "Store flat in tissue paper", "Do not iron directly on embroidery"],
    occasion: ["Cocktail", "Reception", "Sangeet", "Dinner"],
    images: [img("33703566"), img("5439054"), img("10317113")],
    badge: "New",
    is_featured: true,
    rating: 4.8,
    review_count: 34,
  },
  {
    id: "a1000000-0000-0000-0000-000000000012",
    slug: "padmini-mysore-silk",
    name: "Padmini Mysore Silk Saree",
    category_slug: "event",
    short_description: "Peacock teal Mysore crepe silk with a broad antique gold zari border.",
    description:
      "The understated sophistication of Mysore silk in a jewel-like teal. A smooth crepe body falls effortlessly, while the broad antique gold border and pallu add quiet grandeur.",
    story:
      "Woven at a century-old Mysore silk weaving unit, using pure mulberry silk and tested gold zari.",
    price: 15999,
    mrp: 19999,
    stock: 5,
    fabric: "Mysore Crepe Silk",
    weave: "Mysore Silk",
    color: "Peacock Teal",
    color_hex: "#1f6f78",
    blouse_details: "Unstitched 0.80 m teal silk blouse with antique gold border.",
    care: ["Dry clean only", "Store in muslin", "Refold periodically"],
    occasion: ["Reception", "Wedding Guest", "Festive", "Temple"],
    images: [img("32441377"), img("10317106"), img("5439054")],
    badge: "Heirloom",
    is_featured: false,
    rating: 4.9,
    review_count: 29,
  },
  {
    id: "a1000000-0000-0000-0000-000000000013",
    slug: "sonali-tissue-silk",
    name: "Sonali Tissue Silk Saree",
    category_slug: "event",
    short_description: "Burnt orange tissue silk with a molten gold sheen and handwoven stripe border.",
    description:
      "A glowing tissue silk saree in burnt orange that seems to hold the last light of the day. Lightweight, easy to drape and made for festive evenings and intimate celebrations.",
    story:
      "Tissue silk is woven with an extra fine metallic yarn — a technique perfected in Varanasi over generations.",
    price: 5499,
    mrp: 6999,
    stock: 17,
    fabric: "Tissue Silk",
    weave: "Banarasi Tissue",
    color: "Burnt Orange",
    color_hex: "#c25b2a",
    blouse_details: "Unstitched 0.80 m contrasting deep green silk blouse piece.",
    care: ["Dry clean only", "Store in muslin", "Handle zari with care"],
    occasion: ["Engagement", "Sangeet", "Festive", "Diwali"],
    images: [img("28943656"), img("5439054"), img("10317106")],
    badge: null,
    is_featured: false,
    rating: 4.8,
    review_count: 47,
  },
  {
    id: "a1000000-0000-0000-0000-000000000014",
    slug: "ratri-zari-georgette",
    name: "Ratri Zari Georgette Saree",
    category_slug: "event",
    short_description: "Midnight georgette with tone-on-tone zari and a shimmering sequin pallu.",
    description:
      "Fluid, glamorous and impossibly easy to carry. This midnight georgette saree is patterned with tone-on-tone zari and finished with a shimmering sequin pallu. A modern heirloom for late nights and celebrations.",
    story:
      "Woven and hand-finished in Surat by a family of zari artisans who have worked with film stylists for decades.",
    price: 4799,
    mrp: 5999,
    stock: 20,
    fabric: "Georgette",
    weave: "Zari & Sequin",
    color: "Midnight Black",
    color_hex: "#141417",
    blouse_details: "Unstitched 0.80 m black georgette blouse with sequin border.",
    care: ["Dry clean only", "Do not iron on sequins", "Hang on padded hanger"],
    occasion: ["Cocktail", "Sangeet", "Dinner", "Reception"],
    images: [img("33703541"), img("5439054"), img("10317113")],
    badge: "New",
    is_featured: false,
    rating: 4.7,
    review_count: 31,
  },

  // ───────────── BRIDE ─────────────
  {
    id: "a1000000-0000-0000-0000-000000000015",
    slug: "rani-bhava-bridal-kanjivaram",
    name: "Rani Bhava Bridal Kanjivaram",
    category_slug: "bride",
    short_description: "Crimson pure zari Kanjivaram with a heavy Mayil Chakram pallu — our bridal icon.",
    description:
      "The saree every Prahamya bride comes home to. Pure mulberry silk in a deep crimson, woven with 100% tested silver-gold zari. The grand pallu carries the sacred Mayil (peacock) Chakram motif, while the body is covered in fine diamond butti. A true heirloom.",
    story:
      "Created in collaboration with National Award-winning weaver Sri K. Murugan of Kanchipuram, this saree takes 48 days on the loom. Each piece is blessed at the Kanchi Kamakshi temple before it travels to you.",
    price: 28999,
    mrp: 34999,
    stock: 4,
    fabric: "Pure Mulberry Silk",
    weave: "Kanjivaram · Pure Zari",
    color: "Crimson Red",
    color_hex: "#8c1424",
    blouse_details: "Unstitched 0.80 m crimson silk blouse with heavy zari border; matching blouse tailoring available.",
    saree_length: "5.50 m saree + 0.80 m blouse piece",
    care: ["Dry clean only", "Store rolled in muslin", "Refold every 2 months", "Do not use naphthalene balls"],
    occasion: ["Bridal", "Muhurtham", "Reception", "Wedding"],
    images: [img("12999437"), img("10317106"), img("5439054")],
    badge: "Bridal Icon",
    is_featured: true,
    rating: 5.0,
    review_count: 73,
  },
  {
    id: "a1000000-0000-0000-0000-000000000016",
    slug: "vadhuvu-banarasi-bridal",
    name: "Vadhuvu Banarasi Bridal Saree",
    category_slug: "bride",
    short_description: "Sindoor red Banarasi katan with intricate kadhwa brocade and a regal heavy pallu.",
    description:
      "A bridal Banarasi in the auspicious shade of sindoor red, handwoven in pure katan silk with kadhwa brocade motifs that shine like temple gold. The heavy pallu is finished with hand-knotted tassels.",
    story:
      "Woven by the Ansari family in Varanasi's Madanpura neighbourhood, who have been weaving bridal Banarasis for seven generations.",
    price: 21999,
    mrp: 27999,
    stock: 5,
    fabric: "Katan Silk",
    weave: "Banarasi Kadhwa",
    color: "Sindoor Red",
    color_hex: "#a51c28",
    blouse_details: "Unstitched 0.80 m red brocade blouse piece with zari border.",
    saree_length: "5.50 m saree + 0.80 m blouse piece",
    care: ["Dry clean only", "Store in muslin cover", "Refold every 3 months"],
    occasion: ["Bridal", "Muhurtham", "Reception", "Sangeet"],
    images: [img("36951185"), img("10317106"), img("5439054")],
    badge: "Handwoven",
    is_featured: false,
    rating: 4.9,
    review_count: 45,
  },
  {
    id: "a1000000-0000-0000-0000-000000000017",
    slug: "riddhi-bridal-velvet",
    name: "Riddhi Bridal Velvet Saree",
    category_slug: "bride",
    short_description: "Scarlet silk-velvet saree with zardozi borders — for the winter bride.",
    description:
      "A contemporary bridal heirloom. Rich scarlet silk-velvet, edged with hand-embroidered zardozi borders and finished with a sweeping pallu. Designed for winter weddings and reception evenings.",
    story:
      "Hand-embroidered in Lucknow and constructed in our Chennai atelier over 30 days. Only a handful are made each season.",
    price: 17999,
    mrp: 22999,
    stock: 3,
    fabric: "Silk Velvet",
    weave: "Zardozi Hand Embroidery",
    color: "Scarlet",
    color_hex: "#a11723",
    blouse_details: "Unstitched 0.80 m velvet blouse with zardozi sleeve border.",
    care: ["Dry clean only", "Store flat or rolled, never hung", "Brush pile gently"],
    occasion: ["Bridal", "Reception", "Winter Wedding"],
    images: [img("35820386"), img("5439054"), img("10317113")],
    badge: "Only 3 left",
    is_featured: false,
    rating: 4.9,
    review_count: 22,
  },
  {
    id: "a1000000-0000-0000-0000-000000000018",
    slug: "shubhra-katan-bridal",
    name: "Shubhra Katan Silk Bridal Saree",
    category_slug: "bride",
    short_description: "Auspicious red katan silk with a traditional konia border and heavy zari pallu.",
    description:
      "A classic North Indian bridal drape in pure red katan silk, woven with a traditional konia (corner) border and a richly brocaded pallu. The deep red carries a subtle gold glow under light.",
    story:
      "The konia motif is a traditional Banarasi bridal detail, placed at the corner of the pallu to frame the drape.",
    price: 19999,
    mrp: 24999,
    stock: 6,
    fabric: "Katan Silk",
    weave: "Banarasi Brocade",
    color: "Vermilion Red",
    color_hex: "#b3222a",
    blouse_details: "Unstitched 0.80 m red brocade blouse piece.",
    care: ["Dry clean only", "Store in muslin", "Avoid hanging for long periods"],
    occasion: ["Bridal", "Muhurtham", "Reception"],
    images: [img("30169462"), img("10317106"), img("5439054")],
    badge: null,
    is_featured: false,
    rating: 4.8,
    review_count: 19,
  },
  {
    id: "a1000000-0000-0000-0000-000000000019",
    slug: "mangala-paithani-bridal",
    name: "Mangala Paithani Bridal Saree",
    category_slug: "bride",
    short_description: "Maharashtrian Paithani in ruby red with handwoven peacock and lotus pallu.",
    description:
      "An authentic Paithani from Yeola, Maharashtra, woven in pure silk with traditional tapestry-style motifs. The ruby red body meets an emerald-and-gold pallu featuring peacocks and lotus blooms — a true Maharashtrian bridal treasure.",
    story:
      "Handwoven on a traditional loom with 14,000 silk threads in the warp. A single Paithani takes our weaver couple almost two months to complete.",
    price: 23999,
    mrp: 29999,
    stock: 7,
    fabric: "Pure Silk",
    weave: "Paithani",
    color: "Ruby Red",
    color_hex: "#9c1c2c",
    blouse_details: "Unstitched 0.80 m contrast peacock-green brocade blouse piece.",
    saree_length: "5.50 m saree + 0.80 m blouse piece",
    care: ["Dry clean only", "Store in muslin", "Refold periodically"],
    occasion: ["Bridal", "Muhurtham", "Festive", "Reception"],
    images: [img("19284703"), img("10317106"), img("5439054")],
    badge: "Handwoven",
    is_featured: false,
    rating: 4.9,
    review_count: 26,
  },
  {
    id: "a1000000-0000-0000-0000-000000000020",
    slug: "anantha-temple-border-bridal",
    name: "Anantha Temple Border Bridal Saree",
    category_slug: "bride",
    short_description: "Bridal red Kanjivaram with a towering temple border and traditional zari motifs.",
    description:
      "The Anantha features a broad temple (gopuram) border that frames the drape like a sacred arch. Woven in pure silk with gold zari in a rich bridal red, it is a tribute to South Indian temple architecture.",
    story:
      "Inspired by the towering gopuram of the Srivilliputhur Andal temple. Woven by master weavers in Kanchipuram.",
    price: 25999,
    mrp: 31999,
    stock: 3,
    fabric: "Pure Mulberry Silk",
    weave: "Kanjivaram · Temple Border",
    color: "Bridal Red",
    color_hex: "#a01d2d",
    blouse_details: "Unstitched 0.80 m red silk blouse with matching temple zari border.",
    care: ["Dry clean only", "Store rolled in muslin", "Refold every 2 months"],
    occasion: ["Bridal", "Muhurtham", "Temple Wedding"],
    images: [img("12037508"), img("10317106"), img("5439054")],
    badge: "Limited Edition",
    is_featured: false,
    rating: 5.0,
    review_count: 17,
  },

  // ───────────── KIDS ─────────────
  {
    id: "a1000000-0000-0000-0000-000000000021",
    slug: "chandni-kids-silk-saree",
    name: "Chandni Kids Silk Saree",
    category_slug: "kids",
    short_description: "A cheerful red and green kids' saree set with soft lining — twirl-approved.",
    description:
      "Festive dressing made easy. This soft-art silk kids' saree comes with a pre-stitched pleated skirt, a comfortable cotton-lined blouse and a ready-to-drape pallu. Designed for little ones who love to twirl.",
    story:
      "Crafted in our Chennai atelier from soft-art silk that is gentle on delicate skin, with no scratchy zari on the inside.",
    price: 1999,
    mrp: 2599,
    stock: 22,
    fabric: "Soft Art Silk",
    weave: "Ready-to-Wear",
    color: "Festive Red",
    color_hex: "#c8232c",
    blouse_details: "Ready-to-wear blouse with soft cotton lining. Sizes 2–10 years.",
    saree_length: "Pre-stitched skirt with adjustable drawstring",
    care: ["Gentle hand wash", "Do not bleach", "Iron on low heat"],
    occasion: ["Kids", "Festive", "Diwali", "Wedding"],
    images: [img("15142195"), img("18983041"), img("18983063")],
    badge: "Kids Favourite",
    is_featured: false,
    rating: 4.9,
    review_count: 64,
  },
  {
    id: "a1000000-0000-0000-0000-000000000022",
    slug: "little-meenakshi-lehenga-saree",
    name: "Little Meenakshi Lehenga Saree",
    category_slug: "kids",
    short_description: "Pink and green lehenga saree with a twirl-worthy flared skirt and gold trim.",
    description:
      "Half lehenga, half saree, full festive magic. The Little Meenakshi pairs a flared pink skirt with a contrast green blouse, a gold-trimmed dupatta pallu and a tiny kamarbandh — no pins required.",
    story:
      "Designed by our in-house kidswear team, tested by real six-year-olds for maximum twirl factor. Every seam is soft-finished by hand.",
    price: 2499,
    mrp: 3199,
    stock: 15,
    fabric: "Art Silk & Georgette",
    weave: "Lehenga Saree",
    color: "Rose Pink",
    color_hex: "#d76a86",
    blouse_details: "Ready-to-wear green blouse with gold trim. Sizes 2–10 years.",
    saree_length: "Pre-stitched lehenga skirt with dupatta pallu",
    care: ["Dry clean recommended", "Gentle hand wash separately", "Iron on reverse"],
    occasion: ["Kids", "Festive", "Wedding", "Diwali"],
    images: [img("27602991"), img("18983063"), img("18983041")],
    badge: null,
    is_featured: false,
    rating: 4.8,
    review_count: 38,
  },
  {
    id: "a1000000-0000-0000-0000-000000000023",
    slug: "bala-festive-lehenga-saree",
    name: "Bala Festive Lehenga Saree",
    category_slug: "kids",
    short_description: "Marigold yellow lehenga saree with mirror-work blouse — made for haldi mornings.",
    description:
      "Sunshine in a garment. The Bala features a marigold flared lehenga skirt with a delicate gota border, a mirror-work blouse and a tasseled dupatta. Perfect for haldi, mehendi and festive mornings.",
    story:
      "Inspired by Rajasthani leheriya and gota work, reimagined in comfortable, child-friendly fabrics.",
    price: 2799,
    mrp: 3499,
    stock: 12,
    fabric: "Cotton Silk",
    weave: "Lehenga Saree",
    color: "Marigold",
    color_hex: "#e2a02c",
    blouse_details: "Ready-to-wear mirror-work blouse. Sizes 2–10 years.",
    saree_length: "Pre-stitched lehenga skirt with dupatta",
    care: ["Gentle hand wash", "Do not soak", "Iron on low heat"],
    occasion: ["Kids", "Haldi", "Festive", "Wedding"],
    images: [img("18983041"), img("15142195"), img("27602995")],
    badge: null,
    is_featured: false,
    rating: 4.8,
    review_count: 27,
  },
  {
    id: "a1000000-0000-0000-0000-000000000024",
    slug: "nanhi-rani-ready-to-wear-saree",
    name: "Nanhi Rani Ready-to-Wear Saree",
    category_slug: "kids",
    short_description: "Teal and gold ready-to-wear kids' saree with a grown-up silhouette and easy elastic waist.",
    description:
      "For the little girl who wants to dress just like mamma. A teal pleated saree with a shimmering gold pallu, a matching blouse and an elastic waist that makes dressing fuss-free.",
    story:
      "A bestseller from our festive kids' collection, made in soft art silk with all trims kept gentle against the skin.",
    price: 2299,
    mrp: 2999,
    stock: 18,
    fabric: "Soft Art Silk",
    weave: "Ready-to-Wear",
    color: "Peacock Teal",
    color_hex: "#1f7a82",
    blouse_details: "Ready-to-wear blouse with soft lining. Sizes 2–10 years.",
    care: ["Gentle hand wash", "Dry in shade", "Iron on reverse"],
    occasion: ["Kids", "Festive", "Wedding"],
    images: [img("27602995"), img("27602991"), img("15142195")],
    badge: "New",
    is_featured: false,
    rating: 4.7,
    review_count: 19,
  },
  {
    id: "a1000000-0000-0000-0000-000000000025",
    slug: "pari-festive-lehenga-set",
    name: "Pari Festive Lehenga Set",
    category_slug: "kids",
    short_description: "Rani pink and orange festive lehenga set with a soft net dupatta.",
    description:
      "A vibrant rani pink lehenga with an ornate orange border and a lightweight net dupatta. Twirl-friendly, photo-ready and soft enough for a full day of celebration.",
    story:
      "Hand-finished with soft gota trim and a hidden comfort waistband. Designed to be handed down to little sisters and cousins.",
    price: 3199,
    mrp: 3999,
    stock: 9,
    fabric: "Art Silk & Soft Net",
    weave: "Lehenga Set",
    color: "Rani Pink",
    color_hex: "#c42a68",
    blouse_details: "Ready-to-wear blouse with soft cotton lining. Sizes 2–10 years.",
    care: ["Dry clean recommended", "Steam iron only", "Store flat"],
    occasion: ["Kids", "Festive", "Wedding", "Reception"],
    images: [img("18983063"), img("27602991"), img("18983041")],
    badge: null,
    is_featured: false,
    rating: 4.8,
    review_count: 23,
  },

  // ───────────── GIFTING ─────────────
  {
    id: "a1000000-0000-0000-0000-000000000026",
    slug: "heirloom-silk-gift-box",
    name: "The Heirloom Silk Gift Box",
    category_slug: "gifting",
    short_description: "A handpicked pure silk saree in sapphire blue, presented in our signature keepsake trunk.",
    description:
      "The most thoughtful gift you can give a woman who loves tradition. A handpicked sapphire-blue pure silk saree with antique gold zari, nestled in muslin inside a reusable heirloom trunk with a handwritten note and a silk mark certificate.",
    story:
      "Each gift box is packed by our concierge team in Chennai, with the note written in your words. Complimentary gift wrapping and discreet invoicing included.",
    price: 8499,
    mrp: 10999,
    stock: 10,
    fabric: "Pure Silk",
    weave: "Banarasi Silk",
    color: "Sapphire Blue",
    color_hex: "#244c7a",
    blouse_details: "Unstitched 0.80 m sapphire blue brocade blouse piece.",
    care: ["Dry clean only", "Store in muslin", "Keep the trunk in a cool, dry place"],
    occasion: ["Gifting", "Diwali", "Anniversary", "Wedding"],
    images: [img("38890438"), img("39070874"), img("10317106")],
    badge: "Gift Ready",
    is_featured: true,
    rating: 4.9,
    review_count: 52,
  },
  {
    id: "a1000000-0000-0000-0000-000000000027",
    slug: "silk-zari-gift-hamper-ivory",
    name: "Ivory Silk & Zari Gift Hamper",
    category_slug: "gifting",
    short_description: "Ivory handwoven silk with a purple-gold temple border, wrapped for the woman who has everything.",
    description:
      "A serene ivory silk saree with a purple and lime temple border, paired with a matching fabric pouch and a hand-poured jasmine candle. Arrives wrapped in cream muslin with a gold seal.",
    story:
      "Curated as a complete gifting ritual — the saree, a note, a fragrance and a reusable wrap. No plastic, no noise.",
    price: 5999,
    mrp: 7499,
    stock: 14,
    fabric: "Handwoven Silk",
    weave: "Temple Border",
    color: "Ivory",
    color_hex: "#ece2d0",
    blouse_details: "Unstitched 0.80 m contrasting purple silk blouse piece.",
    care: ["Dry clean only", "Store in muslin", "Keep candle away from saree"],
    occasion: ["Gifting", "Housewarming", "Diwali", "Anniversary"],
    images: [img("39070874"), img("38890438"), img("14935628")],
    badge: null,
    is_featured: false,
    rating: 4.8,
    review_count: 31,
  },
  {
    id: "a1000000-0000-0000-0000-000000000028",
    slug: "bridal-trousseau-trunk",
    name: "The Bridal Trousseau Trunk",
    category_slug: "gifting",
    short_description: "Three handpicked heirloom sarees in a handcrafted trunk — the ultimate bridal gift.",
    description:
      "For the bride who is about to begin forever. A curated trunk of three handpicked sarees — a Kanjivaram, a Banarasi and a handloom silk — each wrapped in muslin, with individual notes explaining the weave and the weaver.",
    story:
      "Our most loved bridal gift. Our stylist personally curates the three sarees based on the bride's colours, ceremonies and personality. Allow 5–7 days for curation.",
    price: 24999,
    mrp: 29999,
    stock: 4,
    fabric: "Pure Silk Assortment",
    weave: "Curated Set of 3",
    color: "Heritage Assortment",
    color_hex: "#8e1f2f",
    blouse_details: "Three unstitched blouse pieces included, one with each saree.",
    saree_length: "Three 5.50 m sarees + 0.80 m blouse piece each",
    care: ["Dry clean only", "Store each saree in its muslin sleeve", "Refold every 3 months"],
    occasion: ["Gifting", "Bridal", "Wedding", "Trousseau"],
    images: [img("10317106"), img("38890438"), img("5439054")],
    badge: "Luxury Gifting",
    is_featured: false,
    rating: 5.0,
    review_count: 14,
  },
  {
    id: "a1000000-0000-0000-0000-000000000029",
    slug: "festive-ritual-saree-box",
    name: "Festive Ritual Saree Box",
    category_slug: "gifting",
    short_description: "A crimson handwoven silk saree with a brass diya and hand-lettered card.",
    description:
      "A thoughtful gift for Diwali, housewarmings and new beginnings. A crimson handwoven silk saree with all-over woven motifs, paired with a small brass diya and a hand-lettered card in a festive red box.",
    story:
      "Packed with recycled paper, seed paper tags and zero plastic — a gift that is as kind to the planet as it is to the receiver.",
    price: 6499,
    mrp: 7999,
    stock: 16,
    fabric: "Handwoven Silk",
    weave: "Banarasi Tanchoi",
    color: "Crimson",
    color_hex: "#8f1e2a",
    blouse_details: "Unstitched 0.80 m gold brocade blouse piece.",
    care: ["Dry clean only", "Store in muslin", "Keep away from moisture"],
    occasion: ["Gifting", "Diwali", "Housewarming", "Festive"],
    images: [img("5439054"), img("10317113"), img("10317106")],
    badge: "Gift Ready",
    is_featured: false,
    rating: 4.9,
    review_count: 36,
  },
  {
    id: "a1000000-0000-0000-0000-000000000030",
    slug: "maa-handwoven-cotton-gift-set",
    name: "Maa Handwoven Cotton Gift Set",
    category_slug: "gifting",
    short_description: "A soft pink handloom cotton saree with a matching blouse and a hand-block pouch.",
    description:
      "For the woman who gave you everything. A soft pink handloom cotton saree, comfortable enough for her everyday and beautiful enough for her celebrations, paired with a hand-block printed pouch and a handwritten note.",
    story:
      "Our most-gifted saree for Mother's Day, birthdays and thank-yous. Each note is lettered by our in-house calligrapher.",
    price: 3999,
    mrp: 4999,
    stock: 13,
    fabric: "Handloom Cotton",
    weave: "Handwoven",
    color: "Rose Pink",
    color_hex: "#d96c87",
    blouse_details: "Unstitched 0.80 m matching cotton blouse piece.",
    care: ["Hand wash separately", "Dry in shade", "Iron on medium heat"],
    occasion: ["Gifting", "Mother's Day", "Birthday", "Daily Wear"],
    images: [img("35463259"), img("14935628"), img("39070874")],
    badge: null,
    is_featured: false,
    rating: 4.9,
    review_count: 41,
  },
];

export const products: Product[] = rawProducts.map(makeProduct);

export const blogPosts: BlogPost[] = [
  {
    id: "b1000000-0000-0000-0000-000000000001",
    slug: "art-of-the-kanjivaram",
    title: "The Art of the Kanjivaram: A Weave Woven in Gold",
    excerpt:
      "From the temple town of Kanchipuram to a bride's mandap, the Kanjivaram carries more than silk — it carries centuries of devotion, geometry and gold.",
    cover_image: img("29049358"),
    category: "Heritage",
    author: "Meera Raghavan",
    read_time: "6 min read",
    is_published: true,
    published_at: "2026-11-18T09:00:00.000Z",
    content: `There is a particular sound a Kanjivaram makes when it is unfolded. A soft, weighty rustle — like a page turning in an old family album. For generations of South Indian women, that sound has marked every important threshold of life: the first day of school, a sibling's wedding, a child's naming ceremony and, above all, the moment a bride ties the knot.

## A weave born of a temple town

Kanchipuram, once the capital of the Pallava dynasty, was a city of silk weavers and temple builders. The same stone-carvers who raised the gopurams also inspired the motifs that appear on its looms — the temple border, the rudraksham, the annam (swan) and the sacred chakram.

Every Kanjivaram begins with mulberry silk. The yarn is dipped in colour, treated in a solution of rice water and dried in the sun so that it gains strength. Then it is loaded on a pit loom, where two weavers work in rhythm — one throwing the shuttle, the other working the zari.

## Three things that make it a true heirloom

- **Pure zari** — tested silver-gold thread, not polyester imitations. A genuine Kanjivaram feels cool at first touch and warms almost immediately.
- **Korvai border** — the border is woven separately and interlocked with the body by hand. Turn the saree inside out and you will see tiny, perfect knots.
- **Weight** — a pure silk Kanjivaram weighs around 700–800 grams. Lightness is not always a virtue when it comes to heirlooms.

> "A Kanjivaram is not bought for today. It is bought for the photograph that your granddaughter will find fifty years from now." — Sri K. Murugan, master weaver

## How to choose your first Kanjivaram

For a bride, begin with a deep red or crimson with a gold temple border — it photographs beautifully under both natural and lamp light. For a wedding guest, emerald, mustard, peacock blue and magenta are eternally flattering. If this is your first silk saree, choose a mid-weight piece with a narrower border; it is easier to drape and easier to carry through a long day.

## Caring for your weave

Silk needs very little — only attention. Dry clean after wear, store rolled in muslin (never on a wire hanger), refold along a different line every two months, and let it breathe. Do not spray perfume directly on the saree; let the fragrance settle on your skin first.

At Prahamya, every Kanjivaram is sourced directly from the loom and comes with a Silk Mark and a note from the family that wove it. When you drape one, you become a small part of a very long story.`,
  },
  {
    id: "b1000000-0000-0000-0000-000000000002",
    slug: "five-drapes-five-occasions",
    title: "5 Drapes, 5 Occasions: A Prahamya Styling Guide",
    excerpt:
      "The same six yards can take you from a 9 AM meeting to a cocktail reception. Our stylists share five effortless drapes and the blouses that make them sing.",
    cover_image: img("29049398"),
    category: "Style Guide",
    author: "Ananya Krishnan",
    read_time: "5 min read",
    is_published: true,
    published_at: "2026-11-10T09:00:00.000Z",
    content: `The saree is the most adaptable garment ever designed. One unstitched length of fabric can be formal, playful, bridal or minimal — all in the way it is pleated, pinned and paired. Here are five drapes our stylists reach for again and again.

## 1. The Everyday Nivi — for work

Crisp cotton or linen, pleated narrow and neat, with the pallu pinned at the left shoulder. Pair it with a sleeveless or elbow-length blouse in a solid colour and a leather watch. Add a thin gold chain and you are done.

## 2. The Loose Pallu — for festive lunches

Let the pallu fall open and soft over the left arm instead of pleating it. This drape works beautifully with Chanderi, organza and lightweight tissue sarees. Choose a contrast blouse with a subtle sheen and let the saree do the talking.

## 3. The Butterfly Pleat — for cocktail evenings

Instead of the classic pleats, arrange the pallu like a butterfly fan over the left shoulder. Best suited to georgette, organza and fluid silks. Pair with a strapless or off-shoulder blouse and statement earrings.

> The rule is simple: the lighter the fabric, the more dramatic the drape can be.

## 4. The Seedha Pallu — for traditional ceremonies

The pallu comes from the front, over the right shoulder, like a Gujarati or Rajasthani drape. It shows off a heavily brocaded pallu in full glory and looks especially regal with Bandhani, Patola and Banarasi sarees. Pair with a long-sleeved brocade blouse.

## 5. The Open Pleat — for the reception

For a reception or engagement, keep the pleats slightly apart so the border forms clean vertical lines. Let the pallu trail over your arm, held lightly at the elbow. This drape elongates the silhouette and showcases a temple or zari border beautifully.

## The blouse makes the saree

A well-fitted blouse can transform the simplest cotton into an outfit. Our tailors recommend getting measured once and keeping your blouse pattern on file with us — we will have your perfect fit ready whenever a new saree arrives.`,
  },
  {
    id: "b1000000-0000-0000-0000-000000000003",
    slug: "inside-the-loom-arani-weavers",
    title: "Inside the Loom: A Morning with the Weavers of Arani",
    excerpt:
      "We travelled to a small weaving cluster outside Chennai where four generations of one family have kept the temple-border cotton alive.",
    cover_image: img("10317106"),
    category: "Craft",
    author: "Meera Raghavan",
    read_time: "7 min read",
    is_published: true,
    published_at: "2026-10-28T09:00:00.000Z",
    content: `The village wakes before the sun. By five, the rhythmic clack of pit looms drifts from every second doorway, a sound so familiar that the children no longer hear it. We are in Arani, a weaving cluster about two hours from Chennai, known for its fine cotton and its temple-border sarees.

## The family at the loom

Lakshmi Amma is seventy-three. She has been weaving since she was nine, and today she sits cross-legged on the floor beside her son, Murugan, threading the warp. Her granddaughter, Kavya, handles the computer that tracks orders while her six-month-old naps in a cloth cradle hung from the loom beam.

"My grandmother wove for the temple. My mother wove for the village. I weave for women I have never met," Lakshmi says, laughing. "But the border is the same. It has not changed."

## Why handloom cotton is different

Machine-made cotton is perfectly uniform. Handloom is not — and that is its gift. The weaver adjusts the tension of the weft by feel, creating tiny variations in the weave that make the fabric breathe better, drape softer and last for years.

- **Airy by design** — the gentle irregularity of hand-weaving lets air pass through.
- **Colour with depth** — hand-dyed hanks absorb colour unevenly, in the most beautiful way.
- **Zero electricity** — a pit loom is powered entirely by the weaver's hands and feet.

## The economics of an heirloom

A handloom saree takes three to five days to weave. When sold through middlemen, the weaver often receives less than a fifth of the final price. At Prahamya, we buy directly at a fair price agreed with the weaver, and we share their name with every saree.

> "When customers know my name, I am not a worker. I am an artist." — Murugan

## What you can do

Ask who made your saree. Look for the Silk Mark or Handloom Mark. Wash less, air more, and hand it down. Every handloom you buy keeps a loom — and a family — alive for another generation.`,
  },
  {
    id: "b1000000-0000-0000-0000-000000000004",
    slug: "brides-trousseau-timeless-hope-chest",
    title: "A Bride's Trousseau: Building a Timeless Hope Chest",
    excerpt:
      "How many sarees does a bride really need? Our bridal stylists share a calm, ceremony-by-ceremony checklist — and the weaves worth investing in.",
    cover_image: img("12999437"),
    category: "Bridal",
    author: "Ananya Krishnan",
    read_time: "8 min read",
    is_published: true,
    published_at: "2026-10-15T09:00:00.000Z",
    content: `Somewhere between the guest lists and the mehendi trials, every bride is handed a list of things she must buy. It can feel overwhelming. Our advice is simple: buy fewer, better sarees — ones you will reach for on anniversaries, festivals and your children's weddings.

## The ceremony-by-ceremony edit

**Haldi:** A lightweight yellow or marigold Chanderi or cotton silk. You will be sitting on the floor and having turmeric applied — comfort matters.

**Mehendi:** A playful green or pink georgette, organza or soft silk. Choose a drape that lets you show off your hands.

**Muhurtham:** Your heirloom. A pure zari Kanjivaram or Banarasi in red, crimson or gold. This is the one you will pass down. Invest in the best you can.

**Reception:** A modern silhouette — tissue silk, hand-embroidered organza or a jewel-toned Mysore silk. This is the saree that will be on your walls and in your phone's favourites for years.

**Sangeet:** A fluid, shimmering georgette or a playful lehenga saree. You should be able to dance in it.

## The non-negotiables

- **Pure zari over artificial shimmer.** A pure-zari saree ages like gold; polyester zari dulls within a decade.
- **A blouse you can breathe in.** Get measured twice and keep a copy of your measurements.
- **One saree from your mother or grandmother.** The story is worth more than the silk.

## A note on timing

If you are ordering a custom-bloused bridal saree from us, start at least eight weeks before the wedding. Handloom takes time, tailoring takes time, and calm is a bridal accessory too.

Our bridal stylists offer complimentary video consultations and can curate a trousseau to your ceremonies and budget. [Book an appointment →](/expert)`,
  },
  {
    id: "b1000000-0000-0000-0000-000000000005",
    slug: "care-for-handwoven-heirlooms",
    title: "How to Care for Your Handwoven Heirlooms",
    excerpt:
      "Silk, cotton, zari and time — a practical, old-world guide to keeping your sarees beautiful for the next generation.",
    cover_image: img("39070874"),
    category: "Care",
    author: "Prahamya Atelier",
    read_time: "4 min read",
    is_published: true,
    published_at: "2026-12-02T09:00:00.000Z",
    content: `A handwoven saree is not difficult to care for. It simply asks to be treated like what it is — a piece of craft made by hand, over days, with natural fibres.

## Silk sarees

- **Dry clean after every 2–3 wears.** Never wash silk at home, even gently. The zari can bleed and the silk can lose its lustre.
- **Store rolled, not hung.** Hanging a heavy silk saree stretches the warp and can tear the zari at the shoulder fold.
- **Wrap in muslin, never plastic.** Plastic traps moisture and causes mildew. Muslin lets the silk breathe.
- **Refold every 2–3 months.** Move the fold line slightly so the same threads don't bear weight year after year.
- **No naphthalene balls.** They contain chemicals that yellow white silk. Use neem leaves or cedar instead.

## Cotton and linen sarees

- Hand wash in cold water with a mild, non-bleach detergent, or use the gentle cycle in a mesh bag.
- Never wring. Squeeze gently and dry in the shade, inside out.
- A light starch spray makes cotton crisp, but skip it on hand-painted or Madhubani pieces.

> If you spill something on a silk saree, blot — do not rub — with a clean dry cloth and take it to a trusted dry cleaner within 24 hours.

## Reviving an old saree

A saree that has yellowed or lost its sheen can often be revived. Our atelier offers a gentle **heirloom refresh** — dry cleaning, zari polish and refolding — for Prahamya sarees. Write to care@prahamya.com and our team will guide you.

## A 10-second check before you store

Is your saree completely dry? Has the fold line been changed? Did you add neem leaves? Did you keep it away from direct sunlight? If yes, you are already a good custodian of the craft.`,
  },
];

export const testimonials: Testimonial[] = [
  {
    id: "d1000000-0000-0000-0000-000000000001",
    name: "Sowmya Iyer",
    city: "Chennai",
    quote:
      "My Rani Bhava Kanjivaram arrived wrapped in muslin with a note from the weaver. I cried. It was more beautiful than any saree I tried in a showroom — and lighter on my wallet too.",
    product: "Rani Bhava Bridal Kanjivaram",
    rating: 5,
    is_active: true,
    sort_order: 1,
  },
  {
    id: "d1000000-0000-0000-0000-000000000002",
    name: "Anjali Deshpande",
    city: "Pune",
    quote:
      "The styling consultation was the best part. I sent pictures of my jewellery and they curated three sarees for my sister's wedding. Every single one was spot on.",
    product: "Meenakshi Kanjivaram Silk Saree",
    rating: 5,
    is_active: true,
    sort_order: 2,
  },
  {
    id: "d1000000-0000-0000-0000-000000000003",
    name: "Rituparna Bose",
    city: "Kolkata",
    quote:
      "I ordered the Aranya cotton for daily wear and ended up ordering four more. The fabric is so soft and the colours are even better in person. The live stock updates are so helpful.",
    product: "Aranya Handloom Cotton Saree",
    rating: 5,
    is_active: true,
    sort_order: 3,
  },
  {
    id: "d1000000-0000-0000-0000-000000000004",
    name: "Kavya Menon",
    city: "Bengaluru",
    quote:
      "Gifted the heirloom trunk to my mother-in-law on her 60th birthday. The packaging, the handwritten note, the saree itself — everything felt personal and precious.",
    product: "The Heirloom Silk Gift Box",
    rating: 5,
    is_active: true,
    sort_order: 4,
  },
];

export const coupons: Coupon[] = [
  {
    code: "FESTIVE10",
    description: "10% off on orders above ₹2,999 (max ₹1,500 off)",
    discount_type: "percent",
    discount_value: 10,
    min_order: 2999,
    max_discount: 1500,
    is_active: true,
    expires_at: null,
  },
  {
    code: "FIRSTDRAPE",
    description: "Flat ₹500 off on your first order above ₹2,999",
    discount_type: "fixed",
    discount_value: 500,
    min_order: 2999,
    max_discount: null,
    is_active: true,
    expires_at: null,
  },
];

// Sample orders so the admin dashboard and tracking page feel alive from day one.
function iso(daysAgo: number, hour = 11) {
  return new Date(Date.UTC(2026, 11, 21 - daysAgo, hour, 15, 0)).toISOString();
}

function line(productIndex: number, quantity: number) {
  const p = products[productIndex];
  return {
    product_id: p.id,
    name: p.name,
    slug: p.slug,
    image: p.images[0],
    price: p.price,
    quantity,
    line_total: p.price * quantity,
  };
}

function buildOrder(
  n: number,
  name: string,
  email: string,
  phone: string,
  address: Order["shipping_address"],
  items: ReturnType<typeof line>[],
  status: Order["status"],
  daysAgo: number,
  payment_method: Order["payment_method"],
  payment_status: Order["payment_status"],
  events: Array<{ status: Order["status"]; title: string; description: string; location?: string; offsetHours: number }>,
  discount = 0,
  couponCode: string | null = null,
): Order {
  const subtotal = items.reduce((s, i) => s + i.line_total, 0);
  const shipping = subtotal - discount >= 2999 ? 0 : 149;
  const created = iso(daysAgo, 10 + n);
  return {
    id: `f1000000-0000-0000-0000-${String(n).padStart(12, "0")}`,
    order_number: `PRG-202612${String(21 - daysAgo).padStart(2, "0")}-A${String(n).padStart(5, "0")}`,
    tracking_token: `10000000-0000-0000-0000-${String(n).padStart(12, "0")}`,
    user_id: null,
    customer_name: name,
    customer_email: email,
    customer_phone: phone,
    shipping_address: { ...address, country: "India" },
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + shipping,
    coupon_code: couponCode,
    payment_method,
    payment_status,
    status,
    notes: null,
    created_at: created,
    updated_at: created,
    items: items.map((i, idx) => ({ id: `aa100000-0000-0000-${String(n).padStart(4, "0")}-${String(idx).padStart(12, "0")}`, ...i })),
    events: events.map((e, idx) => ({
      id: `ee100000-0000-0000-${String(n).padStart(4, "0")}-${String(idx).padStart(12, "0")}`,
      status: e.status,
      title: e.title,
      description: e.description,
      location: e.location ?? null,
      created_at: new Date(new Date(created).getTime() + e.offsetHours * 3600 * 1000).toISOString(),
    })),
  };
}

export const sampleOrders: Order[] = [
  buildOrder(
    1,
    "Sowmya Iyer",
    "sowmya.iyer@example.com",
    "+91 98840 11223",
    { line1: "12A, Kasturi Apartments", line2: "Besant Nagar", city: "Chennai", state: "Tamil Nadu", pincode: "600090", country: "India" },
    [line(14, 1)],
    "delivered",
    12,
    "online",
    "paid",
    [
      { status: "placed", title: "Order Placed", description: "We have received your order and reserved your weave.", offsetHours: 0 },
      { status: "confirmed", title: "Order Confirmed", description: "Your order was confirmed by our style concierge.", offsetHours: 2 },
      { status: "finishing", title: "Artisan Finishing", description: "Fall stitching, tassels and final press in progress.", location: "Chennai Atelier", offsetHours: 20 },
      { status: "quality_check", title: "Quality Check", description: "Cleared our 12-point handloom inspection.", location: "Chennai Atelier", offsetHours: 38 },
      { status: "shipped", title: "Shipped", description: "Packed in muslin and handed to our delivery partner.", location: "Chennai", offsetHours: 55 },
      { status: "out_for_delivery", title: "Out for Delivery", description: "Your parcel is on its way.", location: "Chennai", offsetHours: 72 },
      { status: "delivered", title: "Delivered", description: "Delivered and signed for. We hope you love it!", location: "Chennai", offsetHours: 78 },
    ],
  ),
  buildOrder(
    2,
    "Anjali Deshpande",
    "anjali.d@example.com",
    "+91 98220 44556",
    { line1: "Flat 402, Silver Oak", line2: "Kalyani Nagar", city: "Pune", state: "Maharashtra", pincode: "411006", country: "India" },
    [line(7, 1), line(3, 1)],
    "out_for_delivery",
    4,
    "online",
    "paid",
    [
      { status: "placed", title: "Order Placed", description: "We have received your order and reserved your weave.", offsetHours: 0 },
      { status: "confirmed", title: "Order Confirmed", description: "Your order was confirmed by our style concierge.", offsetHours: 1 },
      { status: "finishing", title: "Artisan Finishing", description: "Fall stitching, tassels and final press in progress.", location: "Chennai Atelier", offsetHours: 18 },
      { status: "quality_check", title: "Quality Check", description: "Cleared our 12-point handloom inspection.", location: "Chennai Atelier", offsetHours: 40 },
      { status: "shipped", title: "Shipped", description: "In transit with BlueDart Express.", location: "Chennai", offsetHours: 56 },
      { status: "out_for_delivery", title: "Out for Delivery", description: "Out for delivery in Kalyani Nagar.", location: "Pune", offsetHours: 92 },
    ],
    1500,
    "FESTIVE10",
  ),
  buildOrder(
    3,
    "Rituparna Bose",
    "rituparna.b@example.com",
    "+91 98300 77889",
    { line1: "27B, Lake Gardens", city: "Kolkata", state: "West Bengal", pincode: "700045", country: "India" },
    [line(1, 1), line(5, 1), line(29, 1)],
    "shipped",
    2,
    "cod",
    "pending",
    [
      { status: "placed", title: "Order Placed", description: "We have received your order and reserved your weave.", offsetHours: 0 },
      { status: "confirmed", title: "Order Confirmed", description: "Confirmed on WhatsApp by our concierge.", offsetHours: 3 },
      { status: "finishing", title: "Artisan Finishing", description: "Fall stitching and tassels in progress.", location: "Chennai Atelier", offsetHours: 20 },
      { status: "quality_check", title: "Quality Check", description: "Cleared our 12-point handloom inspection.", location: "Chennai Atelier", offsetHours: 32 },
      { status: "shipped", title: "Shipped", description: "In transit with Delhivery.", location: "Chennai", offsetHours: 44 },
    ],
  ),
  buildOrder(
    4,
    "Kavya Menon",
    "kavya.menon@example.com",
    "+91 99950 33445",
    { line1: "Villa 9, Palm Meadows", line2: "Whitefield", city: "Bengaluru", state: "Karnataka", pincode: "560066", country: "India" },
    [line(25, 1)],
    "quality_check",
    1,
    "online",
    "paid",
    [
      { status: "placed", title: "Order Placed", description: "Gift order received — handwritten note enclosed.", offsetHours: 0 },
      { status: "confirmed", title: "Order Confirmed", description: "Gift wrap and message confirmed.", offsetHours: 1 },
      { status: "finishing", title: "Artisan Finishing", description: "Final press and gift trunk packing.", location: "Chennai Atelier", offsetHours: 10 },
      { status: "quality_check", title: "Quality Check", description: "Quality and gift presentation check underway.", location: "Chennai Atelier", offsetHours: 22 },
    ],
  ),
  buildOrder(
    5,
    "Meghna Reddy",
    "meghna.reddy@example.com",
    "+91 90000 55667",
    { line1: "Plot 18, Jubilee Hills", city: "Hyderabad", state: "Telangana", pincode: "500033", country: "India" },
    [line(15, 1)],
    "confirmed",
    0,
    "cod",
    "pending",
    [
      { status: "placed", title: "Order Placed", description: "We have received your order and reserved your weave.", offsetHours: 0 },
      { status: "confirmed", title: "Order Confirmed", description: "Confirmed. Thank you for shopping with Prahamya!", offsetHours: 1 },
    ],
  ),
  buildOrder(
    6,
    "Aparna Balan",
    "aparna.balan@example.com",
    "+91 98470 88990",
    { line1: "Sreevalsam, Panampilly Nagar", city: "Kochi", state: "Kerala", pincode: "682036", country: "India" },
    [line(20, 1), line(23, 1)],
    "placed",
    0,
    "online",
    "paid",
    [
      { status: "placed", title: "Order Placed", description: "We have received your order and reserved your weave.", offsetHours: 0 },
    ],
  ),
  buildOrder(
    7,
    "Priya Sharma",
    "priya@example.com",
    "+91 98400 00000",
    { line1: "304, Lotus Residency", line2: "Indiranagar", city: "Bengaluru", state: "Karnataka", pincode: "560038", country: "India" },
    [line(7, 1)],
    "shipped",
    3,
    "online",
    "paid",
    [
      { status: "placed", title: "Order Placed", description: "We have received your order and reserved your weave.", offsetHours: 0 },
      { status: "confirmed", title: "Order Confirmed", description: "Confirmed by our style concierge on WhatsApp.", offsetHours: 2 },
      { status: "finishing", title: "Artisan Finishing", description: "Fall stitching, tassels and final press in progress.", location: "Chennai Atelier", offsetHours: 18 },
      { status: "quality_check", title: "Quality Check", description: "Cleared our 12-point handloom inspection.", location: "Chennai Atelier", offsetHours: 30 },
      { status: "shipped", title: "Shipped", description: "In transit with BlueDart Express.", location: "Chennai", offsetHours: 44 },
    ],
  ),
];

// A couple of sample orders already carry customer ratings so the admin console
// and account pages show the star-rating experience from day one.
sampleOrders[0].rating = 5;
sampleOrders[0].review = "The Kanjivaram was even more beautiful in person. The muslin wrap, the handwritten note from the weaver — everything felt so personal.";
sampleOrders[0].rated_at = iso(11, 18);
sampleOrders[1].rating = 5;
sampleOrders[1].review = "My stylist helped me pick two sarees over a video call and both were perfect for my sister's wedding. Delivery to Pune was quick and tracked.";
sampleOrders[1].rated_at = iso(3, 16);
