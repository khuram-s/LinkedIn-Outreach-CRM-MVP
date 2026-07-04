create type public.timeline_origin as enum ('manual', 'quick_action', 'dashboard', 'task', 'system', 'import');

alter table public.timeline_entries
add column origin public.timeline_origin;

update public.timeline_entries
set origin = 'manual'::public.timeline_origin
where origin is null;

alter table public.timeline_entries
alter column origin set not null,
alter column origin set default 'manual';
