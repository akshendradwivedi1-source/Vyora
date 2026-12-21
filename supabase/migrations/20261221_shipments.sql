-- =====================================================================
-- VYORA — Shipments & Tracking Extension (Non-destructive & Idempotent)
-- Safe to run alongside existing supabase/schema.sql without deleting data.
-- =====================================================================

create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid unique not null references public.orders(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  shiprocket_order_id text,
  shipment_id text,
  awb_number text unique,
  courier_name text,
  courier_logo_url text,
  status text not null default 'order_confirmed' check (
    status in (
      'order_confirmed', 'order_processed', 'packed', 'shipped',
      'picked_up', 'in_transit', 'reached_destination_hub',
      'out_for_delivery', 'delivered', 'delayed', 'cancelled',
      'returned', 'undelivered'
    )
  ),
  status_label text not null default 'Order Confirmed',
  estimated_delivery timestamptz,
  latest_location text,
  location_source text not null default 'hub_scan' check (location_source in ('gps', 'hub_scan')),
  latest_lat double precision,
  latest_lng double precision,
  pickup_lat double precision,
  pickup_lng double precision,
  pickup_label text,
  destination_lat double precision,
  destination_lng double precision,
  destination_label text,
  transit_coords jsonb not null default '[]'::jsonb,
  tracking_events jsonb not null default '[]'::jsonb,
  is_delayed boolean not null default false,
  exception_message text,
  is_demo boolean not null default false,
  last_tracked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shipments_order_id on public.shipments (order_id);
create index if not exists idx_shipments_user_id on public.shipments (user_id);
create index if not exists idx_shipments_awb on public.shipments (awb_number);
create index if not exists idx_shipments_status on public.shipments (status);

alter table public.shipments enable row level security;

drop policy if exists "Customers read own shipments" on public.shipments;
create policy "Customers read own shipments"
  on public.shipments for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admins manage shipments" on public.shipments;
create policy "Admins manage shipments"
  on public.shipments for all
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update, delete on table public.shipments to service_role;
grant select on table public.shipments to authenticated;

notify pgrst, 'reload schema';
