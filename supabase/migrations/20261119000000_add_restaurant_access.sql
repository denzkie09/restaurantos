create or replace function public.is_restaurant_member (target uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships
    where restaurant_id = target
      and user_id = (select auth.uid())
  );
$$;

create policy "Members can read their restaurants"
on public.restaurants
for select
to authenticated
using (public.is_restaurant_member(id));

create policy "Users can read their own memberships"
on public.memberships
for select
to authenticated
using (user_id = (select auth.uid()));

create or replace function public.create_restaurant(restaurant_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  clean_name text := btrim(restaurant_name);
  new_id uuid;
begin
  if caller is null then
    raise exception 'You must be signed in to create a restaurant.';
  end if;

  if clean_name is null or clean_name = '' then
    raise exception 'Restaurant name is required.';
  end if;

  insert into public.restaurants (name)
  values (clean_name)
  returning id into new_id;

  insert into public.memberships (user_id, restaurant_id, role)
  values (caller, new_id, 'owner');

  return new_id;
end;
$$;

revoke execute on function public.create_restaurant(text) from public, anon;
grant execute on function public.create_restaurant (text) to authenticated;

revoke execute on function public.is_restaurant_member(uuid) from public, anon;
grant execute on function public.is_restaurant_member(uuid) to authenticated;

revoke insert, update, delete on public.restaurants from anon, authenticated;
revoke insert, update, delete on public.memberships from anon, authenticated;

