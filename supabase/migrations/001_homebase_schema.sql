-- HomeBase Multi-Tenant Schema & Row-Level Security
-- Boraine Tech (Pty) Ltd — Kimberley, South Africa

create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type member_role as enum ('parent', 'kid', 'caregiver');
exception when duplicate_object then null; end $$;

do $$ begin
  create type age_bracket_type as enum ('kid', 'teen', 'adult');
exception when duplicate_object then null; end $$;

do $$ begin
  create type sos_status as enum ('active', 'resolved');
exception when duplicate_object then null; end $$;

do $$ begin
  create type dinner_vote_type as enum ('yes', 'no');
exception when duplicate_object then null; end $$;

do $$ begin
  create type game_type_enum as enum ('30_seconds', 'family_trivia', 'buzzer_blitz', 'forehead_charades');
exception when duplicate_object then null; end $$;

do $$ begin
  create type game_mode_enum as enum ('couch_sync', 'pass_and_play');
exception when duplicate_object then null; end $$;

do $$ begin
  create type game_status_enum as enum ('lobby', 'playing', 'finished');
exception when duplicate_object then null; end $$;

-- 1. households
create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code varchar(6) not null unique,
  table_lock_streak int not null default 0,
  created_at timestamptz not null default now()
);

-- 2. household_members
create table if not exists public.household_members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  display_name text not null,
  role member_role not null default 'kid',
  age_bracket age_bracket_type not null default 'adult',
  current_status text not null default 'Home Safe',
  battery_level int not null default 100,
  last_location_label text,
  last_lat float8,
  last_lng float8,
  medical_notes text,
  updated_at timestamptz not null default now()
);

-- 3. sos_alerts
create table if not exists public.sos_alerts (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  triggered_by uuid not null references public.household_members(id) on delete cascade,
  lat float8,
  lng float8,
  battery_level int not null default 100,
  status sos_status not null default 'active',
  created_at timestamptz not null default now()
);

-- 4. dinner_options
create table if not exists public.dinner_options (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  prep_time_mins int not null default 30,
  tags text[] not null default '{}',
  ingredients jsonb not null default '[]'::jsonb,
  vote_date date not null default current_date
);

-- 5. dinner_votes
create table if not exists public.dinner_votes (
  id uuid primary key default gen_random_uuid(),
  dinner_option_id uuid not null references public.dinner_options(id) on delete cascade,
  member_id uuid not null references public.household_members(id) on delete cascade,
  vote dinner_vote_type not null,
  unique (dinner_option_id, member_id)
);

-- 6. grocery_items
create table if not exists public.grocery_items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  item_name text not null,
  is_checked boolean not null default false
);

-- 7. daily_pulses
create table if not exists public.daily_pulses (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  member_id uuid not null references public.household_members(id) on delete cascade,
  question text not null,
  answer text not null,
  pulse_date date not null default current_date
);

-- 8. game_rooms
create table if not exists public.game_rooms (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  room_pin varchar(4) not null,
  game_type game_type_enum not null,
  mode game_mode_enum not null default 'pass_and_play',
  status game_status_enum not null default 'lobby',
  scores jsonb not null default '{}'::jsonb
);

-- Helper function for RLS household_id isolation
create or replace function public.is_household_member(target_household_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.household_members hm
    where hm.household_id = target_household_id
      and hm.user_id = auth.uid()
  );
$$;

-- Enable RLS on all tables
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.sos_alerts enable row level security;
alter table public.dinner_options enable row level security;
alter table public.dinner_votes enable row level security;
alter table public.grocery_items enable row level security;
alter table public.daily_pulses enable row level security;
alter table public.game_rooms enable row level security;

-- RLS Policies
create policy "Members can view own household"
  on public.households for select
  using (public.is_household_member(id));

create policy "Members can update own household"
  on public.households for update
  using (public.is_household_member(id));

create policy "Members can view household members"
  on public.household_members for select
  using (public.is_household_member(household_id));

create policy "Members can update household members"
  on public.household_members for update
  using (public.is_household_member(household_id));

create policy "Members can view sos_alerts"
  on public.sos_alerts for select
  using (public.is_household_member(household_id));

create policy "Members can insert sos_alerts"
  on public.sos_alerts for insert
  with check (public.is_household_member(household_id));

create policy "Members can update sos_alerts"
  on public.sos_alerts for update
  using (public.is_household_member(household_id));

create policy "Members can manage dinner_options"
  on public.dinner_options for all
  using (public.is_household_member(household_id));

create policy "Members can manage dinner_votes"
  on public.dinner_votes for all
  using (
    exists (
      select 1 from public.dinner_options d
      where d.id = dinner_option_id
        and public.is_household_member(d.household_id)
    )
  );

create policy "Members can manage grocery_items"
  on public.grocery_items for all
  using (public.is_household_member(household_id));

create policy "Members can manage daily_pulses"
  on public.daily_pulses for all
  using (public.is_household_member(household_id));

create policy "Members can manage game_rooms"
  on public.game_rooms for all
  using (public.is_household_member(household_id));

-- Realtime publication
alter publication supabase_realtime add table public.household_members;
alter publication supabase_realtime add table public.sos_alerts;
alter publication supabase_realtime add table public.dinner_votes;
alter publication supabase_realtime add table public.grocery_items;
alter publication supabase_realtime add table public.daily_pulses;
alter publication supabase_realtime add table public.game_rooms;
