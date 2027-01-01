-- Running Dinner – Migration 005
-- Einwilligung der Gäste festhalten, Umfragen durch Organisierende löschbar machen
-- Führe dieses SQL im Supabase SQL-Editor aus: Dashboard → SQL Editor → New Query
-- Voraussetzung: Migration 004

begin;

-- Zeitpunkt der Einwilligung (leer bei Anmeldungen von vor dieser Änderung)
alter table public.responses add column if not exists consent_at timestamptz;

-- Löscht eine Umfrage samt allen Anmeldungen, aber nur mit passendem Admin-Token
create or replace function public.delete_survey(sid text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_survey_admin(sid) then
    return false;
  end if;
  delete from public.responses where survey_id = sid;
  delete from public.surveys where id = sid;
  return true;
end;
$$;

revoke all on function public.delete_survey(text) from public;
grant execute on function public.delete_survey(text) to anon, authenticated;

commit;
