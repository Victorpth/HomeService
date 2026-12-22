-- Public homepage figure: how many meals are finished.
-- Returns only the count. Host names, addresses, and booking rows stay private.

create or replace function public.finished_meal_count()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.bookings
  where bookings.status = 'finished';
$$;

revoke all on function public.finished_meal_count() from public;
grant execute on function public.finished_meal_count() to anon, authenticated;
