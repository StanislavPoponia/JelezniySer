-- Замовлення: «Замовити» в кошику переносить товари кошика в замовлення й очищає кошик.
-- Дані товару копіюються в order_items, тому замовлення не змінюється, якщо товар потім змінять чи видалять.

create table if not exists public.orders (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  customer_name text,
  total         numeric(12, 2) not null default 0,
  created_at    timestamptz not null default now()
);

create index if not exists orders_user_id_idx on public.orders (user_id, created_at desc);

create table if not exists public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  name        text not null,
  name_en     text,
  article     text not null,
  category    text,
  category_en text,
  price       numeric(10, 2),
  quantity    integer not null check (quantity > 0),
  image_path  text
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Напряму записувати не можна: лише читати. Створює замовлення функція place_order.
revoke all on public.orders, public.order_items from anon, authenticated;
grant select on public.orders, public.order_items to authenticated;

drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own" on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "order_items_select_own" on public.order_items;
create policy "order_items_select_own" on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = (select auth.uid()) or public.is_admin())
    )
  );

create or replace function public.place_order()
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
  if not exists (select 1 from public.cart_items where user_id = uid) then
    raise exception 'empty_cart';
  end if;

  insert into public.orders (user_id, customer_name)
  values (
    uid,
    (select nullif(btrim(u.raw_user_meta_data ->> 'full_name'), '') from auth.users u where u.id = uid)
  )
  returning id into new_order;

  insert into public.order_items
    (order_id, product_id, name, name_en, article, category, category_en, price, quantity, image_path)
  select new_order, p.id, p.name, p.name_en, p.article, p.category, p.category_en, p.price, c.quantity, p.image_path
  from public.cart_items c
  join public.products p on p.id = c.product_id
  where c.user_id = uid;

  update public.orders
  set total = coalesce((select sum(price * quantity) from public.order_items where order_id = new_order), 0)
  where id = new_order;

  delete from public.cart_items where user_id = uid;
  return new_order;
end;
$$;

revoke execute on function public.place_order() from public, anon;
grant execute on function public.place_order() to authenticated;
