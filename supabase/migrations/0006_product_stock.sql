-- Кількість товару в наявності. У кошик не можна покласти більше, ніж є. Потребує 0005.

alter table public.products
  add column if not exists stock integer check (stock >= 0);

-- Наявним товарам — по 2 шт. Далі поле обов'язкове.
update public.products set stock = 2 where stock is null;
alter table public.products alter column stock set not null;

-- Верхню межу тепер задає наявна кількість, а не число 99.
alter table public.cart_items drop constraint if exists cart_items_quantity_check;
alter table public.cart_items add constraint cart_items_quantity_check check (quantity >= 1);

create or replace function public.check_cart_stock()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  -- Зменшувати можна завжди, навіть якщо наявність тим часом стала меншою.
  if tg_op = 'UPDATE' then
    if new.quantity <= old.quantity then
      return new;
    end if;
  end if;

  if new.quantity > (select stock from public.products where id = new.product_id) then
    raise exception 'out_of_stock' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists cart_items_check_stock on public.cart_items;
create trigger cart_items_check_stock
  before insert or update of quantity on public.cart_items
  for each row execute function public.check_cart_stock();

create or replace function public.add_to_cart(p_product_id uuid)
returns integer
language sql
security invoker
set search_path = public
as $$
  insert into public.cart_items as c (product_id)
  values (p_product_id)
  on conflict (user_id, product_id)
  do update set quantity = c.quantity + 1
  returning c.quantity;
$$;
