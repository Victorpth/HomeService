-- Audit trail for admin create, update, and moderation actions.

alter table public.admin_actions
  add column if not exists entity_type text,
  add column if not exists entity_key text,
  add column if not exists before_value text not null default '',
  add column if not exists after_value text not null default '';

update public.admin_actions
set action = case action
  when 'suspend account' then 'suspend_account'
  when 'restore account' then 'restore_account'
  when 'hide review' then 'hide_review'
  when 'show review' then 'show_review'
  else action
end
where action in ('suspend account', 'restore account', 'hide review', 'show review');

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
      'restore_account'
    )
  );

alter table public.admin_actions
  drop constraint if exists admin_actions_entity_type_check;

alter table public.admin_actions
  add constraint admin_actions_entity_type_check check (
    entity_type is null
    or entity_type in ('profile', 'review', 'application', 'catalog_cook')
  );

alter table public.admin_actions
  drop constraint if exists admin_actions_entity_key_check;

alter table public.admin_actions
  add constraint admin_actions_entity_key_check check (
    entity_key is null
    or char_length(entity_key) between 1 and 80
  );

alter table public.admin_actions
  drop constraint if exists admin_actions_before_check;

alter table public.admin_actions
  add constraint admin_actions_before_check check (char_length(before_value) <= 80);

alter table public.admin_actions
  drop constraint if exists admin_actions_after_check;

alter table public.admin_actions
  add constraint admin_actions_after_check check (char_length(after_value) <= 80);

create index if not exists admin_actions_admin_created_idx
  on public.admin_actions (admin_id, created_at desc);

create index if not exists admin_actions_entity_created_idx
  on public.admin_actions (entity_type, created_at desc);

revoke insert on table public.admin_actions from authenticated;
drop policy if exists "admins write audit log" on public.admin_actions;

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

revoke all on function public.review_cook_application(uuid, text, uuid) from public;
revoke all on function public.review_cook_application(uuid, text, uuid) from anon;
grant execute on function public.review_cook_application(uuid, text, uuid) to authenticated;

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

  if target_role is null or target_role = 'admin' then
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
    case when should_hide then 'hide_review' else 'show_review' end,
    review_id,
    'review',
    review_id::text,
    current_status::text,
    next_status::text,
    ''
  );
end;
$$;

revoke all on function public.set_review_hidden(uuid, boolean) from public, anon;
grant execute on function public.set_review_hidden(uuid, boolean) to authenticated;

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
  if not private.is_admin() then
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

revoke all on function public.set_catalog_suspended(text, boolean, text) from public, anon;
grant execute on function public.set_catalog_suspended(text, boolean, text) to authenticated;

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
        order by actions.created_at desc
        limit safe_limit
        offset safe_offset
      ) as item
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.admin_audit(integer, integer) from public, anon;
grant execute on function public.admin_audit(integer, integer) to authenticated;
