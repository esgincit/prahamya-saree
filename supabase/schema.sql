-- ═══════════════════════════════════════════════════════════════════════════
--  PRAHAMYA — Authentrix Sarees · Supabase schema
--  Run this in Supabase SQL Editor, or via `npm run db:setup`.
--  Safe to re-run: objects are created only when missing.
-- ═══════════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ─────────────────────────────  PROFILES  ─────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text default '',
  phone text default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  email_verified boolean not null default false,
  created_at timestamptz default now()
);

-- Upgrade path for projects created before email verification existed:
-- existing accounts are marked verified, new accounts default to unverified.
alter table public.profiles add column if not exists email_verified boolean not null default true;
alter table public.profiles alter column email_verified set default false;

-- One-time email tokens: signup verification, password reset, passwordless sign-in codes.
create table if not exists public.auth_email_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  purpose text not null check (purpose in ('verify_email', 'password_reset', 'signin_code')),
  token_hash text not null,
  attempts integer not null default 0,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists auth_email_tokens_hash_idx on public.auth_email_tokens (token_hash);
create index if not exists auth_email_tokens_user_purpose_idx on public.auth_email_tokens (user_id, purpose, created_at desc);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ─────────────────────────────  CATEGORIES  ─────────────────────────────
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  tagline text default '',
  description text default '',
  image text default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────  PRODUCTS  ─────────────────────────────
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category_slug text not null references public.categories(slug) on update cascade,
  short_description text default '',
  description text default '',
  story text default '',
  price numeric(12,2) not null check (price >= 0),
  mrp numeric(12,2) not null check (mrp >= 0),
  stock integer not null default 0 check (stock >= 0),
  sku text unique,
  fabric text default '',
  weave text default '',
  color text default '',
  color_hex text default '#7a1f2b',
  blouse_details text default '',
  saree_length text default '',
  care text[] not null default '{}',
  occasion text[] not null default '{}',
  images text[] not null default '{}',
  badge text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  rating numeric(2,1) not null default 4.8,
  review_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_slug);
create index if not exists products_active_idx on public.products (is_active);
create index if not exists products_featured_idx on public.products (is_featured);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

-- ─────────────────────────────  ORDERS  ─────────────────────────────
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  tracking_token uuid not null default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address jsonb not null,
  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  shipping numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  coupon_code text,
  payment_method text not null default 'cod' check (payment_method in ('cod', 'online')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  status text not null default 'placed' check (status in ('placed', 'confirmed', 'finishing', 'quality_check', 'shipped', 'out_for_delivery', 'delivered', 'cancelled')),
  notes text,
  rating integer check (rating between 1 and 5),
  review text,
  rated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Upgrade path for existing projects: per-order star rating + review
alter table public.orders add column if not exists rating integer;
alter table public.orders add column if not exists review text;
alter table public.orders add column if not exists rated_at timestamptz;
do $$
begin
  alter table public.orders add constraint orders_rating_check check (rating between 1 and 5);
exception when duplicate_object then null;
end $$;

create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_email_idx on public.orders (lower(customer_email));
create index if not exists orders_status_idx on public.orders (status);

drop trigger if exists orders_touch_updated_at on public.orders;
create trigger orders_touch_updated_at
  before update on public.orders
  for each row execute function public.touch_updated_at();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null,
  slug text not null,
  image text,
  price numeric(12,2) not null,
  quantity integer not null check (quantity > 0),
  line_total numeric(12,2) not null
);

create index if not exists order_items_order_idx on public.order_items (order_id);

create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  title text not null,
  description text default '',
  location text,
  created_at timestamptz not null default now()
);

create index if not exists order_events_order_idx on public.order_events (order_id, created_at);

-- ─────────────────────────────  BLOG  ─────────────────────────────
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text default '',
  content text default '',
  cover_image text default '',
  category text default 'Journal',
  author text default 'Prahamya Journal',
  read_time text default '5 min read',
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists blog_posts_touch_updated_at on public.blog_posts;
create trigger blog_posts_touch_updated_at
  before update on public.blog_posts
  for each row execute function public.touch_updated_at();

-- ─────────────────────────────  INQUIRIES  ─────────────────────────────
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'expert' check (type in ('expert', 'contact')),
  name text not null,
  email text not null,
  phone text not null,
  occasion text default '',
  city text default '',
  preferred_date date,
  preferred_time text default '',
  budget text default '',
  message text default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'scheduled', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists inquiries_created_idx on public.inquiries (created_at desc);

drop trigger if exists inquiries_touch_updated_at on public.inquiries;
create trigger inquiries_touch_updated_at
  before update on public.inquiries
  for each row execute function public.touch_updated_at();

-- ─────────────────────────────  TESTIMONIALS  ─────────────────────────────
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text default '',
  quote text not null,
  product text default '',
  rating integer not null default 5 check (rating between 1 and 5),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────  COUPONS  ─────────────────────────────
create table if not exists public.coupons (
  code text primary key,
  description text default '',
  discount_type text not null default 'percent' check (discount_type in ('percent', 'fixed')),
  discount_value numeric(12,2) not null default 0,
  min_order numeric(12,2) not null default 0,
  max_discount numeric(12,2),
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────  SETTINGS  ─────────────────────────────
create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ═══════════════════════════════════════════════════════════════════════════
--  ROW LEVEL SECURITY
-- ═══════════════════════════════════════════════════════════════════════════
alter table public.profiles enable row level security;
alter table public.auth_email_tokens enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.blog_posts enable row level security;
alter table public.inquiries enable row level security;
alter table public.testimonials enable row level security;
alter table public.coupons enable row level security;
alter table public.settings enable row level security;

-- Profiles: read own profile; only admins may update (prevents self-promotion to admin / self-verification)
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select to authenticated using (auth.uid() = id or public.is_admin());
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update" on public.profiles for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "profiles_admin_insert" on public.profiles;
create policy "profiles_admin_insert" on public.profiles for insert to authenticated with check (public.is_admin());
-- auth_email_tokens has RLS enabled with no public policies: service-role API routes only.

-- Categories
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories for select to anon, authenticated using (is_active or public.is_admin());
drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Products (public read so Realtime inventory updates reach every storefront)
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products for select to anon, authenticated using (is_active or public.is_admin());
drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Blog posts
drop policy if exists "blog_public_read" on public.blog_posts;
create policy "blog_public_read" on public.blog_posts for select to anon, authenticated using (is_published or public.is_admin());
drop policy if exists "blog_admin_write" on public.blog_posts;
create policy "blog_admin_write" on public.blog_posts for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Testimonials
drop policy if exists "testimonials_public_read" on public.testimonials;
create policy "testimonials_public_read" on public.testimonials for select to anon, authenticated using (is_active or public.is_admin());
drop policy if exists "testimonials_admin_write" on public.testimonials;
create policy "testimonials_admin_write" on public.testimonials for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Coupons
drop policy if exists "coupons_public_read" on public.coupons;
create policy "coupons_public_read" on public.coupons for select to anon, authenticated using (is_active);
drop policy if exists "coupons_admin_write" on public.coupons;
create policy "coupons_admin_write" on public.coupons for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Settings
drop policy if exists "settings_public_read" on public.settings;
create policy "settings_public_read" on public.settings for select to anon, authenticated using (true);
drop policy if exists "settings_admin_write" on public.settings;
create policy "settings_admin_write" on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Orders & events: admin only (customers use security-definer RPCs by tracking token/contact)
drop policy if exists "orders_admin_all" on public.orders;
create policy "orders_admin_all" on public.orders for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "order_items_admin_all" on public.order_items;
create policy "order_items_admin_all" on public.order_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "order_events_admin_all" on public.order_events;
create policy "order_events_admin_all" on public.order_events for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Inquiries: admin only (submitted via API / service role)
drop policy if exists "inquiries_admin_all" on public.inquiries;
create policy "inquiries_admin_all" on public.inquiries for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ═══════════════════════════════════════════════════════════════════════════
--  ORDER PLACEMENT RPC — atomic stock check + decrement
-- ═══════════════════════════════════════════════════════════════════════════
create or replace function public.place_order(
  p_customer jsonb,
  p_items jsonb,
  p_payment_method text default 'cod',
  p_coupon_code text default null,
  p_user_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_subtotal numeric(12,2) := 0;
  v_discount numeric(12,2) := 0;
  v_shipping numeric(12,2) := 0;
  v_total numeric(12,2);
  v_threshold numeric(12,2) := 2999;
  v_fee numeric(12,2) := 149;
  v_coupon public.coupons%rowtype;
  v_code text := upper(trim(coalesce(p_coupon_code, '')));
  v_order public.orders%rowtype;
  v_line record;
  v_items_jsonb jsonb := '[]'::jsonb;
  v_customer_name text;
  v_customer_email text;
  v_customer_phone text;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your bag is empty.';
  end if;

  v_customer_name := trim(coalesce(p_customer ->> 'name', ''));
  v_customer_email := lower(trim(coalesce(p_customer ->> 'email', '')));
  v_customer_phone := trim(coalesce(p_customer ->> 'phone', ''));

  if v_customer_name = '' or v_customer_email = '' or v_customer_phone = '' then
    raise exception 'Name, email and phone are required.';
  end if;
  if p_customer -> 'address' is null or jsonb_typeof(p_customer -> 'address') <> 'object' then
    raise exception 'A complete shipping address is required.';
  end if;
  if coalesce(p_payment_method, 'cod') not in ('cod', 'online') then
    raise exception 'Unsupported payment method.';
  end if;

  begin
    select coalesce((value ->> 'free_shipping_threshold')::numeric, 2999),
           coalesce((value ->> 'shipping_fee')::numeric, 149)
      into v_threshold, v_fee
      from public.settings where key = 'store';
  exception when others then
    v_threshold := 2999; v_fee := 149;
  end;
  v_threshold := coalesce(v_threshold, 2999);
  v_fee := coalesce(v_fee, 149);

  -- First pass: lock rows in a deterministic order to avoid deadlocks, validate stock.
  for v_item in
    select value from jsonb_array_elements(p_items)
    order by (value ->> 'product_id')
  loop
    v_qty := coalesce((v_item ->> 'quantity')::integer, 0);
    if v_qty <= 0 then
      raise exception 'Invalid quantity in bag.';
    end if;
    select * into v_product from public.products
      where id = (v_item ->> 'product_id')::uuid
      for update;
    if not found or not v_product.is_active then
      raise exception 'A saree in your bag is no longer available.';
    end if;
    if v_product.stock < v_qty then
      raise exception 'Only % left of "%". Please update your bag.', v_product.stock, v_product.name
        using errcode = 'P0001', hint = 'insufficient_stock';
    end if;
  end loop;

  -- Coupon
  if v_code <> '' then
    select * into v_coupon from public.coupons where code = v_code and is_active = true;
    if not found then
      raise exception 'Coupon "%" is not valid.', v_code using hint = 'invalid_coupon';
    end if;
    if v_coupon.expires_at is not null and v_coupon.expires_at < now() then
      raise exception 'Coupon "%" has expired.', v_code using hint = 'invalid_coupon';
    end if;
  end if;

  -- Second pass: compute totals from server-side prices and decrement stock atomically.
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::integer;
    select * into v_product from public.products where id = (v_item ->> 'product_id')::uuid;
    v_subtotal := v_subtotal + (v_product.price * v_qty);
    v_items_jsonb := v_items_jsonb || jsonb_build_object(
      'product_id', v_product.id,
      'name', v_product.name,
      'slug', v_product.slug,
      'image', coalesce(v_product.images[1], ''),
      'price', v_product.price,
      'quantity', v_qty,
      'line_total', (v_product.price * v_qty)
    );
  end loop;

  if v_code <> '' then
    if v_subtotal < v_coupon.min_order then
      raise exception 'Coupon "%" needs a minimum order of ₹%.', v_code, v_coupon.min_order using hint = 'invalid_coupon';
    end if;
    if v_coupon.discount_type = 'percent' then
      v_discount := round(v_subtotal * v_coupon.discount_value / 100.0, 2);
      if v_coupon.max_discount is not null then
        v_discount := least(v_discount, v_coupon.max_discount);
      end if;
    else
      v_discount := least(v_coupon.discount_value, v_subtotal);
    end if;
  end if;

  if (v_subtotal - v_discount) < v_threshold then
    v_shipping := v_fee;
  end if;
  v_total := v_subtotal - v_discount + v_shipping;

  insert into public.orders (
    order_number, user_id, customer_name, customer_email, customer_phone,
    shipping_address, subtotal, discount, shipping, total, coupon_code,
    payment_method, payment_status, status, notes
  ) values (
    'PRG-' || to_char(now() at time zone 'Asia/Kolkata', 'YYYYMMDD') || '-' ||
      upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
    p_user_id, v_customer_name, v_customer_email, v_customer_phone,
    p_customer -> 'address', v_subtotal, v_discount, v_shipping, v_total,
    nullif(v_code, ''), p_payment_method, 'pending', 'placed',
    nullif(trim(coalesce(p_customer ->> 'notes', '')), '')
  ) returning * into v_order;

  insert into public.order_items (order_id, product_id, name, slug, image, price, quantity, line_total)
  select v_order.id, (x ->> 'product_id')::uuid, x ->> 'name', x ->> 'slug', x ->> 'image',
         (x ->> 'price')::numeric, (x ->> 'quantity')::integer, (x ->> 'line_total')::numeric
  from jsonb_array_elements(v_items_jsonb) as x;

  -- Decrement inventory for each line (row locks already held from pass 1)
  for v_line in
    select (x ->> 'product_id')::uuid as product_id, sum((x ->> 'quantity')::integer) as qty
    from jsonb_array_elements(v_items_jsonb) as x
    group by 1
  loop
    update public.products
       set stock = stock - v_line.qty
     where id = v_line.product_id;
  end loop;

  insert into public.order_events (order_id, status, title, description, location)
  values (
    v_order.id, 'placed', 'Order Placed',
    'We have received your order and reserved your weave.',
    'Prahamya Studio, Chennai'
  );

  return jsonb_build_object(
    'id', v_order.id,
    'order_number', v_order.order_number,
    'tracking_token', v_order.tracking_token,
    'subtotal', v_order.subtotal,
    'discount', v_order.discount,
    'shipping', v_order.shipping,
    'total', v_order.total,
    'status', v_order.status,
    'created_at', v_order.created_at
  );
end;
$$;

-- Public tracking helpers
create or replace function public.order_payload(p_order public.orders)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'id', p_order.id,
    'order_number', p_order.order_number,
    'customer_name', p_order.customer_name,
    'customer_email', p_order.customer_email,
    'customer_phone', p_order.customer_phone,
    'shipping_address', p_order.shipping_address,
    'subtotal', p_order.subtotal,
    'discount', p_order.discount,
    'shipping', p_order.shipping,
    'total', p_order.total,
    'coupon_code', p_order.coupon_code,
    'payment_method', p_order.payment_method,
    'payment_status', p_order.payment_status,
    'status', p_order.status,
    'notes', p_order.notes,
    'rating', p_order.rating,
    'review', p_order.review,
    'rated_at', p_order.rated_at,
    'created_at', p_order.created_at,
    'updated_at', p_order.updated_at,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', oi.id, 'product_id', oi.product_id, 'name', oi.name, 'slug', oi.slug,
        'image', oi.image, 'price', oi.price, 'quantity', oi.quantity, 'line_total', oi.line_total
      ) order by oi.name)
      from public.order_items oi where oi.order_id = p_order.id
    ), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', oe.id, 'status', oe.status, 'title', oe.title, 'description', oe.description,
        'location', oe.location, 'created_at', oe.created_at
      ) order by oe.created_at, oe.id)
      from public.order_events oe where oe.order_id = p_order.id
    ), '[]'::jsonb)
  );
$$;

create or replace function public.track_order(p_order_number text, p_contact text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_contact text := trim(coalesce(p_contact, ''));
  v_digits text := regexp_replace(coalesce(p_contact, ''), '\D', '', 'g');
begin
  select * into v_order from public.orders
   where order_number = upper(trim(coalesce(p_order_number, '')))
     and (
       lower(customer_email) = lower(v_contact)
       or (length(v_digits) >= 10 and regexp_replace(customer_phone, '\D', '', 'g') = v_digits)
     )
   limit 1;
  if not found then
    return null;
  end if;
  return public.order_payload(v_order);
end;
$$;

create or replace function public.get_order_by_token(p_token uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where tracking_token = p_token limit 1;
  if not found then
    return null;
  end if;
  return public.order_payload(v_order);
end;
$$;

grant execute on function public.place_order(jsonb, jsonb, text, text, uuid) to anon, authenticated, service_role;
grant execute on function public.track_order(text, text) to anon, authenticated, service_role;
grant execute on function public.get_order_by_token(uuid) to anon, authenticated, service_role;

-- ═══════════════════════════════════════════════════════════════════════════
--  API ROLE GRANTS
--  Tables created outside the Supabase dashboard don't automatically inherit
--  grants, so we assign them explicitly. RLS still governs every row.
-- ═══════════════════════════════════════════════════════════════════════════
grant usage on schema public to anon, authenticated, service_role;
grant select on public.categories, public.products, public.blog_posts, public.testimonials, public.settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.blog_posts, public.testimonials, public.coupons, public.settings to authenticated;
grant select on public.coupons to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all privileges on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;

alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant select on tables to anon;

-- ═══════════════════════════════════════════════════════════════════════════
--  REALTIME — inventory, orders, order events & inquiries
-- ═══════════════════════════════════════════════════════════════════════════
alter table public.products replica identity full;
alter table public.orders replica identity full;
alter table public.order_events replica identity full;
alter table public.inquiries replica identity full;

do $$
begin
  begin
    alter publication supabase_realtime add table public.products;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.orders;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.order_events;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.inquiries;
  exception when duplicate_object then null;
  end;
end $$;

-- Done.
