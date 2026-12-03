-- ── "All" on the leaderboard: badges and medals added up across every language ─────────────────
-- Pass lang = 'all' to either function. Both now also say which language each row is in, so the app
-- can show what each learner is learning, and break a player's page down language by language.
-- The arguments are unchanged, so an older copy of the app keeps working (it ignores the new columns).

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
           count(*)                                     as total,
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

drop function if exists public.player_achievements(text, text);
create or replace function public.player_achievements(lang text, name text)
returns table (kind text, item text, won_on date, is_me boolean, language text)
language sql stable security definer set search_path = public as $$
  select a.kind, a.item, (a.won_at at time zone 'utc')::date, p.user_id = auth.uid(), a.language
  from profiles p join achievements a on a.user_id = p.user_id
  where lower(p.username) = lower(name)
    and (lang = 'all' or a.language = lang)
    and (p.show_on_leaderboard or p.user_id = auth.uid())
  order by a.won_at;
$$;

revoke all on function public.player_achievements(text, text) from public;
grant execute on function public.player_achievements(text, text) to anon, authenticated;
