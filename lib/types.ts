export type OrderStatus =
  | "placed"
  | "confirmed"
  | "finishing"
  | "quality_check"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "cod" | "online";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface Category {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category_slug: string;
  short_description: string;
  description: string;
  story: string;
  price: number;
  mrp: number;
  stock: number;
  sku: string;
  fabric: string;
  weave: string;
  color: string;
  color_hex: string;
  blouse_details: string;
  saree_length: string;
  care: string[];
  occasion: string[];
  images: string[];
  badge: string | null;
  is_featured: boolean;
  is_active: boolean;
  rating: number;
  review_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface ShippingAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country?: string;
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string | null;
  name: string;
  slug: string;
  image: string;
  price: number;
  quantity: number;
  line_total: number;
}

export interface OrderEvent {
  id: string | number;
  order_id?: string;
  status: OrderStatus;
  title: string;
  description: string;
  location?: string | null;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  tracking_token?: string;
  user_id?: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: ShippingAddress;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon_code?: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  status: OrderStatus;
  notes?: string | null;
  rating?: number | null;
  review?: string | null;
  rated_at?: string | null;
  created_at: string;
  updated_at?: string;
  items?: OrderItem[];
  events?: OrderEvent[];
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string;
  category: string;
  author: string;
  read_time: string;
  is_published: boolean;
  published_at: string;
  created_at?: string;
  updated_at?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  city: string;
  quote: string;
  product: string;
  rating: number;
  is_active: boolean;
  sort_order: number;
}

export type InquiryStatus = "new" | "contacted" | "scheduled" | "closed";

export interface Inquiry {
  id: string;
  type: string;
  name: string;
  email: string;
  phone: string;
  occasion: string;
  city: string;
  preferred_date: string | null;
  preferred_time: string;
  budget: string;
  message: string;
  status: InquiryStatus;
  created_at: string;
  updated_at?: string;
}

export interface Coupon {
  code: string;
  description: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_order: number;
  max_discount?: number | null;
  is_active: boolean;
  expires_at?: string | null;
}

export interface SiteSettings {
  announcement: {
    text: string;
    is_active: boolean;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primary_label: string;
    primary_link: string;
    secondary_label: string;
    secondary_link: string;
    image: string;
    note_title: string;
    note_text: string;
  };
  editorial_bride: {
    eyebrow: string;
    title: string;
    text: string;
    cta_label: string;
    cta_link: string;
    image: string;
  };
  editorial_gift: {
    eyebrow: string;
    title: string;
    text: string;
    cta_label: string;
    cta_link: string;
    image: string;
  };
  store: {
    free_shipping_threshold: number;
    shipping_fee: number;
    cod_enabled: boolean;
    online_enabled: boolean;
  };
  contact: {
    phone: string;
    email: string;
    whatsapp: string;
    address: string;
    hours: string;
    instagram: string;
  };
  about: {
    eyebrow: string;
    title: string;
    text: string;
    image: string;
  };
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  mrp: number;
  image: string;
  quantity: number;
  stock: number;
  sku: string;
}

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "placed",
  "confirmed",
  "finishing",
  "quality_check",
  "shipped",
  "out_for_delivery",
  "delivered",
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; short: string; description: string; color: string }
> = {
  placed: {
    label: "Order Placed",
    short: "Placed",
    description: "We have received your order and reserved your weave.",
    color: "#b07d2b",
  },
  confirmed: {
    label: "Confirmed",
    short: "Confirmed",
    description: "Our style concierge has confirmed your order and measurements.",
    color: "#8a5a1f",
  },
  finishing: {
    label: "Artisan Finishing",
    short: "Finishing",
    description: "Your saree is being hand-finished — fall stitching, tassels and final press.",
    color: "#9b4a22",
  },
  quality_check: {
    label: "Quality Check",
    short: "QC",
    description: "A 12-point handloom inspection is underway by our weave master.",
    color: "#7c3a4d",
  },
  shipped: {
    label: "Shipped",
    short: "Shipped",
    description: "Your heirloom is packed in muslin and on its way to you.",
    color: "#4b0f20",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    short: "Out for Delivery",
    description: "Our delivery partner is bringing your parcel today.",
    color: "#1f4d3e",
  },
  delivered: {
    label: "Delivered",
    short: "Delivered",
    description: "Delivered. May these six yards be a part of your happiest moments.",
    color: "#1f4d3e",
  },
  cancelled: {
    label: "Cancelled",
    short: "Cancelled",
    description: "This order has been cancelled. Any payment will be refunded in 5–7 working days.",
    color: "#8d2c2c",
  },
};
