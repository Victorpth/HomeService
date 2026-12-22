-- Super admin reviews admin applications. Run after 20261222150000_add_super_admin_role.sql.

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role in ('admin', 'super_admin')
  );
$$;

create or replace function private.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'super_admin'
  );
$$;

revoke all on function private.is_super_admin() from public;
revoke all on function private.is_super_admin() from anon;
grant execute on function private.is_super_admin() to authenticated;

create table if not exists public.admin_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null,
  status public.application_status not null default 'pending',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles (id) on delete restrict,
  constraint admin_applications_reason_check
    check (char_length(btrim(reason)) between 10 and 500),
  constraint admin_applications_review_check
    check (
      (
        status = 'pending'
        and reviewed_at is null
        and reviewed_by is null
      )
      or (
        status in ('approved', 'rejected')
        and reviewed_at is not null
        and reviewed_by is not null
      )
    )
);

create unique index if not exists admin_applications_one_pending_idx
  on public.admin_applications (user_id)
  where status = 'pending';

create index if not exists admin_applications_user_created_idx
  on public.admin_applications (user_id, created_at desc);

create index if not exists admin_applications_pending_created_idx
  on public.admin_applications (created_at desc)
  where status = 'pending';

create index if not exists admin_applications_reviewed_by_idx
  on public.admin_applications (reviewed_by);

alter table public.admin_applications enable row level security;

revoke all on table public.admin_applications from public, anon, authenticated;
grant select on table public.admin_applications to authenticated;
grant select, insert, update, delete on table public.admin_applications to service_role;

drop policy if exists "users read own admin applications" on public.admin_applications;
create policy "users read own admin applications"
  on public.admin_applications
  for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "super admins read admin applications" on public.admin_applications;
create policy "super admins read admin applications"
  on public.admin_applications
  for select
  to authenticated
  using ((select private.is_super_admin()));

alter table public.admin_actions
  drop constraint if exists admin_actions_action_allowed;

alter table public.admin_actions
  add constraint admin_actions_action_allowed check (
    action in (
      'approve_cook',
      'reject_cook',
      'hide_review',
      'show_review',
      'suspend_account',
      'restore_account',
      'approve_admin',
      'reject_admin'
    )
  );

alter table public.admin_actions
  drop constraint if exists admin_actions_entity_type_check;

alter table public.admin_actions
  add constraint admin_actions_entity_type_check check (
    entity_type is null
    or entity_type in (
      'profile',
      'review',
      'application',
      'catalog_cook',
      'admin_application'
    )
  );

create or replace function public.apply_for_admin(reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  applicant_role public.user_role;
  clean_reason text := btrim(coalesce(reason, ''));
begin
  if (select auth.uid()) is null then
    raise exception 'not allowed';
  end if;

  select role
  into applicant_role
  from public.profiles
  where id = (select auth.uid());

  if applicant_role is null or applicant_role not in ('host', 'cook') then
    raise exception 'not allowed';
  end if;

  if char_length(clean_reason) not between 10 and 500 then
    raise exception 'say why you want to be an admin';
  end if;

  if exists (
    select 1
    from public.admin_applications
    where user_id = (select auth.uid())
      and status = 'pending'
  ) then
    raise exception 'already waiting';
  end if;

  insert into public.admin_applications (user_id, reason)
  values ((select auth.uid()), clean_reason);
end;
$$;

revoke all on function public.apply_for_admin(text) from public, anon;
grant execute on function public.apply_for_admin(text) to authenticated;

create or replace function public.review_admin_application(
  application_id uuid,
  decision text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  applicant_id uuid;
  applicant_role public.user_role;
  current_status public.application_status;
begin
  if decision not in ('approved', 'rejected') then
    raise exception 'invalid decision';
  end if;

  if not private.is_super_admin() then
    raise exception 'not allowed';
  end if;

  select user_id, status
  into applicant_id, current_status
  from public.admin_applications
  where id = application_id
  for update;

  if applicant_id is null or current_status is distinct from 'pending' then
    raise exception 'application is no longer waiting';
  end if;

  select role
  into applicant_role
  from public.profiles
  where id = applicant_id
  for update;

  if decision = 'approved' then
    if applicant_role is null or applicant_role not in ('host', 'cook') then
      raise exception 'choose a host or a cook';
    end if;

    update public.profiles
    set role = 'admin'
    where id = applicant_id;
  end if;

  update public.admin_applications
  set
    status = decision::public.application_status,
    reviewed_at = now(),
    reviewed_by = (select auth.uid())
  where id = application_id;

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
    case when decision = 'approved' then 'approve_admin' else 'reject_admin' end,
    applicant_id,
    'admin_application',
    application_id::text,
    coalesce(applicant_role::text, ''),
    case when decision = 'approved' then 'admin' else 'rejected' end,
    ''
  );
end;
$$;

revoke all on function public.review_admin_application(uuid, text) from public, anon;
grant execute on function public.review_admin_application(uuid, text) to authenticated;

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
  was_suspended boolean;
  clean_reason text := btrim(coalesce(reason, ''));
begin
  if not private.is_admin() then
    raise exception 'not allowed';
  end if;

  if target_id = (select auth.uid()) then
    raise exception 'not allowed';
  end if;

  select role, suspended
  into target_role, was_suspended
  from public.profiles
  where id = target_id
  for update;

  if target_role is null or target_role in ('admin', 'super_admin') then
    raise exception 'choose a host or a cook';
  end if;

  if should_suspend and char_length(clean_reason) not between 2 and 240 then
    raise exception 'say why you are suspending this account';
  end if;

  update public.profiles
  set suspended = should_suspend
  where id = target_id;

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
    case when should_suspend then 'suspend_account' else 'restore_account' end,
    target_id,
    'profile',
    target_id::text,
    case when was_suspended then 'suspended' else 'active' end,
    case when should_suspend then 'suspended' else 'active' end,
    clean_reason
  );
end;
$$;

create or replace function public.admin_audit(
  page_limit integer,
  page_offset integer
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  safe_limit integer := least(greatest(coalesce(page_limit, 20), 1), 50);
  safe_offset integer := greatest(coalesce(page_offset, 0), 0);
begin
  if not private.is_admin() then
    raise exception 'not allowed';
  end if;

  return jsonb_build_object(
    'total', (select count(*) from public.admin_actions),
    'rows', coalesce((
      select jsonb_agg(to_jsonb(item) order by item.created_at desc)
      from (
        select
          actions.id,
          actions.action,
          actions.entity_type,
          actions.entity_key,
          actions.target_id,
          actions.detail,
          actions.before_value,
          actions.after_value,
          actions.created_at,
          actor.full_name as admin_name,
          coalesce(
            catalog.full_name,
            review_cook.full_name,
            applicant.full_name,
            admin_applicant.full_name,
            target.full_name,
            actions.entity_key,
            ''
          ) as record_label
        from public.admin_actions as actions
        join public.profiles as actor on actor.id = actions.admin_id
        left join public.profiles as target on target.id = actions.target_id
        left join public.catalog_cooks as catalog
          on actions.entity_type = 'catalog_cook'
         and catalog.sample_key = actions.entity_key
        left join public.reviews as review
          on actions.entity_type = 'review'
         and review.id = actions.target_id
        left join public.cooks as review_cook on review_cook.id = review.cook_id
        left join public.cook_applications as application
          on actions.entity_type = 'application'
         and application.id::text = actions.entity_key
        left join public.profiles as applicant on applicant.id = application.user_id
        left join public.admin_applications as admin_application
          on actions.entity_type = 'admin_application'
         and admin_application.id::text = actions.entity_key
        left join public.profiles as admin_applicant
          on admin_applicant.id = admin_application.user_id
        order by actions.created_at desc
        limit safe_limit
        offset safe_offset
      ) as item
    ), '[]'::jsonb)
  );
end;
$$;

do $$
begin
  if not exists (
    select 1
    from public.profiles
    where role = 'super_admin'
  ) then
    update public.profiles
    set role = 'super_admin'
    where role = 'admin';
  end if;
end $$;
