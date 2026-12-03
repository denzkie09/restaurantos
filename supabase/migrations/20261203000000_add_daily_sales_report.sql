create or replace function public.daily_sales_report(p_day date)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_restaurant uuid;
  v_start timestamptz;
  v_end timestamptz;
  v_order_count integer;
  v_total bigint;
  v_by_method jsonb;
  v_top_items jsonb;
begin
  if p_day is null then
    raise exception 'missing_day: A day is required.';
  end if;

  select m.restaurant_id
    into v_restaurant
  from public.memberships m
  where m.user_id = (select auth.uid())
  order by m.created_at
  limit 1;

  if v_restaurant is null then
    return jsonb_build_object(
      'day', to_char(p_day, 'YYYY-MM-DD'),
      'order_count', 0,
      'total_centavos', 0,
      'by_method', '[]'::jsonb,
      'top_items', '[]'::jsonb
    );
  end if;


  v_start := p_day::timestamp at time zone 'Asia/Manila';
  v_end := (p_day + 1)::timestamp at time zone 'Asia/Manila';

  select count(*), coalesce(sum(o.total_centavos), 0)
    into v_order_count, v_total
  from public.orders o
  where o.restaurant_id = v_restaurant
    and o.status = 'completed'
    and o.created_at >= v_start
    and o.created_at < v_end;

  select coalesce(jsonb_agg(t.obj order by t.total desc, t.method), '[]'::jsonb)
    into v_by_method
  from (
    select
      o.payment_method as method,
      sum(o.total_centavos)::bigint as total,
      jsonb_build_object(
        'payment_method', o.payment_method,
        'order_count', count(*),
        'total_centavos', sum(o.total_centavos)::bigint
      ) as obj
    from public.orders o
    where o.restaurant_id = v_restaurant
      and o.status = 'completed'
      and o.created_at >= v_start
      and o.created_at < v_end
    group by o.payment_method
  ) t;

  select coalesce(jsonb_agg(t.obj order by t.qty desc, t.total desc, t.name), '[]'::jsonb)
    into v_top_items
  from (
    select
      i.name_snapshot as name,
      sum(i.quantity)::bigint as qty,
      sum(i.unit_price_centavos::bigint * i.quantity) as total,
      jsonb_build_object(
        'name', i.name_snapshot,
        'quantity', sum(i.quantity)::bigint,
        'total_centavos', sum(i.unit_price_centavos::bigint * i.quantity)
      ) as obj
    from public.orders o
    join public.order_items i on i.order_id = o.id
    where o.restaurant_id = v_restaurant
      and o.status = 'completed'
      and o.created_at >= v_start
      and o.created_at < v_end
    group by i.name_snapshot
    order by qty desc, total desc, name
    limit 5
  ) t;

  return jsonb_build_object(
    'day', to_char(p_day, 'YYYY-MM-DD'),
    'order_count', v_order_count,
    'total_centavos', v_total,
    'by_method', v_by_method,
    'top_items', v_top_items
  );
end;
$$;

revoke execute on function public.daily_sales_report(date) from public, anon;
grant execute on function public.daily_sales_report(date) to authenticated;