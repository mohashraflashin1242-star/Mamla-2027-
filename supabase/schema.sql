-- MAMLA starter schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  price_egp numeric(10,2) not null check (price_egp >= 0),
  image_url text,
  category text,
  sizes text[] default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  email text not null,
  phone text not null,
  address text not null,
  items jsonb not null,
  total_egp numeric(10,2) not null check (total_egp >= 0),
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.orders enable row level security;

create policy "Public can view active products" on public.products
for select using (is_active = true);

-- Orders remain inaccessible from browser clients until secure checkout
-- and authenticated admin policies are implemented.
