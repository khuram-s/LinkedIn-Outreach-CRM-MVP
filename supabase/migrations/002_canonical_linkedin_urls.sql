create or replace function public.canonicalize_linkedin_url(raw_url text)
returns text
language plpgsql
immutable
strict
set search_path = ''
as $$
declare
  normalized text;
  slash_position integer;
  hostname text;
  pathname text;
begin
  normalized := btrim(raw_url);

  if normalized = '' then
    return normalized;
  end if;

  normalized := regexp_replace(normalized, '^https?://', '', 'i');
  normalized := regexp_replace(normalized, '^www\.', '', 'i');
  normalized := regexp_replace(normalized, '[?#].*$', '');
  normalized := regexp_replace(normalized, '/+$', '');
  slash_position := strpos(normalized, '/');

  if slash_position > 0 then
    hostname := lower(substr(normalized, 1, slash_position - 1));
    pathname := substr(normalized, slash_position);
  else
    hostname := lower(normalized);
    pathname := '';
  end if;

  return 'https://' || hostname || pathname;
end;
$$;

create or replace function public.normalize_prospect_linkedin_url()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.linkedin_url := public.canonicalize_linkedin_url(new.linkedin_url);
  return new;
end;
$$;

drop trigger if exists normalize_prospect_linkedin_url on public.prospects;
create trigger normalize_prospect_linkedin_url
before insert or update of linkedin_url on public.prospects
for each row execute function public.normalize_prospect_linkedin_url();

drop index if exists public.prospects_user_linkedin_url_idx;

update public.prospects
set linkedin_url = public.canonicalize_linkedin_url(linkedin_url);

create unique index prospects_user_linkedin_url_idx
on public.prospects (user_id, linkedin_url);
