begin;

alter table public.reminders
  add column if not exists completed boolean default false,
  add column if not exists category text,
  add column if not exists priority text,
  add column if not exists latitude double precision,
  add column if not exists longitude double precision,
  add column if not exists radius integer,
  add column if not exists recurring_type text,
  add column if not exists last_triggered timestamp with time zone,
  add column if not exists created_by uuid,
  add column if not exists created_at timestamp with time zone default now(),
  add column if not exists updated_at timestamp with time zone default now();

update public.reminders
set
  completed = coalesce(completed, false),
  category = coalesce(nullif(category, ''), 'general'),
  priority = coalesce(nullif(priority, ''), 'medium'),
  radius = coalesce(radius, 150),
  recurring_type = coalesce(nullif(recurring_type, ''), 'none'),
  updated_at = coalesce(updated_at, now()),
  created_at = coalesce(created_at, now());

alter table public.reminders
  alter column completed set default false,
  alter column category set default 'general',
  alter column priority set default 'medium',
  alter column radius set default 150,
  alter column recurring_type set default 'none',
  alter column updated_at set default now(),
  alter column completed set not null;

alter table public.reminders
  drop constraint if exists reminders_radius_positive,
  add constraint reminders_radius_positive check (radius is null or radius > 0);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists reminders_set_updated_at on public.reminders;

create trigger reminders_set_updated_at
before update on public.reminders
for each row
execute function public.set_updated_at();

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  reminder_id bigint references public.reminders(id) on delete set null,
  category text not null check (category in ('Reminder Due', 'Location Triggered', 'Overdue Reminder', 'AI Suggestion')),
  title text not null,
  body text not null,
  read boolean not null default false,
  created_at timestamp with time zone not null default now()
);

create index if not exists reminders_completed_idx on public.reminders (completed);
create index if not exists reminders_date_idx on public.reminders (reminder_date);
create index if not exists reminders_category_idx on public.reminders (category);
create index if not exists reminders_priority_idx on public.reminders (priority);
create index if not exists reminders_location_idx on public.reminders (latitude, longitude);
create index if not exists notifications_created_at_idx on public.notifications (created_at desc);

commit;
