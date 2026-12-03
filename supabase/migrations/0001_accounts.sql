-- WaiWai accounts, saved progress and the leaderboard (see docs/accounts-plan.md).
-- Run once on the Supabase project. Safe to run again: everything is "if not exists" / "or replace".

-- ── Profiles: the public username, and whether to show on the leaderboard ─────────────────────────
create table if not exists public.profiles (
  user_id             uuid primary key references auth.users (id) on delete cascade,
  username            text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  show_on_leaderboard boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
-- unique whatever the capitals: "Dale" and "dale" can't both exist
create unique index if not exists profiles_username_lower on public.profiles (lower(username));

alter table public.profiles enable row level security;
drop policy if exists "own profile: read" on public.profiles;
create policy "own profile: read" on public.profiles for select using (auth.uid() = user_id);
drop policy if exists "own profile: create" on public.profiles;
create policy "own profile: create" on public.profiles for insert with check (auth.uid() = user_id);
drop policy if exists "own profile: change" on public.profiles;
create policy "own profile: change" on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ── Saved progress: one document per learner, language and kind (as on the device) ──────────────
create table if not exists public.progress_docs (
  user_id    uuid not null references auth.users (id) on delete cascade,
  language   text not null check (language ~ '^[a-z]{2,3}$'),
  kind       text not null check (kind in ('settings', 'progress', 'world', 'chat')),
  doc        jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, language, kind)
);

alter table public.progress_docs enable row level security;
drop policy if exists "own progress: read" on public.progress_docs;
create policy "own progress: read" on public.progress_docs for select using (auth.uid() = user_id);
drop policy if exists "own progress: create" on public.progress_docs;
create policy "own progress: create" on public.progress_docs for insert with check (auth.uid() = user_id);
drop policy if exists "own progress: change" on public.progress_docs;
create policy "own progress: change" on public.progress_docs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "own progress: remove" on public.progress_docs;
create policy "own progress: remove" on public.progress_docs for delete using (auth.uid() = user_id);

-- ── Achievements: each skill badge and medal won, and when (for "this week") ─────────────────────
-- kind: 'listening' | 'speaking' | 'reading' (skill badges, item = section id)
--       'silver' | 'gold' (conversation medals, item = mission or chat id)
create table if not exists public.achievements (
  user_id  uuid not null references auth.users (id) on delete cascade,
  language text not null check (language ~ '^[a-z]{2,3}$'),
  kind     text not null check (kind in ('listening', 'speaking', 'reading', 'silver', 'gold')),
  item     text not null check (char_length(item) between 1 and 80),
  won_at   timestamptz not null default now(),
  primary key (user_id, language, kind, item)
);
create index if not exists achievements_by_language on public.achievements (language, won_at);

alter table public.achievements enable row level security;
drop policy if exists "own achievements: read" on public.achievements;
create policy "own achievements: read" on public.achievements for select using (auth.uid() = user_id);
drop policy if exists "own achievements: add" on public.achievements;
-- a win can't be dated in the future
create policy "own achievements: add" on public.achievements for insert with check (auth.uid() = user_id and won_at <= now() + interval '5 minutes');

-- ── The leaderboard: usernames and counts only, never anyone's progress or email ─────────────────
-- since: null for all time, or the start of this week (the app works out Monday in the learner's time zone)
create or replace function public.leaderboard(lang text, since timestamptz default null, max_rows int default 50)
returns table (rank bigint, username text, listening bigint, speaking bigint, reading bigint, silver bigint, gold bigint, total bigint, is_me boolean)
language sql stable security definer set search_path = public as $$
  with counts as (
    select a.user_id,
           count(*) filter (where a.kind = 'listening') as listening,
           count(*) filter (where a.kind = 'speaking')  as speaking,
           count(*) filter (where a.kind = 'reading')   as reading,
           count(*) filter (where a.kind = 'silver')    as silver,
           count(*) filter (where a.kind = 'gold')      as gold,
           count(*)                                     as total,
           max(a.won_at)                                as last_won
    from achievements a
    where a.language = lang and (since is null or a.won_at >= since)
    group by a.user_id
  ),
  ranked as (
    select rank() over (order by c.total desc, c.gold desc, c.last_won asc) as rank,
           p.username, c.listening, c.speaking, c.reading, c.silver, c.gold, c.total,
           c.user_id = auth.uid() as is_me
    from counts c join profiles p on p.user_id = c.user_id
    where p.show_on_leaderboard
  )
  -- the top of the list, and your own row wherever you are
  select * from ranked where rank <= least(max_rows, 100) or is_me order by rank;
$$;

-- ── Is a username free? (profiles can't be read directly, so ask) ────────────────────────────────
create or replace function public.username_available(name text)
returns boolean language sql stable security definer set search_path = public as $$
  select not exists (select 1 from profiles where lower(username) = lower(name) and user_id is distinct from auth.uid());
$$;

-- ── Delete my account: removes the sign-in and, through the cascades, everything else ───────────
create or replace function public.delete_my_account()
returns void language sql security definer set search_path = public, auth as $$
  delete from auth.users where id = auth.uid();
$$;

-- Who may call what: the functions are for signed-in learners, except the leaderboard (anyone may look)
revoke all on function public.leaderboard(text, timestamptz, int) from public;
revoke all on function public.username_available(text) from public;
revoke all on function public.delete_my_account() from public;
grant execute on function public.leaderboard(text, timestamptz, int) to anon, authenticated;
grant execute on function public.username_available(text) to authenticated;
grant execute on function public.delete_my_account() to authenticated;
