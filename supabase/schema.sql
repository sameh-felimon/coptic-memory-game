-- Coptic Memory Game — schema, RLS policies, and storage setup.
-- Run this once in the Supabase SQL editor (Project -> SQL Editor -> New query),
-- against a fresh project.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user, holding the role used for admin gating.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up (via OAuth).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper used by RLS policies below: is the current user an admin?
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- ---------------------------------------------------------------------------
-- cards: the word/picture pairs used to build a game's deck.
-- ---------------------------------------------------------------------------
create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  coptic_text text not null,
  transliteration text not null,
  meaning_en text not null,
  meaning_sv text,
  meaning_franco text,
  image_url text not null,
  category text,
  word_difficulty text not null default 'beginner' check (word_difficulty in ('beginner', 'intermediate', 'advanced')),
  created_at timestamptz not null default now()
);

alter table public.cards enable row level security;

create policy "Cards are viewable by everyone"
  on public.cards for select
  using (true);

create policy "Admins can insert cards"
  on public.cards for insert
  with check (public.is_admin());

create policy "Admins can update cards"
  on public.cards for update
  using (public.is_admin());

create policy "Admins can delete cards"
  on public.cards for delete
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- game_scores: one row per completed & saved game.
-- ---------------------------------------------------------------------------
create table if not exists public.game_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  grid_size text not null check (grid_size in ('small', 'medium', 'large', 'huge')),
  game_mode text not null check (game_mode in ('relaxed', 'timed', 'countdown')),
  word_difficulty text not null check (word_difficulty in ('beginner', 'intermediate', 'advanced')),
  pairs integer not null check (pairs > 0),
  moves integer not null check (moves >= 0),
  time_seconds integer not null check (time_seconds >= 0),
  score integer not null check (score >= 0),
  created_at timestamptz not null default now()
);

alter table public.game_scores enable row level security;

create policy "Scores are viewable by everyone"
  on public.game_scores for select
  using (true);

create policy "Users can insert their own scores"
  on public.game_scores for insert
  with check (auth.uid() = user_id);

create index if not exists game_scores_leaderboard_idx
  on public.game_scores (grid_size, game_mode, word_difficulty, score desc);

-- ---------------------------------------------------------------------------
-- Storage: public bucket for card images, admin-only writes.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('card-images', 'card-images', true)
on conflict (id) do nothing;

create policy "Card images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'card-images');

create policy "Admins can upload card images"
  on storage.objects for insert
  with check (bucket_id = 'card-images' and public.is_admin());

create policy "Admins can update card images"
  on storage.objects for update
  using (bucket_id = 'card-images' and public.is_admin());

create policy "Admins can delete card images"
  on storage.objects for delete
  using (bucket_id = 'card-images' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Promote your own account to admin after signing in once, e.g.:
--   update public.profiles set role = 'admin' where email = 'you@example.com';
-- ---------------------------------------------------------------------------
