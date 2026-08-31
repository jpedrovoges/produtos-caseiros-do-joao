-- Produtos Caseiros do João — schema inicial
create extension if not exists "pgcrypto";

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  unit text not null default 'unidade',
  price numeric(10,2) not null default 0,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  address text,
  neighborhood text,
  lat double precision,
  lng double precision,
  notes text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create sequence if not exists order_number_seq start 1;

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number integer not null default nextval('order_number_seq'),
  customer_id uuid not null references customers(id) on delete cascade,
  order_date date not null,
  status text not null default 'pendente' check (status in ('pendente','entregue','cancelado')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, order_date)
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id) on delete restrict,
  quantity numeric(10,2) not null default 0,
  unit_price numeric(10,2) not null default 0,
  type text not null default 'venda' check (type in ('venda','troca')),
  observacao text,
  unique (order_id, product_id)
);

create index if not exists idx_orders_date on orders(order_date);
create index if not exists idx_order_items_order on order_items(order_id);
create index if not exists idx_order_items_product on order_items(product_id);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_orders_updated_at on orders;
create trigger trg_orders_updated_at
  before update on orders
  for each row execute function set_updated_at();

-- Row Level Security: qualquer usuário autenticado (as 3 pessoas da equipe) pode ler/escrever tudo.
alter table products enable row level security;
alter table customers enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

drop policy if exists "authenticated_all_products" on products;
create policy "authenticated_all_products" on products
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "authenticated_all_customers" on customers;
create policy "authenticated_all_customers" on customers
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "authenticated_all_orders" on orders;
create policy "authenticated_all_orders" on orders
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "authenticated_all_order_items" on order_items;
create policy "authenticated_all_order_items" on order_items
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
