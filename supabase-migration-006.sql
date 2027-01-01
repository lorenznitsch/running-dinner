-- Running Dinner – Migration 006
-- Anmeldungen bearbeiten und entfernen, Anmeldung schließen, alle Eckdaten schon beim Anlegen
-- Führe dieses SQL im Supabase SQL-Editor aus: Dashboard → SQL Editor → New Query
-- Voraussetzung: Migrationen 004 und 005. Funktioniert mit der alten und der neuen Version der Website.

begin;

-- ─── Neue Felder ─────────────────────────────────────────────────────────────

alter table public.surveys add column if not exists time_main        text;
alter table public.surveys add column if not exists time_dessert     text;
alter table public.surveys add column if not exists dessert_mode     text;
alter table public.surveys add column if not exists dessert_address  text;
alter table public.surveys add column if not exists dessert_doorbell text;
alter table public.surveys add column if not exists contact          text;
alter table public.surveys add column if not exists closed           boolean not null default false;

-- Gänge, die ein Team nicht kochen kann, z.B. 'main' oder 'starter,main'
alter table public.responses add column if not exists cannot_cook text;

-- ─── Ein Dinner über seine ID lesen ──────────────────────────────────────────
-- Die neuen Spalten sind nicht direkt lesbar. Sonst könnte jeder die Kontaktdaten
-- aller Dinner auflisten. Die Nachspeise-Adresse sieht nur, wer den Verwaltungslink hat.

-- Offen: nicht geschlossen und der Termin ist noch nicht vorbei
create or replace function public.survey_is_open(sid text)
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
      and not s.closed
      and (s.event_date is null
           or s.event_date >= to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD'))
  );
$$;

create or replace function public.get_survey(sid text)
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object(
    'id', s.id,
    'event_name', s.event_name,
    'event_date', s.event_date,
    'time_starter', s.time_starter,
    'time_main', s.time_main,
    'time_dessert', s.time_dessert,
    'dessert_mode', s.dessert_mode,
    'contact', s.contact,
    'closed', s.closed,
    'is_open', public.survey_is_open(s.id),
    'created_at', s.created_at,
    'dessert_address',  case when public.is_survey_admin(s.id) then s.dessert_address end,
    'dessert_doorbell', case when public.is_survey_admin(s.id) then s.dessert_doorbell end
  )
  from public.surveys s
  where s.id = sid;
$$;

revoke all on function public.survey_is_open(text) from public;
revoke all on function public.get_survey(text) from public;
grant execute on function public.survey_is_open(text) to anon, authenticated;
grant execute on function public.get_survey(text) to anon, authenticated;

-- ─── Dinner ändern: nur mit Admin-Token, nie ID oder Token selbst ────────────

revoke update on public.surveys from anon, authenticated;
grant update (event_name, event_date, time_starter, time_main, time_dessert,
              dessert_mode, dessert_address, dessert_doorbell, contact, closed)
  on public.surveys to anon, authenticated;

drop policy if exists "Nur Admin kann Dinner ändern" on public.surveys;
create policy "Nur Admin kann Dinner ändern"
  on public.surveys for update
  using (public.is_survey_admin(id))
  with check (public.is_survey_admin(id));

-- ─── Anmeldungen ändern und entfernen: nur mit Admin-Token ───────────────────

grant update, delete on public.responses to anon, authenticated;

drop policy if exists "Nur Admin kann Anmeldungen ändern" on public.responses;
create policy "Nur Admin kann Anmeldungen ändern"
  on public.responses for update
  using (public.is_survey_admin(survey_id))
  with check (public.is_survey_admin(survey_id));

drop policy if exists "Nur Admin kann Anmeldungen entfernen" on public.responses;
create policy "Nur Admin kann Anmeldungen entfernen"
  on public.responses for delete
  using (public.is_survey_admin(survey_id));

-- ─── Keine Anmeldungen mehr, wenn geschlossen oder vorbei ────────────────────

drop policy if exists "Anmelden nur solange offen" on public.responses;
create policy "Anmelden nur solange offen"
  on public.responses as restrictive for insert
  with check (public.survey_is_open(survey_id));

commit;

-- Neue Spalten und Funktionen sofort für die Website verfügbar machen
notify pgrst, 'reload schema';
