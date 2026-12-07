-- Homepage cooks can be suspended from a report, then they leave the public list.

create table public.catalog_cooks (
  sample_key text primary key,
  full_name text not null,
  suspended boolean not null default false,
  profile_id uuid unique references public.profiles (id),
  constraint catalog_cooks_key_check check (sample_key ~ '^[a-z0-9-]{2,40}$'),
  constraint catalog_cooks_name_check check (char_length(btrim(full_name)) between 1 and 80)
);

alter table public.catalog_cooks enable row level security;

revoke all on table public.catalog_cooks from public, anon, authenticated;
grant select on table public.catalog_cooks to anon, authenticated;

create policy "anyone reads the cook catalog"
  on public.catalog_cooks
  for select
  to anon, authenticated
  using (true);

insert into public.catalog_cooks (sample_key, full_name)
values
  ('demo-anika', 'Anika · Demo'),
  ('camille', 'Camille Laurent'),
  ('marco', 'Marco Bellini'),
  ('aiko', 'Aiko Tanaka'),
  ('sofia', 'Sofia Reyes'),
  ('rami', 'Rami Haddad'),
  ('linh', 'Linh Pham'),
  ('priya', 'Priya Shah'),
  ('niran', 'Niran Somsak'),
  ('helene', 'Hélène Moreau'),
  ('giulia', 'Giulia Romano'),
  ('yuna', 'Yuna Park'),
  ('elena', 'Elena Papadakis'),
  ('diego', 'Diego Navarro'),
  ('amira', 'Amira Benali'),
  ('mei', 'Mei Chen'),
  ('emre', 'Emre Yilmaz'),
  ('ines', 'Inés Quispe'),
  ('sara', 'Sara Bekele');

update public.catalog_cooks
set profile_id = (
  select cooks.id
  from public.cooks
  where cooks.full_name = 'Anika · Demo'
  limit 1
)
where sample_key = 'demo-anika';

alter table public.reports
  alter column target_id drop not null;

alter table public.reports
  add column catalog_key text references public.catalog_cooks (sample_key);

create index reports_catalog_key_idx
  on public.reports (catalog_key);

alter table public.reports
  add constraint reports_one_target_check check (
    (target_id is not null and catalog_key is null)
    or (target_id is null and catalog_key is not null)
  );

delete from public.reports
where catalog_key is null;

insert into public.reports (reporter_id, catalog_key, reason)
select reporter.id, seed.sample_key, seed.reason
from (
  values
    ('camille', 'She arrived an hour late and left the kitchen dirty.'),
    ('marco', 'He sent rude messages after the host asked about the menu.'),
    ('aiko', 'She cancelled at the door after the shopping was already done.'),
    ('helene', 'She missed the agreed time and did not answer the host.'),
    ('sofia', 'The kitchen was left dirty and the host had to clean it.')
) as seed (sample_key, reason)
join public.profiles as reporter
  on reporter.email = 'host.demo.homeservice@mailinator.com'
 and reporter.role = 'host';

create or replace function public.suspended_catalog_keys()
returns text[]
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(array_agg(catalog.sample_key), '{}')
  from public.catalog_cooks as catalog
  left join public.profiles as linked on linked.id = catalog.profile_id
  where catalog.suspended
     or coalesce(linked.suspended, false);
$$;

revoke all on function public.suspended_catalog_keys() from public;
grant execute on function public.suspended_catalog_keys() to anon, authenticated;

create or replace function public.set_catalog_suspended(
  sample_key text,
  should_suspend boolean,
  reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  clean_reason text := btrim(coalesce(reason, ''));
  linked uuid;
begin
  if not private.is_admin() then
    raise exception 'not allowed';
  end if;

  if should_suspend and char_length(clean_reason) not between 2 and 240 then
    raise exception 'say why you are suspending this account';
  end if;

  update public.catalog_cooks
  set suspended = should_suspend
  where catalog_cooks.sample_key = set_catalog_suspended.sample_key
  returning profile_id into linked;

  if not found then
    raise exception 'choose a cook from the homepage';
  end if;

  if linked is not null then
    update public.profiles
    set suspended = should_suspend
    where id = linked
      and role = 'cook';
  end if;

  insert into public.admin_actions (admin_id, action, target_id, detail)
  values (
    (select auth.uid()),
    case when should_suspend then 'suspend account' else 'restore account' end,
    linked,
    clean_reason
  );
end;
$$;

revoke all on function public.set_catalog_suspended(text, boolean, text) from public, anon;
grant execute on function public.set_catalog_suspended(text, boolean, text) to authenticated;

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
          reports.catalog_key,
          reporter.full_name as reporter_name,
          coalesce(catalog.full_name, target.full_name) as target_name,
          coalesce(target.role, 'cook'::public.user_role) as target_role,
          coalesce(catalog.suspended, target.suspended) as suspended
        from public.reports
        join public.profiles as reporter on reporter.id = reports.reporter_id
        left join public.profiles as target on target.id = reports.target_id
        left join public.catalog_cooks as catalog on catalog.sample_key = reports.catalog_key
        where catalog.sample_key is not null or target.id is not null
        order by reports.created_at desc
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
