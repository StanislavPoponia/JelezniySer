-- Зберігати ім'я з форми реєстрації в profiles.full_name.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Заповнити ім'я тим, хто зареєструвався раніше. Уже заповнені профілі не змінюються.
update public.profiles p
set full_name = nullif(btrim(u.raw_user_meta_data ->> 'full_name'), '')
from auth.users u
where u.id = p.id
  and p.full_name is null
  and nullif(btrim(u.raw_user_meta_data ->> 'full_name'), '') is not null;
