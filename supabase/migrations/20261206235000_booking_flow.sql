alter table public.bookings
  add column finished_at timestamptz;

create index bookings_cook_finished_idx
  on public.bookings (cook_id, finished_at desc)
  where status = 'finished';

create or replace function private.enforce_booking_transition()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := (select auth.uid());
begin
  if new.host_id is distinct from old.host_id
    or new.cook_id is distinct from old.cook_id
    or new.dish_id is distinct from old.dish_id
    or new.starts_at is distinct from old.starts_at
    or new.guests is distinct from old.guests
    or new.service is distinct from old.service
    or new.address is distinct from old.address
    or new.note is distinct from old.note
    or new.client_request_id is distinct from old.client_request_id
    or new.food_eur is distinct from old.food_eur
    or new.grocery_eur is distinct from old.grocery_eur
    or new.commission_eur is distinct from old.commission_eur
    or new.total_eur is distinct from old.total_eur
    or new.net_eur is distinct from old.net_eur
    or new.finished_at is distinct from old.finished_at
  then
    raise exception 'only the status of a booking can change';
  end if;

  if new.status = old.status then
    return new;
  end if;

  if old.status = 'requested' and new.status in ('accepted', 'declined') then
    if actor is distinct from old.cook_id then
      raise exception 'only the cook can respond';
    end if;
  elsif old.status in ('requested', 'accepted', 'paid') and new.status = 'cancelled' then
    if actor is distinct from old.host_id then
      raise exception 'only the host can cancel';
    end if;
    if old.status = 'paid' and old.starts_at <= now() + interval '24 hours' then
      raise exception 'paid bookings can be cancelled until 24 hours before the meal';
    end if;
  elsif old.status = 'accepted' and new.status = 'paid' then
    if actor is not null and actor is distinct from old.host_id then
      raise exception 'only the host can confirm payment';
    end if;
  elsif old.status = 'paid' and new.status = 'fulfilled' then
    if actor is distinct from old.cook_id then
      raise exception 'only the cook can mark the meal done';
    end if;
  elsif old.status = 'fulfilled' and new.status = 'finished' then
    if actor is distinct from old.cook_id then
      raise exception 'only the cook can close the booking';
    end if;
    new.finished_at := now();
  else
    raise exception 'this status change is not allowed';
  end if;

  return new;
end;
$$;

create or replace function public.cook_order_summary()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_week_start timestamptz := date_trunc('week', timezone('Europe/Paris', now())) at time zone 'Europe/Paris';
  v_month_start timestamptz := date_trunc('month', timezone('Europe/Paris', now())) at time zone 'Europe/Paris';
  v_counts jsonb;
  v_weeks jsonb;
begin
  select jsonb_build_object(
    'all_count', count(*)::int,
    'all_net', coalesce(sum(net_eur), 0)::int,
    'month_count', count(*) filter (where finished_at >= v_month_start)::int,
    'month_net', coalesce(sum(net_eur) filter (where finished_at >= v_month_start), 0)::int,
    'week_count', count(*) filter (where finished_at >= v_week_start)::int,
    'week_net', coalesce(sum(net_eur) filter (where finished_at >= v_week_start), 0)::int
  )
  into v_counts
  from public.bookings
  where cook_id = (select auth.uid())
    and status = 'finished'
    and finished_at is not null;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'start', to_char(timezone('Europe/Paris', series.start), 'YYYY-MM-DD'),
      'net', coalesce((
        select sum(bookings.net_eur)::int
        from public.bookings
        where bookings.cook_id = (select auth.uid())
          and bookings.status = 'finished'
          and bookings.finished_at >= series.start
          and bookings.finished_at < series.start + interval '1 week'
      ), 0)
    )
    order by series.start
  ), '[]'::jsonb)
  into v_weeks
  from generate_series(v_week_start - interval '7 weeks', v_week_start, interval '1 week') as series(start);

  return v_counts || jsonb_build_object('weeks', v_weeks);
end;
$$;

create or replace function public.my_bookings(
  side text,
  page_limit integer,
  page_offset integer
)
returns table (
  id uuid,
  status text,
  starts_at timestamptz,
  guests integer,
  service text,
  address text,
  note text,
  total_eur integer,
  net_eur integer,
  dish_name text,
  other_name text,
  has_review boolean,
  total_count integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    bookings.id,
    bookings.status::text,
    bookings.starts_at,
    bookings.guests,
    bookings.service::text,
    bookings.address,
    bookings.note,
    bookings.total_eur,
    bookings.net_eur,
    dishes.name,
    case
      when side = 'host' then cook_profile.full_name
      else host_profile.full_name
    end,
    exists (
      select 1
      from public.reviews
      where reviews.booking_id = bookings.id
    ),
    count(*) over ()::int
  from public.bookings
  join public.dishes on dishes.id = bookings.dish_id
  join public.profiles as host_profile on host_profile.id = bookings.host_id
  join public.profiles as cook_profile on cook_profile.id = bookings.cook_id
  where (select auth.uid()) is not null
    and side in ('host', 'cook')
    and (
      (side = 'host' and bookings.host_id = (select auth.uid()))
      or (side = 'cook' and bookings.cook_id = (select auth.uid()))
    )
  order by bookings.created_at desc, bookings.id desc
  limit least(greatest(coalesce(page_limit, 20), 1), 20)
  offset least(greatest(coalesce(page_offset, 0), 0), 10000);
$$;

revoke all on function public.cook_order_summary() from public, anon;
grant execute on function public.cook_order_summary() to authenticated;

revoke all on function public.my_bookings(text, integer, integer) from public, anon;
grant execute on function public.my_bookings(text, integer, integer) to authenticated;
