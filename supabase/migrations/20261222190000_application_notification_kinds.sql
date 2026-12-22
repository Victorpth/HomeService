-- New notification kinds for cook and admin application decisions.
-- Run this file first. Postgres cannot use a new enum value in the same transaction.

alter type public.notification_kind add value if not exists 'cook_approved';
alter type public.notification_kind add value if not exists 'cook_rejected';
alter type public.notification_kind add value if not exists 'admin_approved';
alter type public.notification_kind add value if not exists 'admin_rejected';
