-- ── One player's badges and medals, for the breakdown you see by tapping their name ─────────────
-- Only for people shown on the leaderboard (or yourself). Times are to the day, nothing finer.
create or replace function public.player_achievements(lang text, name text)
returns table (kind text, item text, won_on date, is_me boolean)
language sql stable security definer set search_path = public as $$
  select a.kind, a.item, (a.won_at at time zone 'utc')::date, p.user_id = auth.uid()
  from profiles p join achievements a on a.user_id = p.user_id
  where lower(p.username) = lower(name)
    and a.language = lang
    and (p.show_on_leaderboard or p.user_id = auth.uid())
  order by a.won_at;
$$;

revoke all on function public.player_achievements(text, text) from public;
grant execute on function public.player_achievements(text, text) to anon, authenticated;
