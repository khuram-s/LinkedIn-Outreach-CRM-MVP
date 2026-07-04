create extension if not exists "pgcrypto";

create type public.prospect_status as enum (
  'new',
  'connection_sent',
  'connected',
  'first_message_sent',
  'follow_up_due',
  'replied',
  'warm_lead',
  'meeting_booked',
  'not_interested',
  'closed'
);

create type public.prospect_priority as enum ('low', 'medium', 'high');
create type public.timeline_entry_type as enum (
  'connection_request',
  'message_sent',
  'reply_received',
  'follow_up',
  'note',
  'meeting_booked'
);
create type public.timeline_channel as enum ('linkedin', 'email', 'call', 'other');
create type public.task_status as enum ('open', 'done', 'cancelled');

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.linkedin_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  profile_url text,
  is_default boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.prospects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  linkedin_account_id uuid references public.linkedin_accounts (id) on delete set null,
  first_name text not null,
  last_name text not null,
  linkedin_url text not null,
  company text,
  title text,
  status public.prospect_status not null default 'new',
  source text,
  tags text[] not null default '{}',
  notes text,
  last_message_date date,
  next_follow_up_date date,
  priority public.prospect_priority,
  warmth_score integer,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists prospects_user_linkedin_url_idx on public.prospects (user_id, linkedin_url);

create table if not exists public.timeline_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  prospect_id uuid not null references public.prospects (id) on delete cascade,
  type public.timeline_entry_type not null,
  channel public.timeline_channel not null,
  content text,
  event_date timestamptz not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  prospect_id uuid references public.prospects (id) on delete cascade,
  title text not null,
  due_date date not null,
  status public.task_status not null default 'open',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists set_linkedin_accounts_updated_at on public.linkedin_accounts;
create trigger set_linkedin_accounts_updated_at
before update on public.linkedin_accounts
for each row execute function public.set_updated_at();

drop trigger if exists set_prospects_updated_at on public.prospects;
create trigger set_prospects_updated_at
before update on public.prospects
for each row execute function public.set_updated_at();

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.linkedin_accounts enable row level security;
alter table public.prospects enable row level security;
alter table public.timeline_entries enable row level security;
alter table public.tasks enable row level security;

create policy "profiles_select_own" on public.profiles
for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
for update using (auth.uid() = id);

create policy "profiles_insert_own" on public.profiles
for insert with check (auth.uid() = id);

create policy "linkedin_accounts_all_own" on public.linkedin_accounts
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "prospects_all_own" on public.prospects
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "timeline_entries_all_own" on public.timeline_entries
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "tasks_all_own" on public.tasks
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
