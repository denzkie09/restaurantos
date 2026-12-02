alter table public.menu_items
  add constraint menu_items_id_restaurant_id_key unique (id, restaurant_id);


create table public.orders (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  client_id uuid not null,
  status text not null default 'completed'
    check (status in ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
  payment_method text not null check (payment_method in ('cash', 'gcash', 'maya')),
  total_centavos integer not null check (total_centavos >= 0),
  amount_paid_centavos integer not null check (amount_paid_centavos >= 0),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (restaurant_id, client_id),
  unique (id, restaurant_id),
  check (amount_paid_centavos >= total_centavos)
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null,
  restaurant_id uuid not null,
  menu_item_id uuid,
  name_snapshot text not null check (btrim(name_snapshot) <> ''),
  unit_price_centavos integer not null check (unit_price_centavos >= 0),
  quantity integer not null check (quantity between 1 and 99),
  foreign key (order_id, restaurant_id)
    references public.orders (id, restaurant_id) on delete cascade,
  foreign key (menu_item_id, restaurant_id)
    references public.menu_items (id, restaurant_id) on delete set null (menu_item_id)
);

create index orders_restaurant_created_idx
  on public.orders (restaurant_id, created_at desc);

create index order_items_order_id_idx
  on public.order_items (order_id);

create or replace function public.create_order(
  p_client_id uuid,
  p_payment_method text,
  p_amount_paid_centavos integer,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  v_restaurant uuid;
  v_role text;
  v_order_id uuid;
  v_total bigint;
  v_item_count integer;
  v_matched_count integer;
  v_distinct_count integer;
begin
  if caller is null then
    raise exception 'not_signed_in: You must be signed in.';
  end if;

  if p_client_id is null then
    raise exception 'missing_client_id: A client id is required.';
  end if;

  -- Who is selling, and where
  select m.restaurant_id, m.role
    into v_restaurant, v_role
  from public.memberships m
  where m.user_id = caller
  order by m.created_at
  limit 1;

  if v_restaurant is null then
    raise exception 'no_restaurant: You do not belong to a restaurant.';
  end if;

  if v_role not in ('owner', 'manager', 'cashier') then
    raise exception 'not_allowed: Your role cannot record sales.';
  end if;

  -- A repeat of a sale that was already recorded returns the same order
  select o.id into v_order_id
  from public.orders o
  where o.restaurant_id = v_restaurant and o.client_id = p_client_id;

  if v_order_id is not null then
    return v_order_id;
  end if;

  if p_payment_method is null or p_payment_method not in ('cash', 'gcash', 'maya') then
    raise exception 'bad_payment_method: Choose cash, gcash, or maya.';
  end if;

  if p_items is null
     or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 then
    raise exception 'empty_cart: The cart is empty.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as x(menu_item_id uuid, quantity integer)
    where x.quantity is null or x.quantity < 1 or x.quantity > 99
  ) then
    raise exception 'bad_quantity: Each quantity must be between 1 and 99.';
  end if;

  select count(*), count(distinct x.menu_item_id)
    into v_item_count, v_distinct_count
  from jsonb_to_recordset(p_items) as x(menu_item_id uuid, quantity integer);

  select count(*)
    into v_matched_count
  from jsonb_to_recordset(p_items) as x(menu_item_id uuid, quantity integer)
  join public.menu_items mi
    on mi.id = x.menu_item_id and mi.restaurant_id = v_restaurant;

  if v_matched_count <> v_item_count then
    raise exception 'unknown_item: An item is not on this restaurant''s menu.';
  end if;

  if v_distinct_count <> v_item_count then
    raise exception 'repeated_item: An item appears more than once.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as x(menu_item_id uuid, quantity integer)
    join public.menu_items mi
      on mi.id = x.menu_item_id and mi.restaurant_id = v_restaurant
    where not mi.is_available
  ) then
    raise exception 'item_unavailable: An item is not available.';
  end if;

  -- The total comes from the menu, never from the caller
  select sum(mi.price_centavos::bigint * x.quantity)
    into v_total
  from jsonb_to_recordset(p_items) as x(menu_item_id uuid, quantity integer)
  join public.menu_items mi
    on mi.id = x.menu_item_id and mi.restaurant_id = v_restaurant;

  if v_total > 2000000000 then
    raise exception 'total_too_large: The total is too large.';
  end if;

  if p_amount_paid_centavos is null or p_amount_paid_centavos < v_total then
    raise exception 'not_enough_paid: The amount paid is less than the total.';
  end if;

  insert into public.orders (
    restaurant_id, client_id, status, payment_method,
    total_centavos, amount_paid_centavos, created_by
  )
  values (
    v_restaurant, p_client_id, 'completed', p_payment_method,
    v_total::integer, p_amount_paid_centavos, caller
  )
  on conflict (restaurant_id, client_id) do nothing
  returning id into v_order_id;

  if v_order_id is null then
    select o.id into v_order_id
    from public.orders o
    where o.restaurant_id = v_restaurant and o.client_id = p_client_id;

    return v_order_id;
  end if;

  insert into public.order_items (
    order_id, restaurant_id, menu_item_id,
    name_snapshot, unit_price_centavos, quantity
  )
  select v_order_id, v_restaurant, mi.id, mi.name, mi.price_centavos, x.quantity
  from jsonb_to_recordset(p_items) as x(menu_item_id uuid, quantity integer)
  join public.menu_items mi
    on mi.id = x.menu_item_id and mi.restaurant_id = v_restaurant;

  return v_order_id;
end;
$$;

revoke execute on function public.create_order(uuid, text, integer, jsonb) from public, anon;
grant execute on function public.create_order(uuid, text, integer, jsonb) to authenticated;

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

revoke all on public.orders from anon, authenticated;
revoke all on public.order_items from anon, authenticated;

grant select on public.orders to authenticated;
grant select on public.order_items to authenticated;

create policy "Members can read orders"
on public.orders
for select
to authenticated
using (public.is_restaurant_member(restaurant_id));

create policy "Members can read order lines"
on public.order_items
for select
to authenticated
using (public.is_restaurant_member(restaurant_id));