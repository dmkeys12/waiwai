-- ── Profile pictures: an animal from a fixed set (no uploads), shown next to the username ─────────
alter table public.profiles add column if not exists avatar text
  check (avatar in ('shiba', 'bunny', 'panda', 'red-panda', 'otter', 'penguin', 'hedgehog', 'owl'));

-- the leaderboard returns each learner's animal too (its columns change, so it's made again)
drop function if exists public.leaderboard(text, timestamptz, int);
create or replace function public.leaderboard(lang text, since timestamptz default null, max_rows int default 50)
returns table (rank bigint, username text, listening bigint, speaking bigint, reading bigint, silver bigint, gold bigint, total bigint, is_me boolean, avatar text)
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
           c.user_id = auth.uid() as is_me,
           p.avatar
    from counts c join profiles p on p.user_id = c.user_id
    where p.show_on_leaderboard
  )
  -- the top of the list, and your own row wherever you are
  select * from ranked where rank <= least(max_rows, 100) or is_me order by rank;
$$;
revoke all on function public.leaderboard(text, timestamptz, int) from public;
grant execute on function public.leaderboard(text, timestamptz, int) to anon, authenticated;
