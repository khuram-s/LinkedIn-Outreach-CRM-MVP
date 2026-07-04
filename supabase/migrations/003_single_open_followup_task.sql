drop index if exists public.tasks_open_follow_up_per_prospect_idx;

create unique index if not exists tasks_open_follow_up_per_prospect_idx
on public.tasks (user_id, prospect_id)
where title = 'Next follow-up' and status = 'open' and prospect_id is not null;
