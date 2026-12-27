-- Run once in this project's Supabase SQL Editor to enforce strict per-user privacy on `public.lists`.
-- Guarantees that each authenticated user can ONLY read, insert, update, or delete their own watchlist rows.
alter table public.lists enable row level security;

drop policy if exists "RateIO lists owner select" on public.lists;
drop policy if exists "RateIO lists owner insert" on public.lists;
drop policy if exists "RateIO lists owner update" on public.lists;
drop policy if exists "RateIO lists owner delete" on public.lists;

create policy "RateIO lists owner select"
  on public.lists
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "RateIO lists owner insert"
  on public.lists
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "RateIO lists owner update"
  on public.lists
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "RateIO lists owner delete"
  on public.lists
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
