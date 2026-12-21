-- =====================================================================
-- VYORA — Non-Destructive Profile Avatar & Enterprise Admin Ops Migration
-- Safe & idempotent. Does NOT delete or overwrite any existing customer data.
-- Prepare & review locally before applying to Supabase.
-- =====================================================================

alter table public.profiles
  add column if not exists avatar_url text;

create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id text not null,
  product_name text not null,
  delta integer not null,
  stock_after integer not null,
  reason text not null,
  actor_email text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_inventory_movements_created
  on public.inventory_movements(created_at desc);

alter table public.inventory_movements enable row level security;
drop policy if exists "Admin read inventory movements" on public.inventory_movements;
create policy "Admin read inventory movements"
  on public.inventory_movements for select
  using (public.is_admin());

create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_activity_created
  on public.admin_activity_logs(created_at desc);

alter table public.admin_activity_logs enable row level security;
drop policy if exists "Admin read activity logs" on public.admin_activity_logs;
create policy "Admin read activity logs"
  on public.admin_activity_logs for select
  using (public.is_admin());

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
drop policy if exists "Public read site settings" on public.site_settings;
create policy "Public read site settings"
  on public.site_settings for select using (true);

notify pgrst, 'reload schema';
