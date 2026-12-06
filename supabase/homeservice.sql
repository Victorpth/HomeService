-- Additive schema for bookings, payments, reviews, notifications, and admin actions.
-- Does not recreate profiles, cook_applications, cooks, or dishes.
-- Run once. A second run fails on the new types and tables.

alter type public.cuisine_origin add value if not exists 'lebanese';
alter type public.cuisine_origin add value if not exists 'vietnamese';

alter table public.profiles
  add column suspended boolean not null default false;

alter table public.cook_applications
  add column rejection_reason text;

alter table public.cook_applications
  add constraint cook_applications_rejection_reason_check
  check (
    rejection_reason is null
    or char_length(btrim(rejection_reason)) between 2 and 300
  );

alter table public.cooks
  add column verified boolean not null default true;

create or replace function private.is_public_cook(cook_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = cook_id
      and role = 'cook'
      and suspended = false
  );
$$;

create type public.booking_service as enum ('cooking_only', 'cooking_and_groceries');

create type public.booking_status as enum (
  'requested',
  'accepted',
  'paid',
  'fulfilled',
  'finished',
  'declined',
  'cancelled'
);

create type public.payment_status as enum (
  'pending',
  'paid',
  'failed',
  'refunded',
  'cancelled'
);

create type public.review_status as enum ('visible', 'hidden', 'deleted');

create type public.notification_kind as enum (
  'booking_requested',
  'booking_accepted',
  'booking_declined',
  'booking_cancelled',
  'payment_confirmed',
  'meal_finished',
  'reminder'
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles (id) on delete restrict,
  cook_id uuid not null references public.cooks (id) on delete restrict,
  dish_id uuid not null references public.dishes (id) on delete restrict,
  starts_at timestamptz not null,
  guests integer not null,
  service public.booking_service not null,
  address text not null,
  note text not null default '',
  client_request_id uuid not null,
  status public.booking_status not null default 'requested',
  food_eur integer not null default 0,
  grocery_eur integer not null default 0,
  commission_eur integer not null default 0,
  total_eur integer not null default 0,
  net_eur integer not null default 0,
  created_at timestamptz not null default now(),
  constraint bookings_guests_check check (guests between 1 and 20),
  constraint bookings_address_check check (char_length(btrim(address)) between 5 and 200),
  constraint bookings_note_check check (char_length(note) <= 500),
  constraint bookings_not_self_check check (host_id <> cook_id),
  constraint bookings_money_check check (
    food_eur >= 0
    and grocery_eur in (0, 15)
    and commission_eur >= 0
    and total_eur = food_eur + grocery_eur
    and net_eur = total_eur - commission_eur
    and commission_eur <= total_eur
  ),
  constraint bookings_request_key unique (host_id, client_request_id)
);

create index bookings_host_created_idx
  on public.bookings (host_id, created_at desc);

create index bookings_cook_created_idx
  on public.bookings (cook_id, created_at desc);

create index bookings_status_starts_idx
  on public.bookings (status, starts_at);

create unique index bookings_open_slot_idx
  on public.bookings (cook_id, starts_at)
  where status in ('requested', 'accepted', 'paid', 'fulfilled', 'finished');

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  amount_eur integer not null,
  commission_eur integer not null,
  net_eur integer not null,
  status public.payment_status not null default 'pending',
  stripe_ref text,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  constraint payments_amount_check check (
    amount_eur >= 0
    and commission_eur >= 0
    and net_eur = amount_eur - commission_eur
  ),
  constraint payments_stripe_ref_check check (
    stripe_ref is null or char_length(stripe_ref) between 3 and 120
  )
);

create index payments_status_idx on public.payments (status);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  host_id uuid not null references public.profiles (id) on delete restrict,
  cook_id uuid not null references public.cooks (id) on delete restrict,
  rating integer not null,
  comment text not null,
  status public.review_status not null default 'visible',
  created_at timestamptz not null default now(),
  constraint reviews_rating_check check (rating between 1 and 5),
  constraint reviews_comment_check check (char_length(btrim(comment)) between 2 and 800),
  constraint reviews_not_self_check check (host_id <> cook_id)
);

create index reviews_visible_cook_idx
  on public.reviews (cook_id, created_at desc)
  where status = 'visible';

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind public.notification_kind not null,
  body text not null,
  booking_id uuid references public.bookings (id) on delete set null,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  constraint notifications_body_check check (char_length(btrim(body)) between 2 and 240)
);

create index notifications_user_created_idx
  on public.notifications (user_id, created_at desc);

create table public.admin_actions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles (id) on delete restrict,
  action text not null,
  target_id uuid,
  detail text not null default '',
  created_at timestamptz not null default now(),
  constraint admin_actions_action_check check (char_length(btrim(action)) between 2 and 80),
  constraint admin_actions_detail_check check (char_length(detail) <= 500)
);

create index admin_actions_created_idx
  on public.admin_actions (created_at desc);

create or replace function private.set_booking_amounts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  dish_price integer;
  food integer;
  groceries integer;
begin
  if new.host_id = new.cook_id then
    raise exception 'you cannot book yourself';
  end if;

  if new.starts_at <= now() then
    raise exception 'choose a future date';
  end if;

  if exists (
    select 1
    from public.profiles
    where id = new.host_id
      and suspended = true
  ) then
    raise exception 'this account is suspended';
  end if;

  if not private.is_public_cook(new.cook_id) then
    raise exception 'this cook is not available';
  end if;

  select price_eur
  into dish_price
  from public.dishes
  where id = new.dish_id
    and cook_id = new.cook_id;

  if dish_price is null then
    raise exception 'choose a dish from this cook';
  end if;

  food := dish_price * new.guests;
  groceries := case
    when new.service = 'cooking_and_groceries' then 15
    else 0
  end;

  new.food_eur := food;
  new.grocery_eur := groceries;
  new.commission_eur := round((food + groceries) * 15 / 100.0)::integer;
  new.total_eur := food + groceries;
  new.net_eur := new.total_eur - new.commission_eur;
  new.status := 'requested';

  return new;
end;
$$;

create or replace function private.notify_user(
  recipient uuid,
  notice_kind public.notification_kind,
  notice_body text,
  related_booking uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (user_id, kind, body, booking_id)
  values (recipient, notice_kind, notice_body, related_booking);
end;
$$;

create or replace function private.on_booking_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.notify_user(
    new.cook_id,
    'booking_requested',
    'New booking request.',
    new.id
  );
  perform private.notify_user(
    new.host_id,
    'booking_requested',
    'Your booking request was sent.',
    new.id
  );
  return new;
end;
$$;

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
    if actor is not null then
      raise exception 'payment is confirmed by the server';
    end if;
  elsif old.status = 'paid' and new.status = 'fulfilled' then
    if actor is distinct from old.cook_id then
      raise exception 'only the cook can mark the meal done';
    end if;
  elsif old.status = 'fulfilled' and new.status = 'finished' then
    if actor is distinct from old.cook_id then
      raise exception 'only the cook can close the booking';
    end if;
  else
    raise exception 'this status change is not allowed';
  end if;

  return new;
end;
$$;

create or replace function private.on_booking_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = old.status then
    return new;
  end if;

  if new.status = 'accepted' then
    insert into public.payments (booking_id, amount_eur, commission_eur, net_eur, status)
    values (new.id, new.total_eur, new.commission_eur, new.net_eur, 'pending');
    perform private.notify_user(new.host_id, 'booking_accepted', 'The cook accepted your request.', new.id);
  elsif new.status = 'declined' then
    perform private.notify_user(new.host_id, 'booking_declined', 'The cook declined your request.', new.id);
  elsif new.status = 'cancelled' then
    update public.payments
    set status = case when status = 'paid' then 'refunded'::public.payment_status else 'cancelled'::public.payment_status end
    where booking_id = new.id;
    perform private.notify_user(new.cook_id, 'booking_cancelled', 'The host cancelled the booking.', new.id);
  elsif new.status = 'paid' then
    update public.payments
    set status = 'paid', paid_at = now()
    where booking_id = new.id;
    perform private.notify_user(new.host_id, 'payment_confirmed', 'Your payment is confirmed.', new.id);
    perform private.notify_user(new.cook_id, 'payment_confirmed', 'The host paid for this booking.', new.id);
  elsif new.status = 'finished' then
    perform private.notify_user(new.host_id, 'meal_finished', 'The meal is finished. You can leave a review.', new.id);
  end if;

  return new;
end;
$$;

create or replace function private.enforce_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  booking public.bookings%rowtype;
begin
  select *
  into booking
  from public.bookings
  where id = new.booking_id;

  if booking.id is null or booking.status <> 'finished' then
    raise exception 'you can review a finished booking only';
  end if;

  if booking.host_id is distinct from new.host_id
    or booking.cook_id is distinct from new.cook_id
    or (select auth.uid()) is distinct from booking.host_id
  then
    raise exception 'only the host can review this booking';
  end if;

  new.status := 'visible';
  return new;
end;
$$;

create trigger bookings_set_amounts
  before insert on public.bookings
  for each row
  execute function private.set_booking_amounts();

create trigger bookings_after_insert
  after insert on public.bookings
  for each row
  execute function private.on_booking_insert();

create trigger bookings_status_guard
  before update on public.bookings
  for each row
  execute function private.enforce_booking_transition();

create trigger bookings_status_effects
  after update on public.bookings
  for each row
  execute function private.on_booking_status();

create trigger reviews_guard
  before insert on public.reviews
  for each row
  execute function private.enforce_review();

revoke all on function private.set_booking_amounts() from public, anon, authenticated;
revoke all on function private.notify_user(uuid, public.notification_kind, text, uuid) from public, anon, authenticated;
revoke all on function private.on_booking_insert() from public, anon, authenticated;
revoke all on function private.enforce_booking_transition() from public, anon, authenticated;
revoke all on function private.on_booking_status() from public, anon, authenticated;
revoke all on function private.enforce_review() from public, anon, authenticated;

alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;
alter table public.admin_actions enable row level security;

revoke all on table public.bookings from public, anon, authenticated;
revoke all on table public.payments from public, anon, authenticated;
revoke all on table public.reviews from public, anon, authenticated;
revoke all on table public.notifications from public, anon, authenticated;
revoke all on table public.admin_actions from public, anon, authenticated;

grant select, insert on table public.bookings to authenticated;
grant update (status) on table public.bookings to authenticated;

grant select on table public.payments to authenticated;

grant select, insert on table public.reviews to authenticated;
grant update (status) on table public.reviews to authenticated;

grant select on table public.notifications to authenticated;
grant update (read_at) on table public.notifications to authenticated;

grant select, insert on table public.admin_actions to authenticated;

grant select, insert, update, delete on table public.bookings to service_role;
grant select, insert, update, delete on table public.payments to service_role;
grant select, insert, update, delete on table public.reviews to service_role;
grant select, insert, update, delete on table public.notifications to service_role;
grant select, insert, update, delete on table public.admin_actions to service_role;

create policy "participants read bookings"
  on public.bookings
  for select
  to authenticated
  using (
    host_id = (select auth.uid())
    or cook_id = (select auth.uid())
    or (select private.is_admin())
  );

create policy "hosts create bookings"
  on public.bookings
  for insert
  to authenticated
  with check (host_id = (select auth.uid()));

create policy "participants update booking status"
  on public.bookings
  for update
  to authenticated
  using (
    host_id = (select auth.uid())
    or cook_id = (select auth.uid())
  )
  with check (
    host_id = (select auth.uid())
    or cook_id = (select auth.uid())
  );

create policy "participants read payments"
  on public.payments
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.bookings
      where bookings.id = payments.booking_id
        and (
          bookings.host_id = (select auth.uid())
          or bookings.cook_id = (select auth.uid())
          or (select private.is_admin())
        )
    )
  );

create policy "public reads visible reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (
    status = 'visible'
    and private.is_public_cook(cook_id)
  );

create policy "participants read own reviews"
  on public.reviews
  for select
  to authenticated
  using (
    host_id = (select auth.uid())
    or cook_id = (select auth.uid())
    or (select private.is_admin())
  );

create policy "hosts insert own review"
  on public.reviews
  for insert
  to authenticated
  with check (host_id = (select auth.uid()));

create policy "admins moderate reviews"
  on public.reviews
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "users read own notifications"
  on public.notifications
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "users mark notifications read"
  on public.notifications
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "admins read audit log"
  on public.admin_actions
  for select
  to authenticated
  using ((select private.is_admin()));

create policy "admins write audit log"
  on public.admin_actions
  for insert
  to authenticated
  with check (
    admin_id = (select auth.uid())
    and (select private.is_admin())
  );

create or replace function public.queue_booking_reminders()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  inserted integer;
begin
  insert into public.notifications (user_id, kind, body, booking_id)
  select bookings.host_id, 'reminder', 'Your cook comes tomorrow.', bookings.id
  from public.bookings
  where bookings.status in ('accepted', 'paid')
    and bookings.starts_at > now() + interval '20 hours'
    and bookings.starts_at <= now() + interval '28 hours'
    and not exists (
      select 1
      from public.notifications
      where notifications.booking_id = bookings.id
        and notifications.user_id = bookings.host_id
        and notifications.kind = 'reminder'
    );

  get diagnostics inserted = row_count;
  return inserted;
end;
$$;

revoke all on function public.queue_booking_reminders() from public, anon, authenticated;
grant execute on function public.queue_booking_reminders() to service_role;
