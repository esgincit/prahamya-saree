import { readFileSync } from "node:fs";
import path from "node:path";
import { Client } from "pg";
import { createClient } from "@supabase/supabase-js";
import {
  blogPosts,
  categories,
  coupons,
  defaultSettings,
  products,
  sampleOrders,
  testimonials,
} from "../lib/seed-data";

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  const txt = readFileSync(envPath, "utf8");
  for (const line of txt.split(/\r?\n/)) {
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    const k = line.slice(0, i).trim();
    const v = line.slice(i + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
}

loadEnv();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@prahamya.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Prahamya@2026";
const CUSTOMER_EMAIL = process.env.DEMO_CUSTOMER_EMAIL || "priya@example.com";
const CUSTOMER_PASSWORD = process.env.DEMO_CUSTOMER_PASSWORD || "Prahamya@2026";

async function ensureUser(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  email: string,
  password: string,
  fullName: string,
  role: "admin" | "customer",
) {
  const { data: list, error: listErr } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listErr) throw listErr;
  type SeedUser = { id: string; email?: string };
  let user: SeedUser | null = (list.users as SeedUser[]).find((u) => u.email?.toLowerCase() === email.toLowerCase()) ?? null;
  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, phone: "+91 98400 00000" },
    });
    if (error) throw error;
    user = data.user;
    console.log(`  created auth user ${email}`);
  } else {
    // keep password in sync with the documented credentials
    await supabase.auth.admin.updateUserById(user.id, { password, email_confirm: true });
    console.log(`  auth user ${email} already exists`);
  }
  if (!user) throw new Error("Could not create user " + email);
  return { id: user.id, email, role };
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const dbUrl = process.env.DATABASE_URL!;
  if (!url || !serviceKey || !dbUrl) throw new Error("Missing Supabase env vars");

  console.log("→ Connecting to database…");
  const db = new Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
  await db.connect();

  console.log("→ Applying schema…");
  const schema = readFileSync(path.join(process.cwd(), "supabase", "schema.sql"), "utf8");
  await db.query(schema);

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  console.log("→ Ensuring public media bucket (prahamya-media)…");
  try {
    const { data: bucket } = await supabase.storage.getBucket("prahamya-media");
    if (!bucket) {
      const { error: bucketErr } = await supabase.storage.createBucket("prahamya-media", {
        public: true,
        fileSizeLimit: "10MB",
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"],
      });
      if (bucketErr) console.warn("  bucket warning:", bucketErr.message);
      else console.log("  created public bucket prahamya-media");
    }
  } catch (err) {
    console.warn("  storage setup warning:", (err as Error).message);
  }

  console.log("→ Creating auth users…");
  const admin = await ensureUser(supabase, ADMIN_EMAIL, ADMIN_PASSWORD, "Prahamya Admin", "admin");
  await ensureUser(supabase, CUSTOMER_EMAIL, CUSTOMER_PASSWORD, "Priya Sharma", "customer");

  await db.query(
    `insert into public.profiles (id, email, full_name, role, email_verified) values ($1, $2, $3, 'admin', true)
     on conflict (id) do update set email = excluded.email, role = 'admin', full_name = excluded.full_name, email_verified = true`,
    [admin.id, admin.email, "Prahamya Admin"],
  );
  await db.query(
    `update public.profiles set role = 'customer', email_verified = true where email = $1 and id <> $2`,
    [CUSTOMER_EMAIL, admin.id],
  );

  console.log("→ Seeding categories…");
  for (const c of categories) {
    await db.query(
      `insert into public.categories (id, slug, name, tagline, description, image, sort_order, is_active)
       values ($1,$2,$3,$4,$5,$6,$7,$8)
       on conflict (id) do update set slug=excluded.slug, name=excluded.name, tagline=excluded.tagline,
         description=excluded.description, image=excluded.image, sort_order=excluded.sort_order, is_active=excluded.is_active`,
      [c.id, c.slug, c.name, c.tagline, c.description, c.image, c.sort_order, c.is_active],
    );
  }

  console.log("→ Seeding products…");
  for (const p of products) {
    await db.query(
      `insert into public.products
        (id, slug, name, category_slug, short_description, description, story, price, mrp, stock, sku,
         fabric, weave, color, color_hex, blouse_details, saree_length, care, occasion, images, badge,
         is_featured, is_active, rating, review_count, created_at, updated_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27)
       on conflict (id) do update set
         slug=excluded.slug, name=excluded.name, category_slug=excluded.category_slug,
         short_description=excluded.short_description, description=excluded.description, story=excluded.story,
         price=excluded.price, mrp=excluded.mrp, sku=excluded.sku, fabric=excluded.fabric, weave=excluded.weave,
         color=excluded.color, color_hex=excluded.color_hex, blouse_details=excluded.blouse_details,
         saree_length=excluded.saree_length, care=excluded.care, occasion=excluded.occasion, images=excluded.images,
         badge=excluded.badge, is_featured=excluded.is_featured, is_active=excluded.is_active,
         rating=excluded.rating, review_count=excluded.review_count, created_at=excluded.created_at, updated_at=excluded.updated_at`,
      [
        p.id, p.slug, p.name, p.category_slug, p.short_description, p.description, p.story, p.price, p.mrp, p.stock, p.sku,
        p.fabric, p.weave, p.color, p.color_hex, p.blouse_details, p.saree_length, p.care, p.occasion, p.images, p.badge,
        p.is_featured, p.is_active, p.rating, p.review_count, p.created_at, p.updated_at,
      ],
    );
  }

  console.log("→ Seeding journal…");
  for (const b of blogPosts) {
    await db.query(
      `insert into public.blog_posts (id, slug, title, excerpt, content, cover_image, category, author, read_time, is_published, published_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       on conflict (id) do update set slug=excluded.slug, title=excluded.title, excerpt=excluded.excerpt,
         content=excluded.content, cover_image=excluded.cover_image, category=excluded.category, author=excluded.author,
         read_time=excluded.read_time, is_published=excluded.is_published, published_at=excluded.published_at`,
      [b.id, b.slug, b.title, b.excerpt, b.content, b.cover_image, b.category, b.author, b.read_time, b.is_published, b.published_at],
    );
  }

  console.log("→ Seeding testimonials & coupons…");
  for (const t of testimonials) {
    await db.query(
      `insert into public.testimonials (id, name, city, quote, product, rating, is_active, sort_order)
       values ($1,$2,$3,$4,$5,$6,$7,$8)
       on conflict (id) do update set name=excluded.name, city=excluded.city, quote=excluded.quote,
         product=excluded.product, rating=excluded.rating, is_active=excluded.is_active, sort_order=excluded.sort_order`,
      [t.id, t.name, t.city, t.quote, t.product, t.rating, t.is_active, t.sort_order],
    );
  }
  for (const c of coupons) {
    await db.query(
      `insert into public.coupons (code, description, discount_type, discount_value, min_order, max_discount, is_active, expires_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8)
       on conflict (code) do update set description=excluded.description, discount_type=excluded.discount_type,
         discount_value=excluded.discount_value, min_order=excluded.min_order, max_discount=excluded.max_discount,
         is_active=excluded.is_active, expires_at=excluded.expires_at`,
      [c.code, c.description, c.discount_type, c.discount_value, c.min_order, c.max_discount, c.is_active, c.expires_at ?? null],
    );
  }

  console.log("→ Seeding site settings…");
  for (const [key, value] of Object.entries(defaultSettings)) {
    await db.query(
      `insert into public.settings (key, value) values ($1, $2::jsonb)
       on conflict (key) do update set value = excluded.value, updated_at = now()`,
      [key, JSON.stringify(value)],
    );
  }

  console.log("→ Seeding sample orders…");
  for (const o of sampleOrders) {
    const { rows: exists } = await db.query(`select 1 from public.orders where order_number = $1`, [o.order_number]);
    if (exists.length > 0) continue;
    {
      await db.query(
        `insert into public.orders (id, order_number, tracking_token, customer_name, customer_email, customer_phone,
           shipping_address, subtotal, discount, shipping, total, coupon_code, payment_method, payment_status, status,
           notes, created_at, updated_at, rating, review, rated_at)
         values ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)`,
        [o.id, o.order_number, o.tracking_token, o.customer_name, o.customer_email, o.customer_phone,
          JSON.stringify(o.shipping_address), o.subtotal, o.discount, o.shipping, o.total, o.coupon_code,
          o.payment_method, o.payment_status, o.status, o.notes ?? null, o.created_at, o.updated_at,
          o.rating ?? null, o.review ?? null, o.rated_at ?? null],
      );
      for (const it of o.items ?? []) {
        await db.query(
          `insert into public.order_items (id, order_id, product_id, name, slug, image, price, quantity, line_total)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [it.id, o.id, it.product_id, it.name, it.slug, it.image, it.price, it.quantity, it.line_total],
        );
      }
      for (const ev of o.events ?? []) {
        await db.query(
          `insert into public.order_events (id, order_id, status, title, description, location, created_at)
           values ($1,$2,$3,$4,$5,$6,$7)`,
          [ev.id, o.id, ev.status, ev.title, ev.description, ev.location ?? null, ev.created_at],
        );
      }
    }
  }

  const counts = await db.query(`
    select (select count(*) from public.categories)::int as categories,
           (select count(*) from public.products)::int as products,
           (select count(*) from public.orders)::int as orders,
           (select count(*) from public.blog_posts)::int as blogs,
           (select count(*) from public.settings)::int as settings
  `);
  console.log("✓ Seed complete:", counts.rows[0]);
  console.log(`\n  Admin login:    ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`  Customer login: ${CUSTOMER_EMAIL} / ${CUSTOMER_PASSWORD}\n`);
  await db.end();
}

main().catch(async (err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
