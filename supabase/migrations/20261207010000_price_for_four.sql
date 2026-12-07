-- Dish prices are the tariff for 4 people. Reviews can use tenths.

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

  food := greatest(1, round(dish_price * new.guests / 4.0)::integer);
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

alter table public.reviews
  drop constraint reviews_rating_check;

alter table public.reviews
  alter column rating type numeric(2, 1);

alter table public.reviews
  add constraint reviews_rating_check check (rating >= 1 and rating <= 5);
