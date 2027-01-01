/**
 * Zwischenstand des Generators im Browser (localStorage).
 * Der Plan enthält gegenseitige Verweise (Team ↔ Tisch). Gespeichert werden deshalb nur
 * die Tische als Listen von Team-IDs; beim Laden wird der Plan daraus wieder aufgebaut.
 */
const KEY = 'running-dinner-draft'
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000
const COURSES = ['starter', 'main', 'dessert']

export function packPlan(plan) {
  if (!plan) return null
  const { teams, groups, ...rest } = plan
  const tables = {}
  for (const course of COURSES) {
    tables[course] = (groups[course] || []).map(g => [g.host.id, ...g.guests.map(t => t.id)])
  }
  const hostCourses = Object.fromEntries(teams.map(t => [t.id, t.hostCourse]))
  return { ...rest, tables, hostCourses }
}

export function unpackPlan(packed, teams) {
  if (!packed) return null
  const { tables, hostCourses, ...rest } = packed
  const byId = {}
  for (const t of teams) {
    byId[t.id] = { ...t, hostCourse: hostCourses[t.id], groups: { starter: null, main: null, dessert: null } }
  }
  const groups = {}
  for (const course of COURSES) {
    groups[course] = tables[course].map(([hostId, ...guestIds]) => {
      const group = { host: byId[hostId], guests: guestIds.map(id => byId[id]), course }
      for (const id of [hostId, ...guestIds]) byId[id].groups[course] = group
      return group
    })
  }
  return { ...rest, teams: teams.map(t => byId[t.id]), groups }
}

/** Bis Version 1 gab es fünf Schritte, jetzt: 0 CSV-Import, 1 Angaben, 2 Plan, 3 Verschicken */
const VERSION = 2
const OLD_STEPS = { 1: 0, 2: 1, 3: 1, 4: 2, 5: 3 }

export function saveDraft({ step, teams, config, plan, startId, surveyId, adminToken, sent }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: VERSION, savedAt: Date.now(), startId, surveyId, adminToken, sent, step, teams, config, plan: packPlan(plan) }))
  } catch { /* Speicher voll oder gesperrt: dann eben ohne Zwischenstand */ }
}

export function loadDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(KEY))
    if (!draft?.teams?.length) return null
    if (Date.now() - draft.savedAt > MAX_AGE_MS) { clearDraft(); return null }
    const plan = unpackPlan(draft.plan, draft.teams)
    let step = draft.v === VERSION ? draft.step : OLD_STEPS[draft.step] ?? 1
    if (step === 0 || (step > 1 && !plan)) step = 1 // Teams sind schon geladen
    return { ...draft, step, plan }
  } catch {
    clearDraft()
    return null
  }
}

export function clearDraft() {
  try { localStorage.removeItem(KEY) } catch { /* ignorieren */ }
}
