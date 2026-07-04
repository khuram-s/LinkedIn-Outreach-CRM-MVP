update public.prospects
set status = 'first_message_sent'
where status = 'follow_up_due';

alter type public.prospect_status rename to prospect_status_old;

create type public.prospect_status as enum (
  'new',
  'connection_sent',
  'connected',
  'first_message_sent',
  'replied',
  'warm_lead',
  'meeting_booked',
  'not_interested',
  'closed'
);

alter table public.prospects
  alter column status drop default,
  alter column status type public.prospect_status
  using status::text::public.prospect_status,
  alter column status set default 'new';

drop type public.prospect_status_old;
