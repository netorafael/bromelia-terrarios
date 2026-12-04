alter table public.sales
  add column if not exists origin varchar(20) not null default 'product'
    check (origin in ('product', 'maintenance', 'mixed')),
  add column if not exists maintenance_order_id uuid references public.maintenance_orders(id);

alter table public.sale_items
  alter column product_id drop not null;

create or replace function public.record_maintenance_payment(
  p_maintenance_order_id uuid,
  p_payment_method public.payment_method
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  maintenance_row record;
  sale_id uuid;
begin
  if current_user_id is null then
    raise exception 'Usuário não autenticado';
  end if;

  select *
    into maintenance_row
    from public.maintenance_orders
   where id = p_maintenance_order_id
   for update;

  if not found or not public.is_store_member(maintenance_row.store_id) then
    raise exception 'Manutenção não encontrada ou usuário não autorizado';
  end if;
  if maintenance_row.payment_status = 'paid' then
    raise exception 'Esta manutenção já foi paga';
  end if;

  insert into public.sales (
    store_id, status, subtotal, discount_percent, discount_amount, total,
    created_by, seller_id, seller_name, paid_at, origin, maintenance_order_id
  )
  values (
    maintenance_row.store_id, 'paid', maintenance_row.amount, 0, 0,
    maintenance_row.amount, current_user_id, current_user_id,
    coalesce((select display_name from public.users where id = current_user_id), 'Equipe'),
    now(), 'maintenance', maintenance_row.id
  )
  returning id into sale_id;

  insert into public.payments (sale_id, method, amount, status, paid_at)
  values (sale_id, p_payment_method, maintenance_row.amount, 'approved', now());

  update public.maintenance_orders
     set payment_status = 'paid',
         payment_method = p_payment_method,
         status = case when status = 'ready_for_pickup' then 'delivered' else status end,
         updated_at = now()
   where id = maintenance_row.id;

  return sale_id;
end;
$$;

revoke all on function public.record_maintenance_payment(uuid, public.payment_method) from public;
grant execute on function public.record_maintenance_payment(uuid, public.payment_method) to authenticated;
