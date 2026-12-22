-- Only a super admin can suspend or restore a host or a cook, and only a super admin can read the activity log.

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
  if not private.is_super_admin() then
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
  was_suspended boolean;
begin
  if not private.is_super_admin() then
    raise exception 'not allowed';
  end if;

  if should_suspend and char_length(clean_reason) not between 2 and 240 then
    raise exception 'say why you are suspending this account';
  end if;

  select catalog_cooks.suspended, catalog_cooks.profile_id
  into was_suspended, linked
  from public.catalog_cooks
  where catalog_cooks.sample_key = set_catalog_suspended.sample_key
  for update;

  if not found then
    raise exception 'choose a cook from the homepage';
  end if;

  update public.catalog_cooks
  set suspended = should_suspend
  where catalog_cooks.sample_key = set_catalog_suspended.sample_key;

  if linked is not null then
    update public.profiles
    set suspended = should_suspend
    where id = linked
      and role = 'cook';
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
    case when should_suspend then 'suspend_account' else 'restore_account' end,
    linked,
    'catalog_cook',
    sample_key,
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
  if not private.is_super_admin() then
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

drop policy if exists "admins read audit log" on public.admin_actions;

create policy "super admins read audit log"
  on public.admin_actions
  for select
  to authenticated
  using ((select private.is_super_admin()));
