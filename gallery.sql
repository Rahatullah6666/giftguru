create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  created_at timestamptz not null default now()
);
alter table public.product_images enable row level security;
create policy "Anyone can view product photos" on public.product_images
  for select using (true);
create policy "Admin manages product photos" on public.product_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.product_images to anon, authenticated;
grant insert, delete on public.product_images to authenticated;
