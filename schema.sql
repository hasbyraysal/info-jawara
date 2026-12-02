-- INFO JAWARA: jalankan seluruh SQL ini di Supabase > SQL Editor.
create table if not exists public.articles (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 slug text not null unique,
 category text not null default 'Jepara',
 excerpt text,
 content text not null,
 image_url text,
 source_name text,
 source_url text,
 status text not null default 'draft' check (status in ('draft','published')),
 published_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.articles enable row level security;
drop policy if exists "Public can read published articles" on public.articles;
create policy "Public can read published articles" on public.articles
 for select using (status = 'published' or (auth.uid() is not null and (select auth.role()) = 'authenticated'));
drop policy if exists "Authenticated admins can insert articles" on public.articles;
create policy "Authenticated admins can insert articles" on public.articles
 for insert to authenticated with check (true);
drop policy if exists "Authenticated admins can update articles" on public.articles;
create policy "Authenticated admins can update articles" on public.articles
 for update to authenticated using (true) with check (true);
drop policy if exists "Authenticated admins can delete articles" on public.articles;
create policy "Authenticated admins can delete articles" on public.articles
 for delete to authenticated using (true);
-- Catatan: buat akun admin secara manual di Supabase Authentication > Users.
-- Jangan pernah menaruh service_role key di browser atau repository.
