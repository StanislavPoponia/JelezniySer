-- Адмін може видаляти замовлення (товари замовлення видаляються разом із ним).
grant delete on public.orders to authenticated;

drop policy if exists "orders_delete_admin" on public.orders;
create policy "orders_delete_admin" on public.orders
  for delete to authenticated
  using (public.is_admin());
