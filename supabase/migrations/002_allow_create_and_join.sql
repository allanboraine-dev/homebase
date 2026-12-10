-- Allow creating and joining households via invite_code
-- Run this in Supabase SQL Editor after 001_homebase_schema.sql

create policy "Anyone can create a household"
  on public.households for insert
  with check (true);

create policy "Anyone can look up household by invite_code"
  on public.households for select
  using (true);

create policy "Anyone can join a household as a member"
  on public.household_members for insert
  with check (true);
