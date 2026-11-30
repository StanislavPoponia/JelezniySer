-- Ціна товару (необов'язкова, у гривнях) і кошик залогіненого користувача.

alter table public.products
  add column if not exists price numeric(10, 2) check (price > 0);

create table if not exists public.cart_items (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity   integer not null default 1 check (quantity between 1 and 99),
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create index if not exists cart_items_product_id_idx on public.cart_items (product_id);

alter table public.cart_items enable row level security;

revoke all on public.cart_items from anon, authenticated;
grant select, insert, delete on public.cart_items to authenticated;
grant update (quantity) on public.cart_items to authenticated;

-- Кожен бачить і змінює лише свій кошик.
drop policy if exists "cart_select_own" on public.cart_items;
create policy "cart_select_own" on public.cart_items
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "cart_insert_own" on public.cart_items;
create policy "cart_insert_own" on public.cart_items
  for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "cart_update_own" on public.cart_items;
create policy "cart_update_own" on public.cart_items
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "cart_delete_own" on public.cart_items;
create policy "cart_delete_own" on public.cart_items
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- «Додати в кошик»: новий товар з'являється з кількістю 1, наявний — збільшується.
-- security invoker: діють права й політики того, хто викликає.
create or replace function public.add_to_cart(p_product_id uuid)
returns integer
language sql
security invoker
set search_path = public
as $$
  insert into public.cart_items as c (product_id)
  values (p_product_id)
  on conflict (user_id, product_id)
  do update set quantity = least(c.quantity + 1, 99)
  returning c.quantity;
$$;

revoke execute on function public.add_to_cart(uuid) from public, anon;
grant execute on function public.add_to_cart(uuid) to authenticated;
