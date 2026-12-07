-- Let visitors read a cook's visible reviews without opening the reviews table.

create or replace function public.cook_reviews(target uuid)
returns table (
  id uuid,
  rating numeric,
  comment text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select reviews.id, reviews.rating, reviews.comment, reviews.created_at
  from public.reviews
  where reviews.cook_id = target
    and reviews.status = 'visible'
    and private.is_public_cook(reviews.cook_id)
  order by reviews.created_at desc
  limit 20;
$$;

revoke all on function public.cook_reviews(uuid) from public;
grant execute on function public.cook_reviews(uuid) to anon, authenticated;
