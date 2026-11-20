create table public.categories(
    id uuid primary key default gen_random_uuid(),
    restaurant_id uuid not null references public.restaurants (id) on delete cascade,
    name text not null check (btrim(name)<>''),
    sort_order integer not null default 0,
    created_at timestamptz not null default now (),
    unique (restaurant_id, name),
    unique (id,restaurant_id)
);

create table public.menu_items (
    id uuid primary key default gen_random_uuid(),
    restaurant_id uuid not null references public.restaurants (id) on delete cascade,
    category_id uuid,
    name text not null check (btrim(name)<>''),
    price_centavos integer not null check (price_centavos >=0),
    is_available boolean not null default true,
    created_at timestamptz not null default now (),
    foreign key (category_id, restaurant_id)
        references public.categories (id, restaurant_id)
        on delete set null (category_id)
);

create index menu_items_restaurant_id_idx on public.menu_items(restaurant_id);

create or replace function public.has_restaurant_role(target uuid, allowed text[])
returns boolean
language sql
stable
security definer
set search_path =''

as $$
    select exists(
        select 1
        from public.memberships
        where restaurant_id =target
            and user_id = (select auth.uid())
            and role = any (allowed)
    );
$$;

revoke execute on function public.has_restaurant_role(uuid,text[]) from public, anon;
grant execute on function public.has_restaurant_role(uuid,text[]) to authenticated;

alter table public.categories enable row level security;
alter table public.menu_items enable row level security;

revoke all on public.categories from anon, authenticated;
revoke all on public.menu_items from anon, authenticated;

grant select, insert, delete on public.categories to authenticated;
grant select, insert, delete on public.menu_items to authenticated;

grant update (name, sort_order) on public.categories to authenticated;
grant update(category_id, name, price_centavos, is_available) on public.menu_items to authenticated;

create policy "Members can read categories"
on public.categories
for select
to authenticated
using(public.is_restaurant_member(restaurant_id));

create policy "Members can read menu items"
on public.menu_items
for select
to authenticated
using (public.is_restaurant_member(restaurant_id));

create policy "Owners and managers can add categories"
on public.categories
for insert
to authenticated
with check (public.has_restaurant_role(restaurant_id, array['owner', 'manager']));

create policy "Owners and managers can change categories"
on public.categories
for update
to authenticated
using (public.has_restaurant_role (restaurant_id,array ['owner','manager']))
with check (public.has_restaurant_role(restaurant_id,array['owner','manager']));

create policy "Owners and managers can delete categories"
on public.categories
for delete
to authenticated
using (public.has_restaurant_role(restaurant_id,array['owner','manager']));

create policy "Owners and managers can add menu items"
on public.menu_items
for insert
to authenticated
with check (public.has_restaurant_role(restaurant_id, array['owner', 'manager']));

create policy "Owners and managers can change menu items"
on public.menu_items
for update
to authenticated
using (public.has_restaurant_role(restaurant_id, array['owner', 'manager']))
with check (public.has_restaurant_role(restaurant_id, array['owner', 'manager']));

create policy "Owners and managers can delete menu items"
on public.menu_items
for delete
to authenticated
using (public.has_restaurant_role(restaurant_id, array['owner', 'manager']));