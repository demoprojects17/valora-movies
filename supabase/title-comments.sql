-- Run once in this project's Supabase SQL Editor to enable shared threaded community comments & likes on every movie, anime, and series page.
create table if not exists public.title_comments (
  id uuid primary key default gen_random_uuid(),
  title_key text not null,
  parent_id uuid references public.title_comments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  author_avatar text,
  author_premium boolean not null default false,
  rating numeric(3, 1),
  likes_count integer not null default 0,
  body text not null check (char_length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);

alter table public.title_comments
  add column if not exists parent_id uuid references public.title_comments(id) on delete cascade,
  add column if not exists likes_count integer not null default 0;

create index if not exists idx_title_comments_key_created
  on public.title_comments (title_key, created_at desc);

create index if not exists idx_title_comments_parent
  on public.title_comments (parent_id);

create table if not exists public.title_comment_likes (
  comment_id uuid not null references public.title_comments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

create or replace function public.sync_title_comment_likes_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    update public.title_comments
      set likes_count = likes_count + 1
      where id = new.comment_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.title_comments
      set likes_count = greatest(0, likes_count - 1)
      where id = old.comment_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_sync_title_comment_likes_count on public.title_comment_likes;
create trigger trg_sync_title_comment_likes_count
  after insert or delete on public.title_comment_likes
  for each row execute function public.sync_title_comment_likes_count();

revoke all on function public.sync_title_comment_likes_count() from public, anon, authenticated;

alter table public.title_comments enable row level security;
alter table public.title_comment_likes enable row level security;

drop policy if exists "RateIO comments public read" on public.title_comments;
drop policy if exists "RateIO comments authenticated insert" on public.title_comments;
drop policy if exists "RateIO comments owner or admin delete" on public.title_comments;

create policy "RateIO comments public read"
  on public.title_comments
  for select
  using (true);

create policy "RateIO comments authenticated insert"
  on public.title_comments
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id and likes_count = 0);

create policy "RateIO comments owner or admin delete"
  on public.title_comments
  for delete
  to authenticated
  using (
    (select auth.uid()) = user_id
    or lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'demurigegia0@gmail.com'
  );

drop policy if exists "RateIO comment likes public read" on public.title_comment_likes;
drop policy if exists "RateIO comment likes authenticated insert" on public.title_comment_likes;
drop policy if exists "RateIO comment likes owner delete" on public.title_comment_likes;

create policy "RateIO comment likes public read"
  on public.title_comment_likes
  for select
  using (true);

create policy "RateIO comment likes authenticated insert"
  on public.title_comment_likes
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "RateIO comment likes owner delete"
  on public.title_comment_likes
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
