alter table public.sales
  drop constraint if exists sales_maintenance_order_id_fkey;

alter table public.sales
  add constraint sales_maintenance_order_id_fkey
  foreign key (maintenance_order_id)
  references public.maintenance_orders(id)
  on delete set null;
