-- VYORA Personal Studio Migration (Non-destructive & Idempotent)
-- Creates user_wallpapers, user_creations, and private storage bucket policies.

create table if not exists public.user_wallpapers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scope text not null default 'global' check (scope in ('global', 'page')),
  page_path text not null default '*',
  theme_id text not null default 'vyora-signature',
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, scope, page_path)
);

create index if not exists idx_user_wallpapers_user on public.user_wallpapers(user_id);

alter table public.user_wallpapers enable row level security;

drop policy if exists "Users can manage own wallpapers" on public.user_wallpapers;
create policy "Users can manage own wallpapers"
  on public.user_wallpapers
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.user_creations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  creation_name text not null,
  image_url text not null,
  storage_path text,
  product_id text,
  product_name text,
  attach_to_product boolean not null default false,
  design_settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_creations_user on public.user_creations(user_id, created_at desc);

alter table public.user_creations enable row level security;

drop policy if exists "Users can manage own creations" on public.user_creations;
create policy "Users can manage own creations"
  on public.user_creations
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update, delete on public.user_wallpapers to authenticated;
grant select, insert, update, delete on public.user_creations to authenticated;

notify pgrst, 'reload schema';
