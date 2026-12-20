-- =====================================================================
-- VYORA — Complete Supabase Database Schema, Transactions & RLS
-- Tables: profiles, products, addresses, carts, orders, order_items,
--         payments, newsletter_subscribers, contact_messages
-- Exclusive Owner Admin: akshendra.dwivedi1@gmail.com
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- 1. PROFILES (extends auth.users; strictly prevents role escalation)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint only_owner_can_be_admin
    check (role <> 'admin' or lower(email) = 'akshendra.dwivedi1@gmail.com')
);

alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and lower(email) = 'akshendra.dwivedi1@gmail.com'
  );
$$;

-- Guard trigger: prevent any non-service-role update from changing role/email
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
as $$
begin
  if current_setting('role', true) not in ('service_role', 'postgres', 'supabase_admin') then
    new.role := old.role;
    new.email := old.email;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_role on public.profiles;
create trigger trg_protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create or replace function public.current_profile_role()
returns text
language sql
security definer
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = public.current_profile_role()
  );

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Idempotent backfill for already-registered users (preserves existing data!)
insert into public.profiles (id, email, full_name, role)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data ->> 'full_name', ''),
  case when lower(u.email) = 'akshendra.dwivedi1@gmail.com' then 'admin' else 'customer' end
from auth.users u
on conflict (id) do update
  set role = case
    when lower(excluded.email) = 'akshendra.dwivedi1@gmail.com' then 'admin'
    else public.profiles.role
  end;

-- ---------------------------------------------------------------------
-- 2. PRODUCTS
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  name text not null,
  short_name text not null,
  tagline text not null,
  description text not null,
  flavor_notes jsonb not null default '[]'::jsonb,
  category text not null default 'Citrus',
  volume_ml integer not null default 330,
  caffeine_mg integer not null default 140,
  sugar_grams integer not null default 0,
  calories integer not null default 20,
  price_inr integer not null check (price_inr > 0),
  compare_at_price_inr integer,
  stock integer not null default 0 check (stock >= 0),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  rating numeric(2,1) not null default 4.9,
  review_count integer not null default 0,
  theme jsonb not null default '{}'::jsonb,
  ingredients jsonb not null default '[]'::jsonb,
  nutrition jsonb not null default '[]'::jsonb,
  packs jsonb not null default '[]'::jsonb,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products for insert
  with check (public.is_admin());

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products for delete
  using (public.is_admin());

-- ---------------------------------------------------------------------
-- 3. ADDRESSES (customer-isolated delivery addresses)
-- ---------------------------------------------------------------------
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  postal_code text not null check (postal_code ~ '^\d{6}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.addresses enable row level security;

create index if not exists idx_addresses_user_id
  on public.addresses (user_id, is_default desc, created_at desc);

drop policy if exists "Customers manage own addresses" on public.addresses;
create policy "Customers manage own addresses"
  on public.addresses for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- 4. CARTS (optional server-side cart persistence per user)
-- ---------------------------------------------------------------------
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.carts enable row level security;

drop policy if exists "Customers manage own cart" on public.carts;
create policy "Customers manage own cart"
  on public.carts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- 5. ORDERS
-- ---------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  idempotency_key text unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_email text not null,
  customer_name text not null,
  status text not null default 'pending' check (
    status in (
      'pending', 'payment_failed', 'paid', 'confirmed',
      'processing', 'shipped', 'delivered', 'cancelled'
    )
  ),
  payment_status text not null default 'pending' check (
    payment_status in ('pending', 'paid', 'failed', 'cancelled', 'demo_paid', 'refunded')
  ),
  payment_provider text not null default 'razorpay' check (
    payment_provider in ('razorpay', 'demo')
  ),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  razorpay_signature text,
  subtotal_inr integer not null check (subtotal_inr >= 0),
  shipping_inr integer not null default 0 check (shipping_inr >= 0),
  total_inr integer not null check (total_inr >= 0),
  items jsonb not null default '[]'::jsonb,
  shipping_address jsonb not null default '{}'::jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create index if not exists idx_orders_user_created
  on public.orders (user_id, created_at desc);
create index if not exists idx_orders_status
  on public.orders (status);
create index if not exists idx_orders_customer_email
  on public.orders (lower(customer_email));

drop policy if exists "Customers read own orders" on public.orders;
create policy "Customers read own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------
-- 6. ORDER ITEMS (normalized snapshot at time of purchase)
-- ---------------------------------------------------------------------
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  product_name text not null,
  pack_id text not null,
  pack_label text not null,
  cans_per_pack integer not null check (cans_per_pack > 0),
  quantity integer not null check (quantity > 0),
  unit_price_inr integer not null check (unit_price_inr > 0),
  line_total_inr integer not null check (line_total_inr > 0),
  created_at timestamptz not null default now()
);

alter table public.order_items enable row level security;

create index if not exists idx_order_items_order_id
  on public.order_items (order_id);
create index if not exists idx_order_items_product_id
  on public.order_items (product_id);

drop policy if exists "Customers read own order items" on public.order_items;
create policy "Customers read own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- ---------------------------------------------------------------------
-- 7. PAYMENTS (secure payment audit log)
-- ---------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  provider text not null default 'razorpay',
  razorpay_order_id text,
  razorpay_payment_id text unique,
  razorpay_signature text,
  amount_inr integer not null check (amount_inr >= 0),
  currency text not null default 'INR',
  status text not null check (status in ('created', 'paid', 'failed', 'cancelled', 'refunded')),
  failure_reason text,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.payments enable row level security;

create index if not exists idx_payments_order_id
  on public.payments (order_id);
create index if not exists idx_payments_user_id
  on public.payments (user_id);
create index if not exists idx_payments_status
  on public.payments (status);

drop policy if exists "Customers read own payments" on public.payments;
create policy "Customers read own payments"
  on public.payments for select
  using (auth.uid() = user_id or public.is_admin());

-- ---------------------------------------------------------------------
-- 8. ATOMIC TRANSACTION RPC: confirm paid order & decrement stock
-- ---------------------------------------------------------------------
create or replace function public.confirm_paid_order(
  p_order_id uuid,
  p_razorpay_order_id text,
  p_razorpay_payment_id text,
  p_razorpay_signature text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
begin
  select * into v_order
  from public.orders
  where id = p_order_id
    and razorpay_order_id = p_razorpay_order_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'order_not_found');
  end if;

  -- Idempotency: already confirmed/paid
  if v_order.payment_status = 'paid' then
    return jsonb_build_object('ok', true, 'already_paid', true, 'order_id', v_order.id);
  end if;

  -- Decrement product inventory safely
  for v_item in
    select product_id, cans_per_pack * quantity as cans_ordered
    from public.order_items
    where order_id = v_order.id and product_id is not null
  loop
    update public.products
    set stock = greatest(0, stock - v_item.cans_ordered),
        updated_at = now()
    where id = v_item.product_id;
  end loop;

  update public.orders
  set status = 'paid',
      payment_status = 'paid',
      razorpay_payment_id = p_razorpay_payment_id,
      razorpay_signature = p_razorpay_signature,
      updated_at = now()
  where id = v_order.id;

  update public.payments
  set status = 'paid',
      razorpay_payment_id = p_razorpay_payment_id,
      razorpay_signature = p_razorpay_signature,
      verified_at = now(),
      updated_at = now()
  where order_id = v_order.id and razorpay_order_id = p_razorpay_order_id;

  return jsonb_build_object('ok', true, 'already_paid', false, 'order_id', v_order.id);
end;
$$;

-- Restrict atomic payment-confirmation RPC strictly to trusted server-side service_role
revoke all on function public.confirm_paid_order(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.confirm_paid_order(uuid, text, text, text) to service_role;

-- ---------------------------------------------------------------------
-- 9. NEWSLETTER & CONTACT
-- ---------------------------------------------------------------------
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  source text default 'homepage',
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

drop policy if exists "Anyone can subscribe to newsletter" on public.newsletter_subscribers;
create policy "Anyone can subscribe to newsletter"
  on public.newsletter_subscribers for insert with check (true);

drop policy if exists "Admins view subscribers" on public.newsletter_subscribers;
create policy "Admins view subscribers"
  on public.newsletter_subscribers for select using (public.is_admin());

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can send contact message" on public.contact_messages;
create policy "Anyone can send contact message"
  on public.contact_messages for insert with check (true);

drop policy if exists "Admins view contact messages" on public.contact_messages;
create policy "Admins view contact messages"
  on public.contact_messages for select using (public.is_admin());

-- ---------------------------------------------------------------------
-- 10. STORAGE BUCKET: product-images (public read, owner-admin write)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Owner admin can upload product images" on storage.objects;
create policy "Owner admin can upload product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Owner admin can delete product images" on storage.objects;
create policy "Owner admin can delete product images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

-- ---------------------------------------------------------------------
-- 11. SEED INITIAL VYORA PRODUCTS
-- ---------------------------------------------------------------------
insert into public.products (
  id, slug, name, short_name, tagline, description, flavor_notes, category,
  volume_ml, caffeine_mg, sugar_grams, calories, price_inr, compare_at_price_inr,
  stock, is_featured, is_active, rating, review_count, theme, ingredients, nutrition, packs, image_url
) values
(
  'vyora-citrus-blast', 'citrus-blast', 'VYORA Citrus Blast', 'Citrus Blast',
  'Electric yuzu zest meets crisp botanical lift.',
  'A razor-sharp burst of Japanese yuzu, Sicilian lemon peel, and cooling mint layered over sparkling mineral water. Formulated with 140mg natural green tea caffeine and L-theanine for jitter-free creative velocity.',
  '["Yuzu Zest", "Sicilian Lemon", "Crushed Mint"]'::jsonb, 'Citrus',
  330, 140, 0, 18, 149, 179, 148, true, true, 4.9, 412,
  '{"primary":"#C8FF2E","secondary":"#00D67D","accent":"#F3FFAD","surface":"#09170D","surfaceDeep":"#040C07","textOnPrimary":"#0A140B","glow":"rgba(200,255,46,0.42)","badgeText":"ZESTY FOCUS","canBodyTop":"#D2FF3A","canBodyBottom":"#00B96B","canStripe":"#0B1D10"}'::jsonb,
  '[{"name":"Japanese Yuzu Extract","benefit":"Bright aromatic citrus profile rich in vitamin C.","origin":"Kochi inspired","accent":"#C8FF2E"},{"name":"Green Tea Caffeine","benefit":"140mg clean steady plant-derived energy.","origin":"Assam & Nilgiri Estates","accent":"#00D67D"},{"name":"L-Theanine (100mg)","benefit":"Calm locked-in focus without spikes.","origin":"Botanical Amino Blend","accent":"#A6FF85"}]'::jsonb,
  '[{"label":"Energy","value":"18","unit":"kcal"},{"label":"Natural Caffeine","value":"140","unit":"mg"},{"label":"L-Theanine","value":"100","unit":"mg"},{"label":"Added Sugar","value":"0","unit":"g"}]'::jsonb,
  '[{"id":"single","label":"Single Can","quantity":1,"priceInr":149},{"id":"pack-4","label":"4-Can Starter","quantity":4,"priceInr":549,"savingsLabel":"Save Rs 47"},{"id":"pack-12","label":"12-Can Case","quantity":12,"priceInr":1499,"savingsLabel":"Save Rs 289"}]'::jsonb,
  '/images/splash-macro.jpg'
),
(
  'vyora-berry-rush', 'berry-rush', 'VYORA Berry Rush', 'Berry Rush',
  'Velvet wild berry collision with electric hibiscus.',
  'Juicy wild blackberries and tart raspberries collide with ruby hibiscus flowers and a kiss of blackcurrant. Vibrant, bold, and engineered for late-night builds and high-output afternoons.',
  '["Wild Blackberry", "Tart Raspberry", "Ruby Hibiscus"]'::jsonb, 'Berry',
  330, 150, 0, 22, 159, 189, 112, true, true, 4.9, 389,
  '{"primary":"#FF2E88","secondary":"#8C3DFF","accent":"#FFB3D6","surface":"#180619","surfaceDeep":"#0B020C","textOnPrimary":"#18030F","glow":"rgba(255,46,136,0.44)","badgeText":"ANTIOXIDANT LIFT","canBodyTop":"#FF338F","canBodyBottom":"#6D28FF","canStripe":"#1D0720"}'::jsonb,
  '[{"name":"Wild Blackberry & Raspberry","benefit":"Lush berry complexity packed with polyphenols.","origin":"Cold-pressed fruit essence","accent":"#FF2E88"},{"name":"Hibiscus Calyx Infusion","benefit":"Crisp floral tartness that sharpens every sip.","origin":"Sun-dried Botanicals","accent":"#FF6FB3"},{"name":"Botanical Caffeine","benefit":"150mg clean lift from coffee and tea leaves.","origin":"Natural Extract","accent":"#A866FF"}]'::jsonb,
  '[{"label":"Energy","value":"22","unit":"kcal"},{"label":"Natural Caffeine","value":"150","unit":"mg"},{"label":"L-Theanine","value":"90","unit":"mg"},{"label":"Added Sugar","value":"0","unit":"g"}]'::jsonb,
  '[{"id":"single","label":"Single Can","quantity":1,"priceInr":159},{"id":"pack-4","label":"4-Can Starter","quantity":4,"priceInr":589,"savingsLabel":"Save Rs 47"},{"id":"pack-12","label":"12-Can Case","quantity":12,"priceInr":1599,"savingsLabel":"Save Rs 309"}]'::jsonb,
  '/images/ingredients-flatlay.jpg'
),
(
  'vyora-tropical-storm', 'tropical-storm', 'VYORA Tropical Storm', 'Tropical Storm',
  'Solar mango, wild passionfruit & fiery ginger spark.',
  'Inspired by peak-season Alphonso mango and electric passionfruit, balanced with a subtle ginger heat on the finish. Tropical Storm delivers sunshine momentum in a razor-cold metallic can.',
  '["Alphonso Mango", "Passionfruit", "Young Ginger"]'::jsonb, 'Tropical',
  330, 145, 0, 24, 159, 189, 96, true, true, 4.8, 274,
  '{"primary":"#FF841F","secondary":"#FFD60A","accent":"#FFE799","surface":"#1C0D03","surfaceDeep":"#0D0501","textOnPrimary":"#1B0C02","glow":"rgba(255,132,31,0.45)","badgeText":"SOLAR ENERGY","canBodyTop":"#FFD000","canBodyBottom":"#FF4D00","canStripe":"#210F03"}'::jsonb,
  '[{"name":"Alphonso Mango Essence","benefit":"Lush tropical aroma with zero heaviness.","origin":"Ratnagiri inspired","accent":"#FFD60A"},{"name":"Wild Passionfruit","benefit":"Bright tangy snap that awakens the palate.","origin":"High-altitude Harvest","accent":"#FF841F"},{"name":"Cold-pressed Ginger","benefit":"Warm refreshing micro-tingle.","origin":"Wayanad inspired","accent":"#FFB84D"}]'::jsonb,
  '[{"label":"Energy","value":"24","unit":"kcal"},{"label":"Natural Caffeine","value":"145","unit":"mg"},{"label":"L-Theanine","value":"100","unit":"mg"},{"label":"Added Sugar","value":"0","unit":"g"}]'::jsonb,
  '[{"id":"single","label":"Single Can","quantity":1,"priceInr":159},{"id":"pack-4","label":"4-Can Starter","quantity":4,"priceInr":589,"savingsLabel":"Save Rs 47"},{"id":"pack-12","label":"12-Can Case","quantity":12,"priceInr":1599,"savingsLabel":"Save Rs 309"}]'::jsonb,
  '/images/lifestyle-campaign.jpg'
),
(
  'vyora-original-energy', 'original-energy', 'VYORA Original Energy', 'Original Energy',
  'Glacial clarity. White peach, yerba & pure mineral snap.',
  'The flagship formula that started VYORA. Ultra-clean botanical yerba infusion softened with white peach aroma, crisp bergamot, and a whisper of Himalayan mineral salt.',
  '["White Peach", "Crisp Bergamot", "Mineral Yerba"]'::jsonb, 'Original',
  330, 160, 0, 14, 139, 169, 204, true, true, 5.0, 528,
  '{"primary":"#00E5FF","secondary":"#3B82F6","accent":"#B8F6FF","surface":"#04101F","surfaceDeep":"#020710","textOnPrimary":"#02111D","glow":"rgba(0,229,255,0.42)","badgeText":"SIGNATURE FORMULA","canBodyTop":"#00F0FF","canBodyBottom":"#2563EB","canStripe":"#061529"}'::jsonb,
  '[{"name":"Purified Botanical Yerba","benefit":"Smooth energy with balanced alkaloids.","origin":"Single-origin Infusion","accent":"#00E5FF"},{"name":"White Peach & Bergamot","benefit":"Architectural dry-crisp aroma.","origin":"Natural Distillates","accent":"#7CCBFF"},{"name":"Himalayan Sea Salt","benefit":"Trace minerals replenish electrolytes.","origin":"Natural Rock Mineral","accent":"#B8F6FF"}]'::jsonb,
  '[{"label":"Energy","value":"14","unit":"kcal"},{"label":"Natural Caffeine","value":"160","unit":"mg"},{"label":"L-Theanine","value":"120","unit":"mg"},{"label":"Added Sugar","value":"0","unit":"g"}]'::jsonb,
  '[{"id":"single","label":"Single Can","quantity":1,"priceInr":139},{"id":"pack-4","label":"4-Can Starter","quantity":4,"priceInr":499,"savingsLabel":"Save Rs 57"},{"id":"pack-12","label":"12-Can Case","quantity":12,"priceInr":1399,"savingsLabel":"Save Rs 269"}]'::jsonb,
  '/images/brand-story.jpg'
)
on conflict (id) do nothing;

-- Secure Owner Admin Provisioning (already handled automatically by backfill above for akshendra.dwivedi1@gmail.com)
-- update public.profiles set role = 'admin' where lower(email) = 'akshendra.dwivedi1@gmail.com';

-- ---------------------------------------------------------------------
-- 12. LEAST-PRIVILEGE TABLE GRANTS (RLS enforces row-level isolation)
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

-- Trusted server-side backend (service_role)
grant select, insert, update, delete on table
  public.profiles,
  public.products,
  public.addresses,
  public.carts,
  public.orders,
  public.order_items,
  public.payments,
  public.newsletter_subscribers,
  public.contact_messages
to service_role;

-- Signed-in customers (strictly constrained by RLS policies above)
grant select, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.products to authenticated;
grant select, insert, update, delete on table public.addresses to authenticated;
grant select, insert, update, delete on table public.carts to authenticated;
grant select, update on table public.orders to authenticated;
grant select on table public.order_items to authenticated;
grant select on table public.payments to authenticated;
grant insert on table public.newsletter_subscribers to authenticated;
grant insert on table public.contact_messages to authenticated;

-- Public storefront visitors (strictly constrained by RLS policies above)
grant select on table public.products to anon;
grant insert on table public.newsletter_subscribers to anon;
grant insert on table public.contact_messages to anon;

-- Immediately reload Supabase PostgREST schema cache so new tables & RPCs are visible right away
notify pgrst, 'reload schema';
