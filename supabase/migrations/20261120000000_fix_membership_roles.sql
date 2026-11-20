alter table public.memberships drop constraint memberships_role_check;
alter table public.memberships
  add constraint memberships_role_check
  check (role in ('owner', 'manager', 'cashier', 'kitchen'));