-- Cook bios, specialties, and dish names in English and Chinese.
-- Existing rows may keep empty Chinese until the cook saves the profile again.

alter table public.cook_applications
  add column if not exists bio_zh text,
  add column if not exists specialties_zh text;

alter table public.cooks
  add column if not exists bio_zh text,
  add column if not exists specialties_zh text;

alter table public.dishes
  add column if not exists name_zh text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'cook_applications_bio_zh_check'
      and conrelid = 'public.cook_applications'::regclass
  ) then
    alter table public.cook_applications
      add constraint cook_applications_bio_zh_check
      check (bio_zh is null or char_length(btrim(bio_zh)) between 20 and 1000);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'cook_applications_specialties_zh_check'
      and conrelid = 'public.cook_applications'::regclass
  ) then
    alter table public.cook_applications
      add constraint cook_applications_specialties_zh_check
      check (specialties_zh is null or char_length(btrim(specialties_zh)) between 2 and 120);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'cooks_bio_zh_check'
      and conrelid = 'public.cooks'::regclass
  ) then
    alter table public.cooks
      add constraint cooks_bio_zh_check
      check (bio_zh is null or char_length(btrim(bio_zh)) between 20 and 1000);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'cooks_specialties_zh_check'
      and conrelid = 'public.cooks'::regclass
  ) then
    alter table public.cooks
      add constraint cooks_specialties_zh_check
      check (specialties_zh is null or char_length(btrim(specialties_zh)) between 2 and 120);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'dishes_name_zh_check'
      and conrelid = 'public.dishes'::regclass
  ) then
    alter table public.dishes
      add constraint dishes_name_zh_check
      check (name_zh is null or char_length(btrim(name_zh)) between 2 and 80);
  end if;
end $$;

grant update (
  bio,
  specialties,
  bio_zh,
  specialties_zh,
  cuisine_origin,
  zone,
  base_price_eur,
  photo_paths
) on table public.cooks to authenticated;

grant update (name, name_zh, photo_path, price_eur) on table public.dishes to authenticated;

create or replace function public.review_cook_application(
  application_id uuid,
  decision text,
  admin_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  applicant_id uuid;
  applicant_role public.user_role;
begin
  if decision not in ('approved', 'rejected') then
    raise exception 'invalid decision';
  end if;

  if admin_id is distinct from (select auth.uid()) then
    raise exception 'not allowed';
  end if;

  if not private.is_admin() then
    raise exception 'not allowed';
  end if;

  select user_id
  into applicant_id
  from public.cook_applications
  where id = application_id
    and status = 'pending'
  for update;

  if applicant_id is null then
    raise exception 'application is not pending';
  end if;

  update public.cook_applications
  set
    status = decision::public.application_status,
    reviewed_at = now(),
    reviewed_by = admin_id
  where id = application_id;

  if decision = 'approved' then
    select role
    into applicant_role
    from public.profiles
    where id = applicant_id;

    if applicant_role = 'host' then
      update public.profiles
      set role = 'cook'
      where id = applicant_id
        and role = 'host';
    elsif applicant_role is distinct from 'cook' then
      raise exception 'applicant cannot be approved';
    end if;

    insert into public.cooks (
      id,
      full_name,
      bio,
      specialties,
      bio_zh,
      specialties_zh,
      cuisine_origin,
      zone,
      base_price_eur,
      photo_paths
    )
    select
      p.id,
      left(btrim(p.full_name), 80),
      a.bio,
      a.specialties,
      a.bio_zh,
      a.specialties_zh,
      a.cuisine_origin,
      a.zone,
      a.base_price_eur,
      a.photo_paths
    from public.cook_applications a
    join public.profiles p on p.id = a.user_id
    where a.id = application_id
      and a.user_id = applicant_id;

    if not found then
      raise exception 'could not create cook profile';
    end if;
  end if;

  insert into public.admin_actions (
    admin_id,
    action,
    target_id,
    entity_type,
    entity_key,
    before_value,
    after_value,
    detail
  )
  values (
    (select auth.uid()),
    case when decision = 'approved' then 'approve_cook' else 'reject_cook' end,
    applicant_id,
    'application',
    application_id::text,
    'pending',
    decision,
    ''
  );
end;
$$;

drop function if exists public.my_bookings(text, integer, integer);

create function public.my_bookings(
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
  dish_name_zh text,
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
    dishes.name_zh,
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

revoke all on function public.my_bookings(text, integer, integer) from public, anon;
grant execute on function public.my_bookings(text, integer, integer) to authenticated;

update public.cooks
set
  bio_zh = '这是演示厨师。我做真实资料里的印度菜，方便主人在展示时预约。',
  specialties_zh = '小桌黄油鸡'
where id = '28254ceb-0d20-4715-ae80-cd54f58d3d30'
  and (bio_zh is null or btrim(bio_zh) = '');

update public.dishes
set name_zh = '黄油鸡'
where cook_id = '28254ceb-0d20-4715-ae80-cd54f58d3d30'
  and name = 'Butter chicken'
  and (name_zh is null or btrim(name_zh) = '');
