-- Daily scheduled lessons and progress tracker per child.
-- Run this in the Supabase SQL Editor after 0002_children.sql.

create table if not exists public.child_lessons (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children (id) on delete cascade,
  parent_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_date date not null,
  subject text not null default 'other',
  title text not null check (char_length(title) between 1 and 140),
  notes text,
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists child_lessons_child_date_idx
  on public.child_lessons (child_id, lesson_date);
create index if not exists child_lessons_parent_id_idx
  on public.child_lessons (parent_id);

grant select, insert, update, delete on table public.child_lessons to authenticated;

alter table public.child_lessons enable row level security;

drop policy if exists "Parents can view their children's lessons" on public.child_lessons;
create policy "Parents can view their children's lessons"
  on public.child_lessons for select
  using ((select auth.uid()) = parent_id);

drop policy if exists "Parents can add lessons for their children" on public.child_lessons;
create policy "Parents can add lessons for their children"
  on public.child_lessons for insert
  with check ((select auth.uid()) = parent_id);

drop policy if exists "Parents can update their children's lessons" on public.child_lessons;
create policy "Parents can update their children's lessons"
  on public.child_lessons for update
  using ((select auth.uid()) = parent_id)
  with check ((select auth.uid()) = parent_id);

drop policy if exists "Parents can delete their children's lessons" on public.child_lessons;
create policy "Parents can delete their children's lessons"
  on public.child_lessons for delete
  using ((select auth.uid()) = parent_id);

notify pgrst, 'reload schema';
