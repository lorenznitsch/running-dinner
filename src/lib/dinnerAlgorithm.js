/**
 * dinnerAlgorithm.js
 * Pure functions for the Running Dinner plan generator.
 * Uses backtracking-based constraint satisfaction + Haversine distance optimisation.
 */

// ─── Geocoding ────────────────────────────────────────────────────────────────

/**
 * Geocode a single address via Nominatim (OpenStreetMap).
 * Returns { lat, lng } or null on failure.
 * @param {string} address
 * @returns {Promise<{lat: number, lng: number}|null>}
 */
async function geocodeSingle(address) {
  if (!address || !address.trim()) return null
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address.trim())}&limit=1`
  try {
    const res = await fetch(url, { headers: { 'Accept-Language': 'de' } })
    const data = await res.json()
    if (data && data[0]) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
  } catch { /* ignore network errors */ }
  return null
}

/**
 * Geocode all team addresses + the shared dessert address.
 * Rate-limited to 1 request per 1100 ms (Nominatim policy).
 *
 * @param {Array<{id: number|string, address: string}>} teams
 * @param {string} dessertAddress
 * @param {(done: number, total: number) => void} [onProgress]
 * @param {Object} [known]  bereits bekannte Orte: { [address]: {lat, lng} }
 * @returns {Promise<{ teamCoords: Object, dessertCoord: {lat:number,lng:number}|null }>}
 *   teamCoords: { [teamId]: {lat, lng} | null }
 */
export async function geocodeAddresses(teams, dessertAddress, onProgress, known = {}) {
  const clean = address => (address || '').trim()
  const addresses = [...new Set([...teams.map(t => clean(t.address)), clean(dessertAddress)])].filter(Boolean)
  const open = addresses.filter(a => !known[a])
  const coords = { ...known }
  for (const [i, address] of open.entries()) {
    onProgress?.(i, open.length)
    if (i > 0) await new Promise(r => setTimeout(r, 1100))
    coords[address] = await geocodeSingle(address)
  }

  const teamCoords = Object.fromEntries(teams.map(t => [t.id, coords[clean(t.address)] || null]))
  const dessertCoord = coords[clean(dessertAddress)] || null // leer bei verteilter Nachspeise → null

  return { teamCoords, dessertCoord }
}

// ─── Distance ─────────────────────────────────────────────────────────────────

/**
 * Great-circle distance between two coordinates (Haversine formula).
 * @param {{lat: number, lng: number}} a
 * @param {{lat: number, lng: number}} b
 * @returns {number} Distance in km
 */
export function haversineDistance(a, b) {
  if (!a || !b) return Infinity
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const sinDLat = Math.sin(dLat / 2)
  const sinDLng = Math.sin(dLng / 2)
  const x =
    sinDLat * sinDLat +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * sinDLng * sinDLng
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
}

/**
 * Build a pairwise distance matrix for all teams.
 * @param {Array<{id: number|string}>} teams
 * @param {Object} teamCoords  { [teamId]: {lat, lng} | null }
 * @returns {Object} { [teamId]: { [teamId]: number (km) } }
 */
export function buildDistanceMatrix(teams, teamCoords) {
  const matrix = {}
  for (const a of teams) {
    matrix[a.id] = {}
    for (const b of teams) {
      matrix[a.id][b.id] = haversineDistance(teamCoords[a.id], teamCoords[b.id])
    }
  }
  return matrix
}

// ─── Plan Assignment ──────────────────────────────────────────────────────────

const COURSES = ['starter', 'main', 'dessert']

// Kosten der Optimierung: ausgeschlossene Paare > Doppelbegegnungen > Wege/Ernährung
const COST_EXCLUDED  = 1e6
const COST_DUPLICATE = 1e3
const COST_DIET      = 1 // entspricht 1 km Umweg pro gemischtem Tisch

const pairKey = (a, b) => (String(a) < String(b) ? `${a}|${b}` : `${b}|${a}`)

function shuffle(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/** team.cannotCook: Gänge, die das Team nicht kochen kann */
export const canCook = (team, course) => !(team.cannotCook || []).includes(course)

/** Wie viele Teams kochen welchen Gang? */
function hostTargets(n, dessertMode) {
  const base = Math.floor(n / 3)
  if (dessertMode !== 'distributed') {
    // Gemeinsame Nachspeise: alle übrigen Teams bereiten Nachspeise vor. Bei 8 und 11 Teams
    // braucht es einen Tisch mehr, sonst lassen sich Doppelbegegnungen nicht vermeiden.
    const tables = n === 8 || n === 11 ? base + 1 : base
    return { starter: tables, main: tables, dessert: n - 2 * tables }
  }
  // Verteilte Nachspeise: so gleichmäßig wie möglich.
  const rest = n % 3
  return { starter: base, main: base + (rest === 2 ? 1 : 0), dessert: base + (rest >= 1 ? 1 : 0) }
}

function assignHostCourses(teams, hostOverrides, dessertDistances, dessertMode) {
  const map = { ...hostOverrides }
  const targets = hostTargets(teams.length, dessertMode)
  const counts = { starter: 0, main: 0, dessert: 0 }
  for (const course of Object.values(map)) counts[course]++

  let open = shuffle(teams.filter(t => !map[t.id]))
  let order = COURSES
  if (dessertMode !== 'distributed' && dessertDistances && Object.keys(dessertDistances).length > 0) {
    // Teams nah am gemeinsamen Nachspeise-Ort kochen die Hauptspeise, die nächsten die Vorspeise.
    const d = t => dessertDistances[t.id] ?? Number.MAX_VALUE
    open = open.sort((a, b) => d(a) - d(b))
    order = ['main', 'starter', 'dessert']
  }

  // Team unterbringen; ist ein Gang voll, darf ein anderes Team dafür den Gang wechseln.
  const movable = new Set(open.map(t => t.id))
  const place = (team, tried) => {
    for (const course of order) {
      if (tried.has(course) || !canCook(team, course)) continue
      if (counts[course] < targets[course]) { map[team.id] = course; counts[course]++; return true }
    }
    for (const course of order) {
      if (tried.has(course) || !canCook(team, course)) continue
      tried.add(course)
      for (const other of open.filter(t => movable.has(t.id) && map[t.id] === course)) {
        if (place(other, tried)) { map[team.id] = course; return true }
      }
    }
    return false
  }
  const unplaced = open.filter(team => !place(team, new Set()))
  // Nicht lösbar: trotzdem einteilen, der Plan weist darauf hin
  for (const team of unplaced) {
    const course = order.find(c => counts[c] < targets[c]) || 'dessert'
    map[team.id] = course
    counts[course]++
  }
  return map
}

/**
 * Assign teams to host courses and seat every team at exactly one table per course.
 * Tables are improved by random guest swaps (simulated annealing) so that, in this order,
 * excluded pairs never share a table, nobody meets twice, and routes stay short.
 *
 * @param {Array<{id: number|string, diet: string}>} teams
 * @param {Object|null} [distMatrix]        { [teamId]: { [teamId]: km } }
 * @param {Object} [hostOverrides]          { [teamId]: 'starter'|'main'|'dessert' }
 * @param {Object|null} [dessertDistances]  { [teamId]: km } to the shared dessert location
 * @param {'shared'|'distributed'} [dessertMode]
 * @param {Array<[id, id]>} [exclusions]    pairs of teams that must not share a table
 */
export function assignTeams(teams, distMatrix = null, hostOverrides = {}, dessertDistances = null, dessertMode = 'shared', exclusions = []) {
  const n = teams.length
  if (n < 3) throw new Error('Mindestens 3 Teams erforderlich')

  const activeCourses = dessertMode === 'distributed' ? COURSES : ['starter', 'main']
  const excluded = new Set(exclusions.map(([a, b]) => pairKey(a, b)))
  const byId = Object.fromEntries(teams.map(t => [t.id, t]))
  const km = (a, b) => {
    const d = distMatrix?.[a]?.[b]
    return Number.isFinite(d) ? d : 0
  }

  // tables: { [course]: [[hostId, guestId, …], …] }
  const evaluate = (tables) => {
    const met = new Map()
    const at = {}
    let excludedHits = 0
    let duplicates = 0
    let soft = 0
    for (const course of activeCourses) {
      for (const table of tables[course]) {
        let mixed = false
        for (let i = 0; i < table.length; i++) {
          ;(at[table[i]] ||= {})[course] = table[0]
          if (byId[table[i]].diet !== byId[table[0]].diet) mixed = true
          for (let j = i + 1; j < table.length; j++) {
            const key = pairKey(table[i], table[j])
            if (excluded.has(key)) excludedHits++
            const seen = met.get(key) || 0
            if (seen) duplicates++
            met.set(key, seen + 1)
          }
        }
        if (mixed) soft += COST_DIET
      }
    }
    for (const t of teams) {
      const { starter, main, dessert } = at[t.id]
      soft += km(starter, main)
      if (dessertMode === 'distributed') soft += km(main, dessert)
      else if (Number.isFinite(dessertDistances?.[main])) soft += dessertDistances[main]
    }
    return { excludedHits, duplicates, cost: excludedHits * COST_EXCLUDED + duplicates * COST_DUPLICATE + soft }
  }

  const ATTEMPTS = 6
  const STEPS = Math.min(12000, 1500 + n * 250)
  let best = null

  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const hostCourseMap = assignHostCourses(teams, hostOverrides, dessertDistances, dessertMode)
    const tables = {}
    for (const course of activeCourses) {
      const hosts = teams.filter(t => hostCourseMap[t.id] === course)
      if (hosts.length === 0) throw new Error('Jeder Gang braucht mindestens ein kochendes Team')
      tables[course] = shuffle(hosts).map(t => [t.id])
      // Gäste reihum verteilen: niemand bleibt übrig, Tische unterscheiden sich um höchstens 1 Team.
      shuffle(teams.filter(t => hostCourseMap[t.id] !== course))
        .forEach((t, i) => tables[course][i % hosts.length].push(t.id))
    }
    const swappable = activeCourses.filter(c => tables[c].length > 1)

    let current = evaluate(tables)
    let local = { ...current, tables: structuredClone(tables) }
    for (let step = 0; step < STEPS && swappable.length > 0; step++) {
      const list = tables[swappable[Math.floor(Math.random() * swappable.length)]]
      const a = Math.floor(Math.random() * list.length)
      const b = (a + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length
      if (list[a].length < 2 || list[b].length < 2) continue
      const i = 1 + Math.floor(Math.random() * (list[a].length - 1))
      const j = 1 + Math.floor(Math.random() * (list[b].length - 1))
      const swap = () => { [list[a][i], list[b][j]] = [list[b][j], list[a][i]] }
      swap()
      const next = evaluate(tables)
      const temperature = 3 * (1 - step / STEPS) + 0.01
      if (next.cost <= current.cost || Math.random() < Math.exp((current.cost - next.cost) / temperature)) {
        current = next
        if (current.cost < local.cost) local = { ...current, tables: structuredClone(tables) }
      } else {
        swap()
      }
    }
    if (!best || local.cost < best.cost) best = { ...local, hostCourseMap }
    if (attempt >= 1 && best.excludedHits === 0 && best.duplicates === 0) break
  }

  // ── Ergebnis aufbauen ────────────────────────────────────────────────────
  const teamMap = {}
  for (const t of teams) {
    teamMap[t.id] = { ...t, hostCourse: best.hostCourseMap[t.id], groups: { starter: null, main: null, dessert: null } }
  }
  const groups = { starter: [], main: [], dessert: [] }
  for (const course of activeCourses) {
    for (const [hostId, ...guestIds] of best.tables[course]) {
      const group = { host: teamMap[hostId], guests: guestIds.map(id => teamMap[id]), course }
      groups[course].push(group)
      for (const id of [hostId, ...guestIds]) teamMap[id].groups[course] = group
    }
  }

  const problems = []
  if (best.excludedHits > 0) problems.push('Nicht alle ausgeschlossenen Kombinationen ließen sich vermeiden.')
  if (best.duplicates > 0) problems.push('Einige Teams begegnen sich mehrfach.')

  return {
    teams: teams.map(t => teamMap[t.id]),
    groups, // dessert bleibt bei gemeinsamer Nachspeise leer
    hostCourseMap: best.hostCourseMap,
    dessertMode,
    warning: problems.length > 0 ? problems.join(' ') : null,
  }
}

// ─── Validation ───────────────────────────────────────────────────────────────

/**
 * Validate a plan for duplicate encounters and excluded pairs.
 * @param {{ teams: Array, groups: Object }} plan
 * @param {Array<[id, id]>} [exclusions]
 * @returns {{ duplicates: number, pairs: Array<[string, string]>, excluded: number }}
 */
export function validatePlan(plan, exclusions = []) {
  const encountered = {} // "idA|idB" → count
  // Bei gemeinsamer Nachspeise ist groups.dessert leer.
  const courses = COURSES

  for (const course of courses) {
    for (const group of (plan.groups[course] || [])) {
      const members = [group.host, ...group.guests].map(t => t.id)
      for (let i = 0; i < members.length; i++) {
        for (let j = i + 1; j < members.length; j++) {
          const key = pairKey(members[i], members[j])
          encountered[key] = (encountered[key] || 0) + 1
        }
      }
    }
  }

  const duplicatePairs = Object.entries(encountered)
    .filter(([, count]) => count > 1)
    .map(([key]) => key.split('|'))

  return {
    duplicates: duplicatePairs.length,
    pairs: duplicatePairs,
    excluded: exclusions.filter(([a, b]) => encountered[pairKey(a, b)]).length,
  }
}

// ─── Distance stats ──────────────────────────────────────────────────────────

/**
 * Estimate travel distance for each team throughout the evening.
 * Path: home → starter host → main host → dessert location → home.
 *
 * @param {{ teams: Array }} plan
 * @param {Object} teamCoords  { [teamId]: {lat, lng} | null }
 * @param {{lat: number, lng: number}|null} dessertCoord
 * @returns {{ totalKm: number, avgKmPerTeam: number }}
 */
/**
 * Estimate travel distance per team using the two relevant legs:
 *   Vorspeise-Host → Hauptspeise-Host  +  Hauptspeise-Host → Nachspeise
 *
 * In distributed mode, the dessert coord is looked up from teamCoords via the dessert host.
 * In shared mode, the single dessertCoord is used.
 */
export function calculateTotalDistance(plan, teamCoords, dessertCoord, dessertMode = 'shared') {
  let total = 0
  let counted = 0

  for (const team of plan.teams) {
    const starterCoord = teamCoords[team.groups?.starter?.host?.id]
    const mainCoord    = teamCoords[team.groups?.main?.host?.id]
    if (!starterCoord || !mainCoord) continue

    const leg1 = haversineDistance(starterCoord, mainCoord)

    let effectiveDessertCoord = dessertCoord
    if (dessertMode === 'distributed') {
      effectiveDessertCoord = teamCoords[team.groups?.dessert?.host?.id] || null
    }
    const leg2 = effectiveDessertCoord ? haversineDistance(mainCoord, effectiveDessertCoord) : 0

    if (leg1 !== Infinity && (leg2 !== Infinity || !effectiveDessertCoord)) {
      total += leg1 + leg2
      counted++
    }
  }

  return {
    totalKm: Math.round(total * 10) / 10,
    avgKmPerTeam: counted > 0 ? Math.round((total / counted) * 10) / 10 : 0,
  }
}
