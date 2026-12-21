-- =====================================================================
-- VYORA REWARDS — Complete Loyalty, Referral, Tiers & Ledger Schema
-- Safe, idempotent migration. Preserves all existing tables and data.
-- =====================================================================

create table if not exists public.reward_tiers (
  id text primary key,
  name text not null,
  min_lifetime_points integer not null check (min_lifetime_points >= 0),
  sort_order integer not null,
  badge_color text not null default '#C8FF2E',
  perks jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.reward_rules (
  id text primary key,
  title text not null,
  description text not null,
  points integer not null check (points >= 0),
  is_active boolean not null default true,
  max_per_user integer, -- null = unlimited
  updated_at timestamptz not null default now()
);

create table if not exists public.reward_catalogue (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  points_required integer not null check (points_required > 0),
  reward_type text not null check (reward_type in ('flat_discount', 'percent_discount', 'free_shipping', 'merchandise')),
  discount_value integer not null default 0 check (discount_value >= 0),
  min_order_inr integer not null default 0 check (min_order_inr >= 0),
  min_tier_id text references public.reward_tiers(id),
  expiry_days integer not null default 30 check (expiry_days > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reward_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  available_points integer not null default 0 check (available_points >= 0),
  lifetime_points integer not null default 0 check (lifetime_points >= 0),
  redeemed_points integer not null default 0 check (redeemed_points >= 0),
  tier_id text not null default 'starter' references public.reward_tiers(id),
  is_suspended boolean not null default false,
  suspension_reason text,
  birthday date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reward_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  rule_id text references public.reward_rules(id),
  order_id uuid references public.orders(id) on delete set null,
  tx_type text not null check (tx_type in ('earn', 'redeem', 'adjust', 'reversal', 'expire')),
  points_delta integer not null,
  balance_after integer not null check (balance_after >= 0),
  description text not null,
  idempotency_key text unique,
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create index if not exists idx_reward_tx_user_created
  on public.reward_transactions(user_id, created_at desc);

create table if not exists public.reward_redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reward_id uuid references public.reward_catalogue(id) on delete set null,
  reward_title text not null,
  reward_type text not null,
  discount_value integer not null default 0,
  min_order_inr integer not null default 0,
  points_spent integer not null check (points_spent > 0),
  coupon_code text unique not null,
  status text not null default 'active' check (status in ('active', 'reserved', 'used', 'expired', 'cancelled')),
  reserved_order_id uuid references public.orders(id) on delete set null,
  used_order_id uuid references public.orders(id) on delete set null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reward_redemptions_user
  on public.reward_redemptions(user_id, created_at desc);

create table if not exists public.referral_codes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists public.referral_events (
  id uuid primary key default gen_random_uuid(),
  referrer_user_id uuid not null references auth.users(id) on delete cascade,
  referred_user_id uuid unique not null references auth.users(id) on delete cascade,
  referral_code text not null,
  status text not null default 'pending' check (status in ('pending', 'qualified', 'rejected')),
  qualifying_order_id uuid references public.orders(id) on delete set null,
  points_awarded integer not null default 0,
  created_at timestamptz not null default now(),
  qualified_at timestamptz,
  constraint no_self_referral check (referrer_user_id <> referred_user_id)
);

create table if not exists public.reward_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_key text not null,
  title text not null,
  description text not null,
  unlocked_at timestamptz not null default now(),
  unique (user_id, badge_key)
);

create table if not exists public.reward_campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  multiplier numeric(4,2) not null default 1.50 check (multiplier >= 1.00),
  bonus_points integer not null default 0 check (bonus_points >= 0),
  is_active boolean not null default true,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

-- Seed Default Tiers (Idempotent)
insert into public.reward_tiers (id, name, min_lifetime_points, sort_order, badge_color, perks)
values
  ('starter', 'VYORA Starter', 0, 1, '#C8FF2E', '["Earn standard points on every sip","Access to core discount coupons"]'::jsonb),
  ('explorer', 'VYORA Explorer', 1000, 2, '#1FE4D4', '["Special Explorer offers","Exclusive achievement badges"]'::jsonb),
  ('insider', 'VYORA Insider', 3000, 3, '#FFE436', '["Early access to seasonal drops","Special Insider reward catalogue"]'::jsonb),
  ('vip', 'VYORA VIP', 7500, 4, '#FF6B1A', '["Exclusive VIP offers & merch","Priority customer support"]'::jsonb)
on conflict (id) do nothing;

-- Seed Default Rules (Idempotent)
insert into public.reward_rules (id, title, description, points, is_active, max_per_user)
values
  ('account_created', 'Create an account', 'Welcome bonus on verified account signup', 50, true, 1),
  ('first_purchase', 'Complete first purchase', 'Bonus awarded on your first paid VYORA order', 100, true, 1),
  ('purchase_spend', 'Every ₹100 spent', '10 points per ₹100 paid (excluding cancelled/refunded)', 10, true, null),
  ('approved_review', 'Write an approved product review', 'Share feedback on a verified purchase', 25, true, 5),
  ('profile_complete', 'Complete customer profile', 'Add your full name and phone number', 25, true, 1),
  ('referral_qualifying', 'Refer a new customer', 'Awarded after your friend completes their first paid order', 100, true, 25),
  ('birthday_reward', 'Birthday reward', 'Annual birthday celebration bonus', 50, true, null)
on conflict (id) do nothing;

-- Seed Default Rewards Catalogue (Only if empty)
insert into public.reward_catalogue (title, description, points_required, reward_type, discount_value, min_order_inr, expiry_days)
select * from (
  values
    ('₹50 Discount Coupon', 'Flat ₹50 off your next VYORA order', 500, 'flat_discount', 50, 299, 45),
    ('₹100 Discount Coupon', 'Flat ₹100 off orders ₹599+', 900, 'flat_discount', 100, 599, 45),
    ('5% Off Order', '5% discount on your entire cart', 700, 'percent_discount', 5, 399, 30),
    ('10% Off Order', '10% discount on orders ₹799+', 1400, 'percent_discount', 10, 799, 30),
    ('Free Shipping Coupon', 'Waives Pan-India shipping fee', 600, 'free_shipping', 49, 0, 30),
    ('Exclusive VYORA Merch', 'Limited-edition VYORA sticker & tote drop', 2500, 'merchandise', 0, 499, 60)
) as v(title, description, points_required, reward_type, discount_value, min_order_inr, expiry_days)
where not exists (select 1 from public.reward_catalogue);

-- Atomic RPC: Credit or Adjust Points with Row Lock & Idempotency
create or replace function public.credit_reward_points(
  p_user_id uuid,
  p_points_delta integer,
  p_tx_type text,
  p_description text,
  p_rule_id text default null,
  p_order_id uuid default null,
  p_idempotency_key text default null,
  p_created_by uuid default null,
  p_metadata jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_acc public.reward_accounts%rowtype;
  v_new_avail integer;
  v_new_life integer;
  v_new_tier text;
  v_tx_id uuid;
begin
  if p_idempotency_key is not null then
    if exists (select 1 from public.reward_transactions where idempotency_key = p_idempotency_key) then
      return jsonb_build_object('ok', true, 'duplicate', true);
    end if;
  end if;

  insert into public.reward_accounts (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  select * into v_acc
  from public.reward_accounts
  where user_id = p_user_id
  for update;

  if v_acc.is_suspended and p_tx_type = 'earn' then
    return jsonb_build_object('ok', false, 'error', 'Account rewards are suspended');
  end if;

  v_new_avail := greatest(0, v_acc.available_points + p_points_delta);
  v_new_life := case
    when p_points_delta > 0 and p_tx_type in ('earn', 'adjust') then v_acc.lifetime_points + p_points_delta
    when p_points_delta < 0 and p_tx_type = 'reversal' then greatest(0, v_acc.lifetime_points + p_points_delta)
    else v_acc.lifetime_points
  end;

  select id into v_new_tier
  from public.reward_tiers
  where min_lifetime_points <= v_new_life
  order by min_lifetime_points desc
  limit 1;

  update public.reward_accounts
  set available_points = v_new_avail,
      lifetime_points = v_new_life,
      tier_id = coalesce(v_new_tier, 'starter'),
      updated_at = now()
  where user_id = p_user_id;

  insert into public.reward_transactions (
    user_id, rule_id, order_id, tx_type, points_delta, balance_after,
    description, idempotency_key, metadata, created_by
  )
  values (
    p_user_id, p_rule_id, p_order_id, p_tx_type, p_points_delta, v_new_avail,
    p_description, p_idempotency_key, coalesce(p_metadata, '{}'::jsonb), p_created_by
  )
  returning id into v_tx_id;

  return jsonb_build_object(
    'ok', true,
    'tx_id', v_tx_id,
    'available_points', v_new_avail,
    'lifetime_points', v_new_life,
    'tier_id', coalesce(v_new_tier, 'starter')
  );
end;
$$;

-- Atomic RPC: Redeem Reward Catalogue Item
create or replace function public.redeem_reward_atomic(
  p_user_id uuid,
  p_reward_id uuid,
  p_coupon_code text
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_acc public.reward_accounts%rowtype;
  v_rew public.reward_catalogue%rowtype;
  v_req_sort integer;
  v_user_sort integer;
  v_new_avail integer;
  v_new_redeemed integer;
  v_redemption_id uuid;
begin
  select * into v_acc
  from public.reward_accounts
  where user_id = p_user_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Reward account not found');
  end if;

  if v_acc.is_suspended then
    return jsonb_build_object('ok', false, 'error', 'Your rewards account is currently suspended');
  end if;

  select * into v_rew
  from public.reward_catalogue
  where id = p_reward_id and is_active = true;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Reward is unavailable');
  end if;

  if v_rew.min_tier_id is not null then
    select sort_order into v_req_sort from public.reward_tiers where id = v_rew.min_tier_id;
    select sort_order into v_user_sort from public.reward_tiers where id = v_acc.tier_id;
    if coalesce(v_user_sort, 1) < coalesce(v_req_sort, 1) then
      return jsonb_build_object('ok', false, 'error', 'Tier requirement not met for this reward');
    end if;
  end if;

  if v_acc.available_points < v_rew.points_required then
    return jsonb_build_object('ok', false, 'error', 'Insufficient points balance');
  end if;

  v_new_avail := v_acc.available_points - v_rew.points_required;
  v_new_redeemed := v_acc.redeemed_points + v_rew.points_required;

  update public.reward_accounts
  set available_points = v_new_avail,
      redeemed_points = v_new_redeemed,
      updated_at = now()
  where user_id = p_user_id;

  insert into public.reward_redemptions (
    user_id, reward_id, reward_title, reward_type, discount_value,
    min_order_inr, points_spent, coupon_code, status, expires_at
  )
  values (
    p_user_id, v_rew.id, v_rew.title, v_rew.reward_type, v_rew.discount_value,
    v_rew.min_order_inr, v_rew.points_required, p_coupon_code, 'active',
    now() + make_interval(days => v_rew.expiry_days)
  )
  returning id into v_redemption_id;

  insert into public.reward_transactions (
    user_id, tx_type, points_delta, balance_after, description, metadata
  )
  values (
    p_user_id, 'redeem', -v_rew.points_required, v_new_avail,
    'Redeemed: ' || v_rew.title,
    jsonb_build_object('redemption_id', v_redemption_id, 'coupon_code', p_coupon_code)
  );

  return jsonb_build_object(
    'ok', true,
    'redemption_id', v_redemption_id,
    'coupon_code', p_coupon_code,
    'available_points', v_new_avail
  );
end;
$$;

-- RLS Policies
alter table public.reward_tiers enable row level security;
alter table public.reward_rules enable row level security;
alter table public.reward_catalogue enable row level security;
alter table public.reward_accounts enable row level security;
alter table public.reward_transactions enable row level security;
alter table public.reward_redemptions enable row level security;
alter table public.referral_codes enable row level security;
alter table public.referral_events enable row level security;
alter table public.reward_achievements enable row level security;
alter table public.reward_campaigns enable row level security;

-- Public/Authenticated read for tiers, rules, catalogue, campaigns
drop policy if exists "Read reward tiers" on public.reward_tiers;
create policy "Read reward tiers" on public.reward_tiers for select using (true);

drop policy if exists "Read reward rules" on public.reward_rules;
create policy "Read reward rules" on public.reward_rules for select using (true);

drop policy if exists "Read reward catalogue" on public.reward_catalogue;
create policy "Read reward catalogue" on public.reward_catalogue for select using (is_active = true or public.is_admin());

drop policy if exists "Read reward campaigns" on public.reward_campaigns;
create policy "Read reward campaigns" on public.reward_campaigns for select using (is_active = true or public.is_admin());

-- Strict User-Owned Read-Only Policies (No client-side balance mutation!)
drop policy if exists "Users read own reward account" on public.reward_accounts;
create policy "Users read own reward account" on public.reward_accounts
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users read own reward transactions" on public.reward_transactions;
create policy "Users read own reward transactions" on public.reward_transactions
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users read own reward redemptions" on public.reward_redemptions;
create policy "Users read own reward redemptions" on public.reward_redemptions
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users read own referral code" on public.referral_codes;
create policy "Users read own referral code" on public.referral_codes
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users read own referral events" on public.referral_events;
create policy "Users read own referral events" on public.referral_events
  for select using (auth.uid() = referrer_user_id or auth.uid() = referred_user_id or public.is_admin());

drop policy if exists "Users read own achievements" on public.reward_achievements;
create policy "Users read own achievements" on public.reward_achievements
  for select using (auth.uid() = user_id or public.is_admin());

grant select on public.reward_tiers, public.reward_rules, public.reward_catalogue, public.reward_campaigns to anon, authenticated;
grant select on public.reward_accounts, public.reward_transactions, public.reward_redemptions, public.referral_codes, public.referral_events, public.reward_achievements to authenticated;

notify pgrst, 'reload schema';
