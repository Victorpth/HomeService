-- Admin desk: counts, reports, suspension, and review moderation.

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete restrict,
  target_id uuid not null references public.profiles (id) on delete restrict,
  reason text not null,
  created_at timestamptz not null default now(),
  constraint reports_reason_check check (char_length(btrim(reason)) between 2 and 500),
  constraint reports_not_self_check check (reporter_id <> target_id)
);

create index reports_created_idx
  on public.reports (created_at desc);

create index reports_target_created_idx
  on public.reports (target_id, created_at desc);

alter table public.reports enable row level security;

revoke all on table public.reports from public, anon, authenticated;
grant select, insert on table public.reports to authenticated;

create policy "reporters insert own report"
  on public.reports
  for insert
  to authenticated
  with check (reporter_id = (select auth.uid()));

create policy "reporters read own reports"
  on public.reports
  for select
  to authenticated
  using (reporter_id = (select auth.uid()));

create policy "admins read reports"
  on public.reports
  for select
  to authenticated
  using ((select private.is_admin()));

create or replace function public.cook_reviews(target uuid)
returns table (
  id uuid,
  rating numeric,
  comment text,
  created_at timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  select reviews.id, reviews.rating, reviews.comment, reviews.created_at
  from public.reviews
  where reviews.cook_id = target
    and reviews.status = 'visible'
  order by reviews.created_at desc
  limit 20;
$$;

revoke all on function public.cook_reviews(uuid) from public;
grant execute on function public.cook_reviews(uuid) to anon, authenticated;

create or replace function public.admin_desk()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'not allowed';
  end if;

  return jsonb_build_object(
    'hosts', (select count(*) from public.profiles where role = 'host'),
    'cooks', (select count(*) from public.profiles where role = 'cook'),
    'pending', (select count(*) from public.cook_applications where status = 'pending'),
    'commission', (
      select coalesce(sum(commission_eur), 0)
      from public.bookings
      where status = 'finished'
    ),
    'reports', coalesce((
      select jsonb_agg(to_jsonb(row) order by row.created_at desc)
      from (
        select
          reports.id,
          reports.reason,
          reports.created_at,
          reports.target_id,
          reporter.full_name as reporter_name,
          target.full_name as target_name,
          target.role as target_role,
          target.suspended
        from public.reports
        join public.profiles as reporter on reporter.id = reports.reporter_id
        join public.profiles as target on target.id = reports.target_id
        order by reports.created_at desc
        limit 20
      ) as row
    ), '[]'::jsonb),
    'accounts', coalesce((
      select jsonb_agg(to_jsonb(row) order by row.report_count desc, row.full_name)
      from (
        select
          profiles.id,
          profiles.full_name,
          profiles.role,
          profiles.suspended,
          (
            select count(*)
            from public.reports
            where reports.target_id = profiles.id
          ) as report_count
        from public.profiles
        where profiles.role in ('host', 'cook')
        order by 5 desc, profiles.full_name
        limit 20
      ) as row
    ), '[]'::jsonb),
    'reviews', coalesce((
      select jsonb_agg(to_jsonb(row) order by row.created_at desc)
      from (
        select
          reviews.id,
          reviews.rating,
          reviews.comment,
          reviews.status,
          reviews.created_at,
          cooks.full_name as cook_name,
          host.full_name as host_name
        from public.reviews
        join public.cooks on cooks.id = reviews.cook_id
        join public.profiles as host on host.id = reviews.host_id
        order by reviews.created_at desc
        limit 20
      ) as row
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.admin_desk() from public, anon;
grant execute on function public.admin_desk() to authenticated;

create or replace function public.set_account_suspended(
  target_id uuid,
  should_suspend boolean,
  reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_role public.user_role;
  clean_reason text := btrim(coalesce(reason, ''));
begin
  if not private.is_admin() then
    raise exception 'not allowed';
  end if;

  if target_id = (select auth.uid()) then
    raise exception 'not allowed';
  end if;

  select role
  into target_role
  from public.profiles
  where id = target_id
  for update;

  if target_role is null or target_role = 'admin' then
    raise exception 'choose a host or a cook';
  end if;

  if should_suspend and char_length(clean_reason) not between 2 and 240 then
    raise exception 'say why you are suspending this account';
  end if;

  update public.profiles
  set suspended = should_suspend
  where id = target_id;

  insert into public.admin_actions (admin_id, action, target_id, detail)
  values (
    (select auth.uid()),
    case when should_suspend then 'suspend account' else 'restore account' end,
    target_id,
    clean_reason
  );
end;
$$;

revoke all on function public.set_account_suspended(uuid, boolean, text) from public, anon;
grant execute on function public.set_account_suspended(uuid, boolean, text) to authenticated;

create or replace function public.set_review_hidden(
  review_id uuid,
  should_hide boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status public.review_status;
  next_status public.review_status;
begin
  if not private.is_admin() then
    raise exception 'not allowed';
  end if;

  select status
  into current_status
  from public.reviews
  where id = review_id
  for update;

  if current_status is null or current_status = 'deleted' then
    raise exception 'this review is no longer available';
  end if;

  next_status := case when should_hide then 'hidden'::public.review_status else 'visible'::public.review_status end;

  update public.reviews
  set status = next_status
  where id = review_id;

  insert into public.admin_actions (admin_id, action, target_id, detail)
  values (
    (select auth.uid()),
    case when should_hide then 'hide review' else 'show review' end,
    review_id,
    ''
  );
end;
$$;

revoke all on function public.set_review_hidden(uuid, boolean) from public, anon;
grant execute on function public.set_review_hidden(uuid, boolean) to authenticated;
