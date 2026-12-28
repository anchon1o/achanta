-- Achanta · modo en liña · proxecto Supabase "xogos" · prefixo ach_
-- Xa está aplicado. As ordes e as cartas (columna segredo) nunca saen da base de datos.
create table if not exists public.ach_salas(
  id text primary key,
  rev int not null default 1,
  estado jsonb not null,
  segredo jsonb not null,
  limite timestamptz,
  creada timestamptz not null default now(),
  actualizada timestamptz not null default now()
);
comment on table public.ach_salas is 'Achanta: salas do modo en liña. Só escribe a Edge Function achanta.';
create index if not exists ach_salas_actualizada_idx on public.ach_salas(actualizada);
alter table public.ach_salas enable row level security;
revoke all on public.ach_salas from anon, authenticated;

-- O único que pode ler a web: a parte pública dunha sala, sabendo o seu código
create or replace function public.ach_ver(p_id text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('rev', rev, 'estado', estado, 'limite', limite, 'agora', now())
  from public.ach_salas where id = upper(p_id)
$$;
revoke all on function public.ach_ver(text) from public;
grant execute on function public.ach_ver(text) to anon, authenticated;
