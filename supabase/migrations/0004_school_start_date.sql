-- Store each child's chosen first day of school so the 180-day curriculum
-- generates automatically starting on that date.

alter table public.children
  add column if not exists school_start_date date not null default '2027-09-01';

notify pgrst, 'reload schema';
