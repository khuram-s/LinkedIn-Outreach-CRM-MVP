create type public.task_type as enum ('custom', 'next_follow_up');

alter table public.tasks
add column task_type public.task_type;

update public.tasks
set task_type = case
  when title = 'Next follow-up' then 'next_follow_up'::public.task_type
  else 'custom'::public.task_type
end
where task_type is null;

alter table public.tasks
alter column task_type set not null,
alter column task_type set default 'custom';

drop index if exists public.tasks_open_follow_up_per_prospect_idx;

create unique index if not exists tasks_open_follow_up_per_prospect_idx
on public.tasks (user_id, prospect_id)
where task_type = 'next_follow_up' and status = 'open' and prospect_id is not null;
