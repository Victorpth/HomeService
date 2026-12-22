create index if not exists bookings_created_at_idx
  on public.bookings (created_at desc);

create index if not exists bookings_status_created_idx
  on public.bookings (status, created_at desc);

create index if not exists notifications_user_unread_idx
  on public.notifications (user_id, created_at desc)
  where read_at is null;
