create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  chosen public.user_role;
begin
  chosen := case
    when new.raw_user_meta_data ->> 'account_role' = 'cook' then 'cook'::public.user_role
    else 'host'::public.user_role
  end;

  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    left(
      coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), 'Host'),
      80
    ),
    chosen
  );

  return new;
end;
$$;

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

  if not exists (
    select 1
    from public.profiles
    where id = admin_id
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

create policy "cook applicants insert application"
  on public.cook_applications
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and reviewed_at is null
    and reviewed_by is null
    and exists (
      select 1
      from public.profiles
      where id = (select auth.uid())
        and role = 'cook'
        and suspended = false
    )
    and not exists (
      select 1
      from public.cooks
      where id = (select auth.uid())
    )
  );

create policy "cook applicants upload photos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'cook-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name not like '%..%'
    and exists (
      select 1
      from public.profiles
      where id = (select auth.uid())
        and role = 'cook'
        and suspended = false
    )
    and not exists (
      select 1
      from public.cooks
      where id = (select auth.uid())
    )
  );

create policy "cook applicants upload cvs"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'cook-cvs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name not like '%..%'
    and exists (
      select 1
      from public.profiles
      where id = (select auth.uid())
        and role = 'cook'
        and suspended = false
    )
    and not exists (
      select 1
      from public.cooks
      where id = (select auth.uid())
    )
  );
