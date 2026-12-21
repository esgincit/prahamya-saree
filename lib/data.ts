import "server-only";
import { createAdminClient } from "./supabase/admin";
import {
  blogPosts as seedBlogPosts,
  categories as seedCategories,
  defaultSettings,
  products as seedProducts,
  testimonials as seedTestimonials,
} from "./seed-data";
import type { BlogPost, Category, Order, Product, SiteSettings, Testimonial } from "./types";

export function isDbConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function db() {
  return createAdminClient();
}

function normalizeProduct(row: Record<string, unknown>): Product {
  const r = row as unknown as Product;
  return {
    ...r,
    price: Number(r.price),
    mrp: Number(r.mrp),
    stock: Number(r.stock),
    rating: Number(r.rating ?? 4.8),
    review_count: Number(r.review_count ?? 0),
    care: Array.isArray(r.care) ? r.care : [],
    occasion: Array.isArray(r.occasion) ? r.occasion : [],
    images: Array.isArray(r.images) ? r.images : [],
  };
}

export async function getSettings(): Promise<SiteSettings> {
  if (!isDbConfigured()) return defaultSettings;
  try {
    const { data, error } = await db().from("settings").select("key, value");
    if (error) throw error;
    const merged: Record<string, unknown> = { ...defaultSettings };
    for (const row of data ?? []) {
      const key = row.key as keyof SiteSettings;
      if (key in defaultSettings) {
        merged[key] = {
          ...(defaultSettings[key] as object),
          ...((row.value as object) ?? {}),
        };
      }
    }
    return merged as unknown as SiteSettings;
  } catch (err) {
    console.error("[data] getSettings fallback:", (err as Error).message);
    return defaultSettings;
  }
}

export async function getCategories(activeOnly = true): Promise<Category[]> {
  if (!isDbConfigured()) {
    return activeOnly ? seedCategories.filter((c) => c.is_active) : seedCategories;
  }
  try {
    let q = db().from("categories").select("*").order("sort_order", { ascending: true });
    if (activeOnly) q = q.eq("is_active", true);
    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []) as Category[];
  } catch (err) {
    console.error("[data] getCategories fallback:", (err as Error).message);
    return activeOnly ? seedCategories.filter((c) => c.is_active) : seedCategories;
  }
}

export async function getCategory(slug: string): Promise<Category | null> {
  if (!isDbConfigured()) return seedCategories.find((c) => c.slug === slug) ?? null;
  try {
    const { data, error } = await db().from("categories").select("*").eq("slug", slug).maybeSingle();
    if (error) throw error;
    return (data as Category) ?? null;
  } catch (err) {
    console.error("[data] getCategory fallback:", (err as Error).message);
    return seedCategories.find((c) => c.slug === slug) ?? null;
  }
}

export interface ProductQuery {
  category?: string;
  limit?: number;
  featuredOnly?: boolean;
  includeInactive?: boolean;
  sort?: "newest" | "price-asc" | "price-desc" | "rating";
}

export async function getProducts(opts: ProductQuery = {}): Promise<Product[]> {
  if (!isDbConfigured()) {
    let list = [...seedProducts];
    if (!opts.includeInactive) list = list.filter((p) => p.is_active);
    if (opts.category) list = list.filter((p) => p.category_slug === opts.category);
    if (opts.featuredOnly) list = list.filter((p) => p.is_featured);
    return applySort(list, opts.sort).slice(0, opts.limit ?? 100);
  }
  try {
    let q = db().from("products").select("*");
    if (!opts.includeInactive) q = q.eq("is_active", true);
    if (opts.category) q = q.eq("category_slug", opts.category);
    if (opts.featuredOnly) q = q.eq("is_featured", true);
    switch (opts.sort) {
      case "price-asc":
        q = q.order("price", { ascending: true });
        break;
      case "price-desc":
        q = q.order("price", { ascending: false });
        break;
      case "rating":
        q = q.order("rating", { ascending: false });
        break;
      default:
        q = q.order("created_at", { ascending: false });
    }
    if (opts.limit) q = q.limit(opts.limit);
    const { data, error } = await q;
    if (error) throw error;
    return ((data ?? []) as Array<Record<string, unknown>>).map((r) => normalizeProduct(r));
  } catch (err) {
    console.error("[data] getProducts fallback:", (err as Error).message);
    let list = [...seedProducts];
    if (!opts.includeInactive) list = list.filter((p) => p.is_active);
    if (opts.category) list = list.filter((p) => p.category_slug === opts.category);
    if (opts.featuredOnly) list = list.filter((p) => p.is_featured);
    return applySort(list, opts.sort).slice(0, opts.limit ?? 100);
  }
}

function applySort(list: Product[], sort?: ProductQuery["sort"]): Product[] {
  const copy = [...list];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating);
    default:
      return copy.sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime());
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  if (!isDbConfigured()) return seedProducts.find((p) => p.slug === slug) ?? null;
  try {
    const { data, error } = await db().from("products").select("*").eq("slug", slug).maybeSingle();
    if (error) throw error;
    return data ? normalizeProduct(data as Record<string, unknown>) : null;
  } catch (err) {
    console.error("[data] getProduct fallback:", (err as Error).message);
    return seedProducts.find((p) => p.slug === slug) ?? null;
  }
}

export async function getBlogPosts(includeDrafts = false): Promise<BlogPost[]> {
  if (!isDbConfigured()) {
    return seedBlogPosts
      .filter((b) => includeDrafts || b.is_published)
      .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
  }
  try {
    let q = db().from("blog_posts").select("*").order("published_at", { ascending: false });
    if (!includeDrafts) q = q.eq("is_published", true);
    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []) as BlogPost[];
  } catch (err) {
    console.error("[data] getBlogPosts fallback:", (err as Error).message);
    return seedBlogPosts.filter((b) => includeDrafts || b.is_published);
  }
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  if (!isDbConfigured()) return seedBlogPosts.find((b) => b.slug === slug) ?? null;
  try {
    const { data, error } = await db().from("blog_posts").select("*").eq("slug", slug).maybeSingle();
    if (error) throw error;
    return (data as BlogPost) ?? null;
  } catch (err) {
    console.error("[data] getBlogPost fallback:", (err as Error).message);
    return seedBlogPosts.find((b) => b.slug === slug) ?? null;
  }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (!isDbConfigured()) return seedTestimonials;
  try {
    const { data, error } = await db()
      .from("testimonials")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return (data ?? []) as Testimonial[];
  } catch (err) {
    console.error("[data] getTestimonials fallback:", (err as Error).message);
    return seedTestimonials;
  }
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const all = await getProducts({ limit: 100 });
  const sameCategory = all.filter((p) => p.id !== product.id && p.category_slug === product.category_slug);
  const others = all.filter((p) => p.id !== product.id && p.category_slug !== product.category_slug);
  return [...sameCategory, ...others].slice(0, limit);
}

export interface AdminOrderRow extends Order {
  items: NonNullable<Order["items"]>;
  events: NonNullable<Order["events"]>;
}

export async function getAdminOrders(limit = 200): Promise<AdminOrderRow[]> {
  const { data: orders, error } = await db()
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  if (!orders || orders.length === 0) return [];
  const ids = (orders as Array<{ id: string }>).map((o) => o.id);
  const [{ data: items }, { data: events }] = await Promise.all([
    db().from("order_items").select("*").in("order_id", ids),
    db().from("order_events").select("*").in("order_id", ids).order("created_at", { ascending: true }),
  ]);
  const orderRows = (orders ?? []) as Array<Record<string, unknown>>;
  const itemRows = (items ?? []) as Array<{ order_id: string }>;
  const eventRows = (events ?? []) as Array<{ order_id: string }>;
  return orderRows.map((o) => ({
    ...(o as unknown as Order),
    items: itemRows.filter((i) => i.order_id === o.id),
    events: eventRows.filter((e) => e.order_id === o.id),
  })) as AdminOrderRow[];
}

export async function getAdminOrder(id: string): Promise<AdminOrderRow | null> {
  const { data: order, error } = await db().from("orders").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!order) return null;
  const [{ data: items }, { data: events }] = await Promise.all([
    db().from("order_items").select("*").eq("order_id", id),
    db().from("order_events").select("*").eq("order_id", id).order("created_at", { ascending: true }),
  ]);
  return { ...(order as Order), items: items ?? [], events: events ?? [] } as AdminOrderRow;
}
