-- Замовлення зменшує наявність: коли товару лишається 0, у магазині його вже не можна покласти в кошик.
-- Рядки товарів блокуються, щоб два замовлення одночасно не забрали більше, ніж є.

create or replace function public.place_order(p_name text, p_phone text, p_email text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  new_order uuid;
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;
  if nullif(btrim(p_name), '') is null or nullif(btrim(p_phone), '') is null or nullif(btrim(p_email), '') is null then
    raise exception 'missing_contacts';
  end if;
  if not exists (select 1 from public.cart_items where user_id = uid) then
    raise exception 'empty_cart';
  end if;

  perform 1
  from public.products p
  where p.id in (select product_id from public.cart_items where user_id = uid)
  order by p.id
  for update;

  if exists (
    select 1
    from public.cart_items c
    join public.products p on p.id = c.product_id
    where c.user_id = uid and c.quantity > p.stock
  ) then
    raise exception 'out_of_stock';
  end if;

  insert into public.orders (user_id, customer_name, customer_phone, customer_email)
  values (uid, btrim(p_name), btrim(p_phone), btrim(p_email))
  returning id into new_order;

  insert into public.order_items
    (order_id, product_id, name, name_en, article, category, category_en, price, quantity, image_path)
  select new_order, p.id, p.name, p.name_en, p.article, p.category, p.category_en, p.price, c.quantity, p.image_path
  from public.cart_items c
  join public.products p on p.id = c.product_id
  where c.user_id = uid;

  update public.products p
  set stock = p.stock - c.quantity
  from public.cart_items c
  where c.user_id = uid and c.product_id = p.id;

  update public.orders
  set total = coalesce((select sum(price * quantity) from public.order_items where order_id = new_order), 0)
  where id = new_order;

  delete from public.cart_items where user_id = uid;
  return new_order;
end;
$$;
