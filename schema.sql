-- =======================================================================
-- Harvest & Home — Supabase schema
-- Run this once in: Supabase dashboard -> SQL Editor -> New query -> Run
-- =======================================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------
-- 1. PROFILES — mirrors auth.users, adds a role (customer/admin)
-- ------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

-- Auto-create a profile row every time someone signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', new.email), 'customer');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper function so RLS policies can check "is this user an admin?"
-- without querying profiles recursively inside its own policy.
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer stable;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- ------------------------------------------------------------------
-- 2. VEGETABLES — the catalog, publicly readable, admin-writable
-- ------------------------------------------------------------------
create table public.vegetables (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price numeric(10, 2) not null,
  unit text not null default 'kg',
  image_url text,
  created_at timestamptz default now()
);

alter table public.vegetables enable row level security;

create policy "Anyone can view vegetables"
  on public.vegetables for select
  using (true);

create policy "Admins can insert vegetables"
  on public.vegetables for insert
  with check (public.is_admin());

create policy "Admins can update vegetables"
  on public.vegetables for update
  using (public.is_admin());

create policy "Admins can delete vegetables"
  on public.vegetables for delete
  using (public.is_admin());

-- ------------------------------------------------------------------
-- 3. ORDERS — a customer can only see/create their own, admins see all
-- ------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  total numeric(10, 2) not null,
  shipping_address text,
  payment_method text not null default 'Cash on Delivery' check (payment_method in ('Cash on Delivery', 'Card')),
  payment_status text not null default 'Pending' check (payment_status in ('Pending', 'Paid')),
  order_status text not null default 'Pending' check (order_status in ('Pending', 'Delivered')),
  created_at timestamptz default now()
);

alter table public.orders enable row level security;

create policy "Users can view their own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Users can create their own orders"
  on public.orders for insert
  with check (auth.uid() = user_id);

create policy "Admins can update orders"
  on public.orders for update
  using (public.is_admin());

-- ------------------------------------------------------------------
-- 4. ORDER ITEMS — line items per order
-- ------------------------------------------------------------------
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  vegetable_id uuid references public.vegetables(id),
  name text not null,
  price numeric(10, 2) not null,
  quantity int not null
);

alter table public.order_items enable row level security;

create policy "Users can view items from their own orders"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
      and (orders.user_id = auth.uid() or public.is_admin())
    )
  );

create policy "Users can insert items into their own orders"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
    )
  );

-- ------------------------------------------------------------------
-- MIGRATION — only run this if you already executed an earlier
-- version of this file that didn't have payment_method yet.
-- Skip it on a brand-new project (the column is already in the
-- CREATE TABLE above).
-- ------------------------------------------------------------------
-- alter table public.orders
--   add column if not exists payment_method text not null default 'Cash on Delivery'
--   check (payment_method in ('Cash on Delivery', 'Card'));

-- ------------------------------------------------------------------
-- 5. STORAGE — public bucket for vegetable photos, admin-only upload
-- ------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('vegetable-images', 'vegetable-images', true)
on conflict (id) do nothing;

create policy "Public read access to vegetable images"
  on storage.objects for select
  using (bucket_id = 'vegetable-images');

create policy "Admins can upload vegetable images"
  on storage.objects for insert
  with check (bucket_id = 'vegetable-images' and public.is_admin());

-- ------------------------------------------------------------------
-- 6. SEED DATA — optional starter catalog, safe to skip or edit
-- ------------------------------------------------------------------
insert into public.vegetables (name, category, price, unit) values
  ('Spinach', 'Leafy Greens', 1.20, 'bunch'),
  ('Kale', 'Leafy Greens', 1.80, 'bunch'),
  ('Lettuce', 'Leafy Greens', 1.00, 'head'),
  ('Carrot', 'Root Vegetables', 0.90, 'kg'),
  ('Potato', 'Root Vegetables', 0.70, 'kg'),
  ('Beetroot', 'Root Vegetables', 1.10, 'kg'),
  ('Tomato', 'Fruiting', 1.50, 'kg'),
  ('Bell Pepper', 'Fruiting', 2.00, 'kg'),
  ('Cucumber', 'Fruiting', 1.30, 'kg'),
  ('Broccoli', 'Fruiting', 2.30, 'head');

-- ------------------------------------------------------------------
-- 7. MAKE YOURSELF ADMIN
-- Sign up through the running app first with your own email, THEN
-- run this (swap in your email) to promote that account to admin:
--
--   update public.profiles set role = 'admin' where email = 'you@example.com';
-- ------------------------------------------------------------------
