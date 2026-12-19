-- Escribiendo con tiza: esquema de la base de datos.
-- Pégalo entero en Supabase → SQL Editor → Run. Se puede ejecutar más de una vez.

-- ── Quién puede escribir ────────────────────────────────────────────────────
-- Solo las cuentas apuntadas aquí pueden crear, editar o borrar artículos y
-- subir fotos. Aunque alguien lograra registrarse, sin estar en esta tabla no
-- puede tocar nada.
create table if not exists public.autores (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.autores enable row level security;

drop policy if exists "Cada cual ve si es autora" on public.autores;
create policy "Cada cual ve si es autora" on public.autores
  for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.es_autora()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.autores where user_id = (select auth.uid()));
$$;

grant select on public.autores to authenticated;
grant execute on function public.es_autora() to anon, authenticated;

-- ── Artículos ───────────────────────────────────────────────────────────────
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null default '',
  description text not null default '',
  content text not null default '',
  tags text[] not null default '{}',
  minutes integer not null default 1,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  author_id uuid default auth.uid() references auth.users (id) on delete set null
);

create index if not exists posts_publicados_idx on public.posts (published_at desc) where published;

alter table public.posts enable row level security;

-- Permisos de tabla. Los proyectos nuevos de Supabase ya no los conceden solos;
-- sin ellos, la API responde "permission denied for table posts". Quién puede
-- hacer qué con cada fila lo siguen decidiendo las políticas de abajo.
grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;

drop policy if exists "Cualquiera lee lo publicado" on public.posts;
create policy "Cualquiera lee lo publicado" on public.posts
  for select to anon, authenticated
  using (published);

drop policy if exists "La autora lo ve todo" on public.posts;
create policy "La autora lo ve todo" on public.posts
  for select to authenticated
  using ((select public.es_autora()));

drop policy if exists "La autora crea" on public.posts;
create policy "La autora crea" on public.posts
  for insert to authenticated
  with check ((select public.es_autora()));

drop policy if exists "La autora edita" on public.posts;
create policy "La autora edita" on public.posts
  for update to authenticated
  using ((select public.es_autora()))
  with check ((select public.es_autora()));

drop policy if exists "La autora borra" on public.posts;
create policy "La autora borra" on public.posts
  for delete to authenticated
  using ((select public.es_autora()));

-- ── Páginas sueltas (de momento, solo «Sobre mí») ───────────────────────────
create table if not exists public.pages (
  slug text primary key,
  title text not null default '',
  content text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.pages enable row level security;

grant select on public.pages to anon;
grant select, insert, update on public.pages to authenticated;

drop policy if exists "Cualquiera lee las páginas" on public.pages;
create policy "Cualquiera lee las páginas" on public.pages
  for select to anon, authenticated
  using (true);

drop policy if exists "La autora crea páginas" on public.pages;
create policy "La autora crea páginas" on public.pages
  for insert to authenticated
  with check ((select public.es_autora()));

drop policy if exists "La autora edita páginas" on public.pages;
create policy "La autora edita páginas" on public.pages
  for update to authenticated
  using ((select public.es_autora()))
  with check ((select public.es_autora()));

-- ── Fotos ───────────────────────────────────────────────────────────────────
-- Cubo público (las fotos se ven en el blog), 5 MB por foto, solo imágenes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('imagenes', 'imagenes', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "La autora sube fotos" on storage.objects;
create policy "La autora sube fotos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'imagenes' and (select public.es_autora()));

drop policy if exists "La autora borra fotos" on storage.objects;
create policy "La autora borra fotos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'imagenes' and (select public.es_autora()));
