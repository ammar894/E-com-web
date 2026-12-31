-- Everything here is reached only by the shop's server, using the secret key.
-- Row level security is on with no policies, so the public API key can read nothing.

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  description text not null default '',
  original_price integer check (original_price > 0),
  discounted_price integer check (discounted_price > 0),
  sizes text[] not null default '{}',
  images text[] not null check (cardinality(images) > 0),
  in_stock boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  check (original_price is not null or discounted_price is not null),
  check (discounted_price <= original_price)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1002) unique,
  created_at timestamptz not null default now(),
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  customer jsonb not null,
  lines jsonb not null,
  subtotal integer not null,
  delivery integer not null,
  total integer not null
);
create index orders_created_at on public.orders (created_at desc);

-- Always exactly one row.
create table public.settings (
  id boolean primary key default true check (id),
  store_name text not null default 'Zeenara',
  whatsapp text not null default '',
  delivery_fee integer not null default 250 check (delivery_fee >= 0),
  sale_active boolean not null default false,
  sale_title text not null default '',
  sale_text text not null default ''
);
insert into public.settings default values;

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.settings enable row level security;
revoke all on public.products, public.orders, public.settings from anon, authenticated;
grant select, insert, update, delete on public.products, public.orders, public.settings to service_role;

-- Product photos: anyone can view them, only the server can add or remove them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 5242880, array['image/webp']);
