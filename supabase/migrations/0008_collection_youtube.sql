-- Відео з YouTube у колекції: media_type = 'youtube', а в media_path зберігаємо ID відео.
alter table public.collection_items
  drop constraint if exists collection_items_media_type_check;

alter table public.collection_items
  add constraint collection_items_media_type_check
  check (media_type in ('image', 'video', 'youtube'));
