-- Public catalog listing for approved cooks: profile, dishes, rating,
-- finished meals, and booked Paris dates. Host names and addresses stay private.

create or replace function public.public_listed_cooks()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(item order by item->>'full_name'), '[]'::jsonb)
  from (
    select jsonb_build_object(
      'id', cooks.id,
      'full_name', cooks.full_name,
      'bio', cooks.bio,
      'bio_zh', cooks.bio_zh,
      'specialties', cooks.specialties,
      'specialties_zh', cooks.specialties_zh,
      'cuisine_origin', cooks.cuisine_origin,
      'zone', cooks.zone,
      'base_price_eur', cooks.base_price_eur,
      'photo_paths', to_jsonb(cooks.photo_paths),
      'rating', coalesce((
        select round(avg(reviews.rating)::numeric, 1)
        from public.reviews
        where reviews.cook_id = cooks.id
          and reviews.status = 'visible'
      ), 0),
      'completed_orders', (
        select count(*)::integer
        from public.bookings
        where bookings.cook_id = cooks.id
          and bookings.status = 'finished'
      ),
      'booked_dates', coalesce((
        select jsonb_agg(booked.day order by booked.day)
        from (
          select distinct to_char(bookings.starts_at at time zone 'Europe/Paris', 'YYYY-MM-DD') as day
          from public.bookings
          where bookings.cook_id = cooks.id
            and bookings.status in ('requested', 'accepted', 'paid', 'fulfilled')
            and bookings.starts_at >= now()
        ) as booked
      ), '[]'::jsonb),
      'dishes', coalesce((
        select jsonb_agg(
          jsonb_build_object(
            'name', dishes.name,
            'name_zh', dishes.name_zh,
            'price_eur', dishes.price_eur,
            'photo_path', dishes.photo_path
          )
          order by dishes.created_at desc
        )
        from public.dishes
        where dishes.cook_id = cooks.id
      ), '[]'::jsonb)
    ) as item
    from public.cooks
    where private.is_public_cook(cooks.id)
      and not exists (
        select 1
        from public.catalog_cooks
        where catalog_cooks.profile_id = cooks.id
      )
    limit 100
  ) as listed;
$$;

revoke all on function public.public_listed_cooks() from public;
grant execute on function public.public_listed_cooks() to anon, authenticated;
