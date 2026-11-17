create table public.restaurants (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    created_at timestamptz not null default now()
);

create table public.memberships (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    restaurant_id uuid not null references public.restaurants (id) on delete cascade,
    role text not null check(role in('owner','manager','chashier','kitchen')),
    created_at timestamptz not null default now(),
    unique(user_id, restaurant_id)
);

create index memberships_restaurant_id_idx on public.memberships (restaurant_id);

alter table public.restaurants enable row level security;
alter table public.memberships enable row level security;