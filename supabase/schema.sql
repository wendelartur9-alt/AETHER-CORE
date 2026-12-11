-- AETHER: base segura de perfis.
-- Execute este arquivo no SQL Editor do Supabase.
-- O primeiro proprietário será promovido manualmente após confirmar o e-mail.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'user' check (role in ('user', 'owner')),
  created_at timestamptz not null default now()
);

create unique index if not exists profiles_single_owner
  on public.profiles (role)
  where role = 'owner';

create or replace function public.is_aether_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'owner'
  );
$$;

revoke all on function public.is_aether_owner() from public;
grant execute on function public.is_aether_owner() to authenticated;

alter table public.profiles enable row level security;

drop policy if exists "profiles_read_own_or_owner" on public.profiles;
create policy "profiles_read_own_or_owner"
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()) or (select public.is_aether_owner()));

-- Não há políticas de INSERT, UPDATE ou DELETE para usuários comuns.
-- A criação de perfil acontece somente pelo trigger seguro abaixo.

create or replace function public.handle_new_aether_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, coalesce(new.email, ''), 'user')
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_aether on auth.users;
create trigger on_auth_user_created_aether
  after insert on auth.users
  for each row execute procedure public.handle_new_aether_user();

-- Após criar sua conta e confirmar o e-mail, execute separadamente:
-- update public.profiles
-- set role = 'owner'
-- where id = (
--   select id from auth.users
--   where lower(email) = lower('wendelartur9@gmail.com')
--     and email_confirmed_at is not null
-- );
--
-- A restrição profiles_single_owner impede promover uma segunda conta.
