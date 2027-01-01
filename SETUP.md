# Setup-Anleitung: Running Dinner Generator

## 1. Supabase-Projekt

Du hast bereits ein Supabase-Projekt. Die Zugangsdaten sind in `.env.local` eingetragen.

---

## 2. Datenbank-Schema ausführen

1. Öffne dein Supabase-Dashboard: https://supabase.com/dashboard
2. Wähle dein Projekt aus
3. Klicke links auf **SQL Editor** → **New Query**
4. Kopiere den gesamten Inhalt aus `supabase-schema.sql` hinein
5. Klicke auf **Run** (▶️)
6. Führe danach die Dateien `supabase-migration-001.sql` bis `supabase-migration-006.sql` nacheinander genauso aus.
   Migration 004 schützt die Verwaltungslinks und ist Pflicht.
7. Prüfe, dass die Tabellen `surveys` und `responses` angelegt wurden:
   **Table Editor** → du siehst beide Tabellen

---

## 3. Umgebungsvariablen in Vercel eintragen

Damit das deployete Projekt auf Supabase zugreifen kann:

1. Öffne https://vercel.com/dashboard
2. Klicke auf dein Projekt **running-dinner**
3. Gehe zu **Settings** → **Environment Variables**
4. Füge folgende Variablen hinzu (für alle Environments: Production, Preview, Development):

| Name | Wert |
|------|------|
| `VITE_SUPABASE_URL` | `https://ynhyjwenzfkghuvmznfc.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `sb_publishable_DX87MftPAbZqD0QwQcPdFg_-Q6g0JPc` |
| `VITE_IMPRESSUM_STRASSE` | deine Straße und Hausnummer |
| `VITE_IMPRESSUM_ORT` | deine PLZ und dein Ort |
| `VITE_IMPRESSUM_TELEFON` | deine Telefonnummer (optional) |

   Die Impressum-Angaben erscheinen auf `/impressum`. Trage sie nur hier ein, nicht im Code, denn das Repository ist öffentlich.

5. Klicke **Save**
6. Gehe zu **Deployments** → klicke auf das neueste Deployment → **Redeploy**
   (damit die neuen ENV-Variablen wirksam werden)

---

## 4. Supabase – Row Level Security prüfen

Nach dem Schema-Import sollte RLS aktiv sein. Zur Kontrolle:

1. **Table Editor** → Tabelle `responses` anklicken
2. Oben rechts: **RLS enabled** muss grün angezeigt werden
3. Klicke auf **Policies** → du siehst:
   - `Jeder kann Antworten einreichen` (INSERT)
   - `Nur Admin kann Antworten lesen` (SELECT)

Falls RLS nicht aktiv ist:
```sql
alter table surveys   enable row level security;
alter table responses enable row level security;
```

---

## 5. Lokal entwickeln

```bash
cd app
npm install
npm run dev
```

Die App läuft dann auf http://localhost:5173

---

## 6. Flows testen

### Dinner anlegen (Organisator)
1. Öffne die Startseite `/` und klicke **„Dinner anlegen“**
2. Trage das Datum ein → du landest auf der Verwaltungsseite `/admin/[surveyId]?token=[adminToken]`
3. Kopiere dort den **Link für Gäste** und sichere dir den **Verwaltungslink**

### Anmelden (Gäste)
1. Öffne den Link für Gäste `/survey/[surveyId]`
2. Fülle das Formular aus → **Verbindlich anmelden**
3. Die Bestätigung mit Zusammenfassung erscheint

### Plan erstellen (Organisator)
1. Klicke auf der Verwaltungsseite **„Plan erstellen“** (ab 3 Anmeldungen)
2. Prüfe die Angaben → Plan anpassen → Nachrichten verschicken

---

## 7. Produktions-Domain anpassen (optional)

Im Vercel Dashboard unter **Settings → Domains** kannst du:
- `running-dinner.vercel.app` als Alias setzen (falls noch nicht aktiv)
- Eine eigene Domain wie `running-dinner.de` hinzufügen

---

## Technologie-Stack

| Layer | Technologie |
|-------|------------|
| Frontend | React + Vite |
| Styling | Tailwind CSS v4 |
| Routing | React Router v6 |
| Datenbank | Supabase (PostgreSQL + RLS) |
| Karte | Leaflet.js + OpenStreetMap |
| PDF-Export | jsPDF + html2canvas |
| DOCX-Export | docx + file-saver |
| Hosting | Vercel |
