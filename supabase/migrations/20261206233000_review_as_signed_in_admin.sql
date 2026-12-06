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

  if not exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  ) then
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
end;
$$;

revoke all on function public.review_cook_application(uuid, text, uuid) from public;
revoke all on function public.review_cook_application(uuid, text, uuid) from anon;
revoke all on function public.review_cook_application(uuid, text, uuid) from service_role;
grant execute on function public.review_cook_application(uuid, text, uuid) to authenticated;
