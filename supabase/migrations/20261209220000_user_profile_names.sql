alter table public.users
  add column if not exists first_name varchar(80),
  add column if not exists last_name varchar(120);

do $$
declare
  updated_users integer;
begin
  update public.users u
  set
    first_name = names.first_name,
    last_name = names.last_name,
    display_name = names.first_name || ' ' || names.last_name,
    updated_at = now()
  from (
    values
      ('alessandrapborgess', 'Alessandra', 'Borges'),
      ('paullodf1', 'Paulo', 'Roberto'),
      ('rafaelnbsb', 'Rafael', 'Neto')
  ) as names(username, first_name, last_name)
  where lower(u.username) = names.username;

  get diagnostics updated_users = row_count;
  if updated_users <> 3 then
    raise exception 'Esperava atualizar 3 perfis de usuário, mas atualizei %', updated_users;
  end if;

  update auth.users au
  set raw_user_meta_data = coalesce(au.raw_user_meta_data, '{}'::jsonb)
    || jsonb_build_object(
      'first_name', u.first_name,
      'last_name', u.last_name,
      'display_name', u.display_name
    )
  from public.users u
  where au.id = u.id
    and lower(u.username) in (
      'alessandrapborgess',
      'paullodf1',
      'rafaelnbsb'
    );
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  invitation_token text := new.raw_user_meta_data->>'invite_token';
  first_name text := nullif(btrim(new.raw_user_meta_data->>'first_name'), '');
  last_name text := nullif(btrim(new.raw_user_meta_data->>'last_name'), '');
  display_name text;
begin
  if invitation_token is null or length(invitation_token) < 32 then
    raise exception 'É necessário um convite válido para criar uma conta';
  end if;
  if not exists (
    select 1
    from public.store_invitations
    where token_hash = encode(extensions.digest(invitation_token, 'sha256'::text), 'hex')
      and lower(email) = lower(new.email)
      and status = 'pending'
      and expires_at > now()
  ) then
    raise exception 'Convite inválido, expirado ou incompatível com este e-mail';
  end if;
  if first_name is null or last_name is null then
    raise exception 'Informe seu nome e sobrenome para criar a conta';
  end if;

  display_name := first_name || ' ' || last_name;
  insert into public.users (
    id, username, first_name, last_name, display_name, email
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    first_name,
    last_name,
    display_name,
    new.email
  )
  on conflict (id) do update
    set email = excluded.email, updated_at = now();
  return new;
end;
$$;

create or replace function public.ensure_current_user_setup()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  store_id uuid;
  user_email text;
  first_name text;
  last_name text;
  display_name text;
begin
  if auth.uid() is null then
    raise exception 'Usuário não autenticado';
  end if;

  select
    email,
    nullif(btrim(raw_user_meta_data->>'first_name'), ''),
    nullif(btrim(raw_user_meta_data->>'last_name'), '')
  into user_email, first_name, last_name
  from auth.users
  where id = auth.uid();

  display_name := coalesce(
    nullif(btrim(concat_ws(' ', first_name, last_name)), ''),
    split_part(coalesce(user_email, 'usuario'), '@', 1)
  );

  insert into public.users (
    id, username, first_name, last_name, display_name, email
  )
  values (
    auth.uid(),
    split_part(coalesce(user_email, 'usuario'), '@', 1),
    first_name,
    last_name,
    display_name,
    user_email
  )
  on conflict (id) do update
    set
      email = excluded.email,
      first_name = coalesce(public.users.first_name, excluded.first_name),
      last_name = coalesce(public.users.last_name, excluded.last_name),
      updated_at = now();

  select su.store_id into store_id
  from public.store_users su
  where su.user_id = auth.uid()
  limit 1;

  if store_id is not null then
    insert into public.store_settings (store_id)
    values (store_id)
    on conflict do nothing;
  end if;
  return store_id;
end;
$$;
