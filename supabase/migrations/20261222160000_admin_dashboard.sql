-- Date-range figures for the admin dashboard.

create index if not exists bookings_starts_at_idx
  on public.bookings (starts_at);

create or replace function public.admin_dashboard(
  range_start date,
  range_end date
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  start_at timestamptz;
  end_at timestamptz;
begin
  if not private.is_admin() then
    raise exception 'not allowed';
  end if;

  if range_start is null or range_end is null or range_start > range_end then
    raise exception 'invalid range';
  end if;

  if range_end - range_start > 366 then
    raise exception 'invalid range';
  end if;

  start_at := range_start::timestamp at time zone 'Europe/Paris';
  end_at := (range_end + 1)::timestamp at time zone 'Europe/Paris';

  return jsonb_build_object(
    'meals', (
      select count(*)
      from public.bookings
      where starts_at >= start_at
        and starts_at < end_at
        and status in ('paid', 'fulfilled', 'finished')
    ),
    'volume', (
      select coalesce(sum(total_eur), 0)
      from public.bookings
      where starts_at >= start_at
        and starts_at < end_at
        and status in ('paid', 'fulfilled', 'finished')
    ),
    'commission', (
      select coalesce(sum(commission_eur), 0)
      from public.bookings
      where starts_at >= start_at
        and starts_at < end_at
        and status in ('paid', 'fulfilled', 'finished')
    ),
    'statuses', coalesce((
      select jsonb_agg(jsonb_build_object('status', status, 'count', total) order by status)
      from (
        select status::text as status, count(*)::int as total
        from public.bookings
        where starts_at >= start_at
          and starts_at < end_at
        group by status
      ) as grouped
    ), '[]'::jsonb),
    'days', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'day', day_key,
          'meals', meals,
          'volume', volume
        )
        order by day_key
      )
      from (
        select
          to_char(starts_at at time zone 'Europe/Paris', 'YYYY-MM-DD') as day_key,
          count(*) filter (where status in ('paid', 'fulfilled', 'finished'))::int as meals,
          coalesce(sum(total_eur) filter (where status in ('paid', 'fulfilled', 'finished')), 0)::int as volume
        from public.bookings
        where starts_at >= start_at
          and starts_at < end_at
        group by 1
      ) as daily
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.admin_dashboard(date, date) from public, anon;
grant execute on function public.admin_dashboard(date, date) to authenticated;
