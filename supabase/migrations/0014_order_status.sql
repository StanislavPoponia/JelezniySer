-- Скасування замовлення: статус «cancelled» замість видалення. Клієнт бачить його зі статусом «Скасовано»,
-- товари повертаються в наявність (один раз: повторно скасувати не можна).
alter table public.orders
  add column if not exists status text not null default 'active' check (status in ('active', 'cancelled'));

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
  if not exists (select 1 from public.orders where id = p_order_id and status = 'active') then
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

  update public.orders set status = 'cancelled' where id = p_order_id;
end;
$$;
