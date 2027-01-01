/**
 * Zwischenstand des Generators im Browser (localStorage).
 * Der Plan enthält gegenseitige Verweise (Team ↔ Tisch). Gespeichert werden deshalb nur
 * die Tische als Listen von Team-IDs; beim Laden wird der Plan daraus wieder aufgebaut.
 */
const KEY = 'running-dinner-draft'
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000
const COURSES = ['starter', 'main', 'dessert']

function packPlan(plan) {
  if (!plan) return null
  const { teams, groups, ...rest } = plan
  const tables = {}
  for (const course of COURSES) {
    tables[course] = (groups[course] || []).map(g => [g.host.id, ...g.guests.map(t => t.id)])
  }
  const hostCourses = Object.fromEntries(teams.map(t => [t.id, t.hostCourse]))
  return { ...rest, tables, hostCourses }
}

function unpackPlan(packed, teams) {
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

export function saveDraft({ step, teams, config, plan, startId, surveyId }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), startId, surveyId, step, teams, config, plan: packPlan(plan) }))
  } catch { /* Speicher voll oder gesperrt: dann eben ohne Zwischenstand */ }
}

export function loadDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(KEY))
    if (!draft?.teams?.length) return null
    if (Date.now() - draft.savedAt > MAX_AGE_MS) { clearDraft(); return null }
    return { ...draft, plan: unpackPlan(draft.plan, draft.teams) }
  } catch {
    clearDraft()
    return null
  }
}

export function clearDraft() {
  try { localStorage.removeItem(KEY) } catch { /* ignorieren */ }
}
