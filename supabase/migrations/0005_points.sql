-- ── Leaderboard points: a skill badge is 1 point, a silver medal 2, a gold medal 3 ─────────────────
-- (Mastery, when it comes, 4.) `total` is now these points, and the leaderboard is ranked by them, then by
-- gold medals, then by who got there first. The arguments and columns are unchanged, so the app needs no update
-- to use it. Run this in the Supabase SQL editor (or with `npx supabase db push`).

drop function if exists public.leaderboard(text, timestamptz, int);
create or replace function public.leaderboard(lang text, since timestamptz default null, max_rows int default 50)
returns table (rank bigint, username text, listening bigint, speaking bigint, reading bigint, silver bigint, gold bigint, total bigint, is_me boolean, avatar text, languages text[])
language sql stable security definer set search_path = public as $$
  with counts as (
    select a.user_id,
           count(*) filter (where a.kind = 'listening') as listening,
           count(*) filter (where a.kind = 'speaking')  as speaking,
           count(*) filter (where a.kind = 'reading')   as reading,
           count(*) filter (where a.kind = 'silver')    as silver,
           count(*) filter (where a.kind = 'gold')      as gold,
           count(*) filter (where a.kind in ('listening', 'speaking', 'reading'))
             + 2 * count(*) filter (where a.kind = 'silver')
             + 3 * count(*) filter (where a.kind = 'gold') as total,
           max(a.won_at)                                as last_won,
           array_agg(distinct a.language order by a.language) as languages
    from achievements a
    where (lang = 'all' or a.language = lang) and (since is null or a.won_at >= since)
    group by a.user_id
  ),
  ranked as (
    select rank() over (order by c.total desc, c.gold desc, c.last_won asc) as rank,
           p.username, c.listening, c.speaking, c.reading, c.silver, c.gold, c.total,
           c.user_id = auth.uid() as is_me,
           p.avatar, c.languages
    from counts c join profiles p on p.user_id = c.user_id
    where p.show_on_leaderboard
  )
  -- the top of the list, and your own row wherever you are
  select * from ranked where rank <= least(max_rows, 100) or is_me order by rank;
$$;

revoke all on function public.leaderboard(text, timestamptz, int) from public;
grant execute on function public.leaderboard(text, timestamptz, int) to anon, authenticated;
