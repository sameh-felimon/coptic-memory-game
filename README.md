# Coptic Memory

A browser memory-matching game for learning Coptic vocabulary — flip cards to
pair a picture with its Coptic word. Built with React + Tailwind/daisyUI on
the frontend and Supabase (Postgres + Auth + Storage) as the backend.

## Features

- **Grid size** (6/8/12/18 pairs), **game mode** (Relaxed preview / Timed /
  Countdown), and **word difficulty** (Beginner/Intermediate/Advanced,
  assigned per card by an admin) are three independent choices per game.
- Scores are saved per signed-in user and shown on a filterable public
  leaderboard.
- Sign in with Google or Apple (Supabase Auth / OAuth).
- Admin page to add, edit, and delete words (Coptic text, transliteration,
  English/Swedish/Franco-Arabic meanings, an image, and a difficulty tag) —
  restricted to accounts with the `admin` role.
- EN / SV / Franco-Arabic language switcher for word meanings shown in-game.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com), create a free project, and
   wait for it to finish provisioning.
2. Open **Project Settings → API** and copy the **Project URL** and
   **anon public key**.
3. Copy `.env.example` to `.env` in this folder and fill in those two
   values:
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

## 2. Set up the database

In the Supabase dashboard, open **SQL Editor → New query** and run, in
order:

1. The contents of [`supabase/schema.sql`](supabase/schema.sql) — creates
   `profiles`, `cards`, `game_scores`, RLS policies, and the `card-images`
   storage bucket.
2. The contents of [`supabase/seed.sql`](supabase/seed.sql) — adds ~20 demo
   Coptic words (with placeholder icon images) so the game is playable
   immediately. Replace these later from the Admin page.

## 3. Enable Google and Apple sign-in

In **Authentication → Providers**, enable **Google** and **Apple** and fill
in the OAuth client credentials from each provider's developer console
(Google Cloud Console / Apple Developer). Set the redirect URL each provider
asks for to the one Supabase shows on that provider's settings page.

## 4. Make yourself an admin

Sign in once through the running app (any provider), then in the SQL Editor
run:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

You'll now see an **Admin** link in the navbar for managing words.

## 5. Run it

```bash
npm install
npm run dev
```

Open the printed local URL. The game plays without signing in; signing in
adds the ability to save your score to the leaderboard.

## Project structure

```
src/
  lib/supabaseClient.ts       Supabase client (reads VITE_SUPABASE_* env vars)
  types/                      Database + game domain types
  context/                    Auth session + language (EN/SV/Franco) state
  hooks/                      useCards, useLeaderboard
  utils/                      Deck building, scoring
  components/
    game/                     Board, card, setup form, stats, complete modal
    admin/                    Card add/edit form + table
    leaderboard/              Leaderboard table
    auth/                     Google/Apple sign-in buttons
    layout/                   Navbar, admin route guard
  pages/                      Home, Play, Leaderboard, Login, Admin
supabase/
  schema.sql                  Tables, RLS policies, storage bucket
  seed.sql                    Demo word data
```

## Notes

- Card images are stored in the public `card-images` Storage bucket; only
  admins can upload/replace/delete them (enforced by RLS on
  `storage.objects`).
- Everyone (including signed-out visitors) can view cards and the
  leaderboard; only signed-in users can save a score; only admins can
  add/edit/delete cards.
