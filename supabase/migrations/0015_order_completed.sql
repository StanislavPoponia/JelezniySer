-- Статус «completed» (виконано) і функція для адміна. Скасувати можна лише чинне замовлення (active).
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders
  add constraint orders_status_check check (status in ('active', 'completed', 'cancelled'));

create or replace function public.complete_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;
  update public.orders set status = 'completed' where id = p_order_id and status = 'active';
  if not found then
    raise exception 'order_not_found';
  end if;
end;
$$;

revoke execute on function public.complete_order(uuid) from public, anon;
grant execute on function public.complete_order(uuid) to authenticated;
