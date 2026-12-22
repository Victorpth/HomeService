-- Run this first. Postgres cannot use a new enum value in the same transaction.
alter type public.user_role add value if not exists 'super_admin';
