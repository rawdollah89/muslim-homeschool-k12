-- Child profiles: each parent account can have many children.
-- Run this in the Supabase SQL Editor after 0001_profiles.sql.

create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  grade text not null check (
    grade in ('kindergarten', 'grade-1', 'grade-2', 'grade-3', 'grade-4', 'grade-5')
  ),
  birth_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists children_parent_id_idx on public.children (parent_id);

alter table public.children enable row level security;

create policy "Parents can view their children"
  on public.children for select
  using ((select auth.uid()) = parent_id);

create policy "Parents can add children"
  on public.children for insert
  with check ((select auth.uid()) = parent_id);

create policy "Parents can update their children"
  on public.children for update
  using ((select auth.uid()) = parent_id)
  with check ((select auth.uid()) = parent_id);

create policy "Parents can remove their children"
  on public.children for delete
  using ((select auth.uid()) = parent_id);
