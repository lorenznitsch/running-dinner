/**
 * ÖPNV-Verbindungen für Berlin & Brandenburg über v6.bvg.transport.rest
 * (kein Schlüssel nötig, Limit: 100 Anfragen pro Minute).
 * Es werden nur Koordinaten übertragen, keine Namen oder Adressen.
 */
const API = 'https://v6.bvg.transport.rest/journeys'
const PAUSE_MS = 700
const cache = new Map()

const samePlace = (a, b) => Math.abs(a.lat - b.lat) < 1e-5 && Math.abs(a.lng - b.lng) < 1e-5

/** Datum + Uhrzeit in Berliner Zeit, unabhängig von der Zeitzone des Browsers */
export function berlinTime(date, time) {
  const asUtc = new Date(`${date}T${time}:00Z`)
  const shown = new Date(`${asUtc.toLocaleString('sv-SE', { timeZone: 'Europe/Berlin' }).replace(' ', 'T')}Z`)
  return new Date(asUtc.getTime() - (shown.getTime() - asUtc.getTime()))
}

/**
 * Verbindung, die spätestens zu `arrival` am Ziel ist.
 * @returns {Promise<{durationMin: number, departure: string|null, lines: string[]}>}
 */
export async function fetchTransitLeg(from, to, arrival) {
  if (samePlace(from, to)) return { durationMin: 0, departure: null, lines: [] }

  const params = new URLSearchParams({
    'from.latitude': from.lat, 'from.longitude': from.lng, 'from.address': 'Start',
    'to.latitude': to.lat, 'to.longitude': to.lng, 'to.address': 'Ziel',
    arrival: arrival.toISOString(), results: '1', stopovers: 'false', remarks: 'false',
  })
  const url = `${API}?${params}`
  if (cache.has(url)) return cache.get(url)

  const res = await fetch(url)
  await new Promise(r => setTimeout(r, PAUSE_MS))
  if (!res.ok) throw new Error(`BVG ${res.status}`)
  const legs = (await res.json()).journeys?.[0]?.legs
  if (!legs?.length) throw new Error('Keine Verbindung gefunden')

  const start = legs[0].plannedDeparture || legs[0].departure
  const end = legs[legs.length - 1].plannedArrival || legs[legs.length - 1].arrival
  const result = {
    durationMin: Math.round((new Date(end) - new Date(start)) / 60000),
    departure: new Date(start).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }),
    lines: legs.filter(l => l.line).map(l => l.line.name),
  }
  cache.set(url, result)
  return result
}
