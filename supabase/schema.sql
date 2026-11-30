-- PACHAS GLOBAL PUBLISHERS
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  class_name text not null,
  subject text not null,
  price_tsh integer not null check (price_tsh > 0),
  storage_path text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id),
  customer_name text not null,
  customer_phone text not null,
  payment_reference text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  download_token_hash text,
  token_expires_at timestamptz,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.exams enable row level security;
alter table public.orders enable row level security;

-- Public can only see active exam catalogue; no public access to order data.
create policy "Public reads active exams" on public.exams
for select to anon, authenticated using (active = true);

create policy "Admins manage exams" on public.exams
for all to authenticated
using (exists(select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Admins read orders" on public.orders
for select to authenticated
using (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Admins update orders" on public.orders
for update to authenticated
using (exists(select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));

-- No public insert policy: orders are created only by the Edge Function using server privileges.
-- Private bucket for paid examination PDFs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('exam-pdfs', 'exam-pdfs', false, 10485760, array['application/pdf'])
on conflict (id) do update set public = false;


-- Admin-only upload/manage of PDFs in the private bucket.
create policy "Admins upload exam PDFs" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'exam-pdfs'
  and exists(select 1 from public.admin_users a where a.user_id = auth.uid())
);
create policy "Admins update exam PDFs" on storage.objects
for update to authenticated
using (
  bucket_id = 'exam-pdfs'
  and exists(select 1 from public.admin_users a where a.user_id = auth.uid())
)
with check (
  bucket_id = 'exam-pdfs'
  and exists(select 1 from public.admin_users a where a.user_id = auth.uid())
);
create policy "Admins delete exam PDFs" on storage.objects
for delete to authenticated
using (
  bucket_id = 'exam-pdfs'
  and exists(select 1 from public.admin_users a where a.user_id = auth.uid())
);
