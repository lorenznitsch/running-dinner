/** Dinner und Anmeldungen: Lesen, Umwandeln und Abgleich mit dem Generator */
import { supabase } from './supabase'
import { joinNames, parseCourses } from '../utils/algorithm'

/** Funktion oder Spalte fehlt noch in der Datenbank (Migration 006 nicht ausgeführt) */
export const isMissingInDb = error => ['PGRST202', 'PGRST204', '42883', '42703'].includes(error?.code)

const today = () => new Date().toLocaleDateString('sv-SE') // YYYY-MM-DD in Ortszeit

/** @returns {Promise<object|null>} null, wenn es das Dinner nicht gibt. Wirft bei Verbindungsfehlern. */
export async function fetchSurvey(surveyId, adminToken) {
  let query = supabase.rpc('get_survey', { sid: surveyId })
  if (adminToken) query = query.setHeader('x-admin-token', adminToken)
  const { data, error } = await query
  if (!error) return data
  if (!isMissingInDb(error)) throw new Error(error.message)

  const old = await supabase.from('surveys')
    .select('id, event_name, event_date, time_starter, created_at').eq('id', surveyId).maybeSingle()
  if (old.error) throw new Error(old.error.message)
  return old.data && { ...old.data, closed: false, is_open: !old.data.event_date || old.data.event_date >= today() }
}

export async function fetchResponses(surveyId, adminToken) {
  const { data, error } = await supabase.from('responses').select('*')
    .eq('survey_id', surveyId)
    .order('submitted_at', { ascending: false })
    .setHeader('x-admin-token', adminToken)
  if (error) throw new Error(error.message)
  return data || []
}

/** '18:00 Uhr' oder '9.30' → '18:00' bzw. '09:30' */
export function toTime(text) {
  const m = String(text || '').match(/(\d{1,2})[:.](\d{2})/)
  return m ? `${m[1].padStart(2, '0')}:${m[2]}` : ''
}

/** Eckdaten des Dinners als Vorgaben für den Generator; Leeres wird weggelassen */
export function surveyToConfig(survey) {
  return Object.fromEntries(Object.entries({
    date: survey.event_date,
    timeStarter: toTime(survey.time_starter),
    timeMain: toTime(survey.time_main),
    timeDessert: toTime(survey.time_dessert),
    dessertMode: survey.dessert_mode,
    dessertAddress: survey.dessert_address,
    dessertDoorbell: survey.dessert_doorbell,
    contacts: survey.contact,
  }).filter(([, v]) => v))
}

/** Anmeldungen in Teams umwandeln. Bereits bekannte Teams behalten ihre Nummer. */
export function responsesToTeams(responses, known = []) {
  const ids = new Map(known.filter(t => t.responseId).map(t => [t.responseId, t.id]))
  let next = Math.max(0, ...known.map(t => t.id))
  return responses.map(r => ({
    id: ids.get(r.id) ?? ++next,
    responseId: r.id,
    names: joinNames(r.names, r.group_size === 3 ? r.name3 : ''),
    groupSize: r.group_size || 2,
    diet: r.diet || 'omnivor',
    allergies: r.allergies || '',
    address: r.address || '',
    address2: r.address2 || '',
    doorbell: r.doorbell || '',
    phone: r.phone1 || r.phone || '',
    phone2: r.phone2 || '',
    phone3: r.phone3 || '',
    email: r.email || '',
    email2: r.email2 || '',
    email3: r.email3 || '',
    notes: r.notes || '',
    cannotCook: parseCourses(r.cannot_cook),
  }))
}

const FIELDS = ['names', 'groupSize', 'diet', 'allergies', 'address', 'address2', 'doorbell', 'phone', 'phone2', 'phone3', 'email', 'email2', 'email3', 'notes']
const differs = (a, b) => FIELDS.some(f => (a[f] || '') !== (b[f] || ''))
  || (a.cannotCook || []).join() !== (b.cannotCook || []).join()

/** Was hat sich an den Anmeldungen geändert, seit der Plan begonnen wurde? */
export function compareTeams(before, now) {
  const old = new Map(before.map(t => [t.id, t]))
  const current = new Set(now.map(t => t.id))
  return {
    added: now.filter(t => !old.has(t.id)),
    removed: before.filter(t => !current.has(t.id)),
    changed: now.filter(t => old.has(t.id) && differs(old.get(t.id), t)),
  }
}
