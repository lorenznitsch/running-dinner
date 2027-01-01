-- Running Dinner – Migration 004
-- Schließt eine Sicherheitslücke: Bisher konnte jeder die Admin-Tokens aller Umfragen lesen
-- und damit alle Anmeldungen abrufen.
-- Führe dieses SQL im Supabase SQL-Editor aus: Dashboard → SQL Editor → New Query
-- Funktioniert mit der alten und der neuen Version der Website.

begin;

-- Prüft den Admin-Token aus dem Header, ohne ihn lesbar zu machen
create or replace function public.is_survey_admin(sid text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.surveys s
    where s.id = sid
      and s.admin_token = (current_setting('request.headers', true)::json ->> 'x-admin-token')
  );
$$;

revoke all on function public.is_survey_admin(text) from public;
grant execute on function public.is_survey_admin(text) to anon, authenticated;

alter table public.surveys   enable row level security;
alter table public.responses enable row level security;

-- Anmeldungen: nur mit passendem Admin-Token lesbar
drop policy if exists "Nur Admin kann Antworten lesen" on public.responses;
create policy "Nur Admin kann Antworten lesen"
  on public.responses for select
  using (public.is_survey_admin(survey_id));

-- Umfragen: alle Spalten außer admin_token bleiben lesbar
revoke select on public.surveys from anon, authenticated;
grant select (id, event_name, event_date, time_starter, created_at)
  on public.surveys to anon, authenticated;

commit;
