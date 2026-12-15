-- Видалення замовлення = відмова: товари повертаються в наявність. Прямого видалення більше немає.
revoke delete on public.orders from authenticated;
drop policy if exists "orders_delete_admin" on public.orders;

create or replace function public.cancel_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;
  if not exists (select 1 from public.orders where id = p_order_id) then
    raise exception 'order_not_found';
  end if;

  perform 1 from public.products
  where id in (select product_id from public.order_items where order_id = p_order_id and product_id is not null)
  order by id
  for update;

  update public.products p
  set stock = p.stock + i.quantity
  from public.order_items i
  where i.order_id = p_order_id and i.product_id = p.id;

  delete from public.orders where id = p_order_id;
end;
$$;

revoke execute on function public.cancel_order(uuid) from public, anon;
grant execute on function public.cancel_order(uuid) to authenticated;
