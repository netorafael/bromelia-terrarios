do $$ begin
  create type public.maintenance_status as enum (
    'received',
    'awaiting_approval',
    'in_maintenance',
    'ready_for_pickup',
    'delivered'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.maintenance_payment_status as enum ('pending', 'paid');
exception when duplicate_object then null; end $$;

create table if not exists public.maintenance_orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  code varchar(30) not null,
  customer_name varchar(160) not null,
  phone varchar(30) not null,
  terrarium varchar(160) not null,
  services text[] not null default '{}',
  received_date date not null default current_date,
  due_date date not null,
  amount numeric(12,2) not null default 0 check (amount >= 0),
  status public.maintenance_status not null default 'received',
  payment_status public.maintenance_payment_status not null default 'pending',
  payment_method public.payment_method,
  notes text,
  image_url text,
  created_by uuid not null references public.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, code)
);

create index if not exists maintenance_orders_store_status_idx
  on public.maintenance_orders(store_id, status, due_date);

drop trigger if exists maintenance_orders_updated_at on public.maintenance_orders;
create trigger maintenance_orders_updated_at
before update on public.maintenance_orders
for each row execute function public.set_updated_at();

alter table public.maintenance_orders enable row level security;

drop policy if exists "members select maintenance orders" on public.maintenance_orders;
create policy "members select maintenance orders"
on public.maintenance_orders for select
using (public.is_store_member(store_id));

drop policy if exists "members insert maintenance orders" on public.maintenance_orders;
create policy "members insert maintenance orders"
on public.maintenance_orders for insert
with check (public.is_store_member(store_id) and created_by = auth.uid());

drop policy if exists "members update maintenance orders" on public.maintenance_orders;
create policy "members update maintenance orders"
on public.maintenance_orders for update
using (public.is_store_member(store_id))
with check (public.is_store_member(store_id));

drop policy if exists "admins delete maintenance orders" on public.maintenance_orders;
create policy "admins delete maintenance orders"
on public.maintenance_orders for delete
using (public.is_store_admin(store_id));

grant select, insert, update on public.maintenance_orders to authenticated;
