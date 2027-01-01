/** Plan erstellen und aktuell halten: Adressen suchen, Teams verteilen */
import { assignTeams, buildDistanceMatrix, geocodeAddresses, haversineDistance, validatePlan } from './dinnerAlgorithm'
import { updateTeams } from './planEdit'

export const DEFAULT_CONFIG = {
  date: '', timeStarter: '18:00', timeMain: '19:30', timeDessert: '21:00',
  dessertMode: 'shared', dessertAddress: '', dessertDoorbell: '',
  contacts: '', whatsappLink: '', extraInfo: '', exclusions: [],
}

const sharedAddress = config => (config.dessertMode === 'shared' ? config.dessertAddress : '')

/** Schon gefundene Orte, damit nur neue Adressen nachgeschlagen werden (1 Sekunde pro Adresse) */
function knownCoords(plan) {
  if (!plan?.teamCoords) return {}
  const entries = plan.teams.map(t => [(t.address || '').trim(), plan.teamCoords[t.id]])
  if (plan.dessertCoord && plan.dessertAddress) entries.push([plan.dessertAddress.trim(), plan.dessertCoord])
  return Object.fromEntries(entries.filter(([address, coord]) => address && coord))
}

const locate = async (teams, config, oldPlan, onProgress) => ({
  ...await geocodeAddresses(teams, sharedAddress(config), onProgress, knownCoords(oldPlan)),
  dessertAddress: sharedAddress(config),
})

function mix(teams, places, config) {
  const distances = {}
  for (const t of teams) {
    if (places.dessertCoord && places.teamCoords[t.id]) distances[t.id] = haversineDistance(places.teamCoords[t.id], places.dessertCoord)
  }
  const plan = assignTeams(teams, buildDistanceMatrix(teams, places.teamCoords), {}, distances, config.dessertMode, config.exclusions)
  return { ...plan, ...places, exclusions: config.exclusions }
}

/** Neuer Plan. oldPlan liefert nur die schon bekannten Orte. */
export async function createPlan(teams, config, oldPlan, onProgress) {
  return mix(teams, await locate(teams, config, oldPlan, onProgress), config)
}

/** Gleiche Tische, aber aktuelle Angaben und Orte */
export async function refreshPlan(plan, teams, config, onProgress) {
  const places = await locate(teams, config, plan, onProgress)
  return { ...updateTeams(plan, teams), ...places, exclusions: config.exclusions }
}

/** Andere Verteilung mit denselben Teams und Orten */
export const reshuffle = (plan, config) => {
  const { teamCoords, dessertCoord, dessertAddress } = plan
  return mix(plan.teams, { teamCoords, dessertCoord, dessertAddress }, config)
}

/** Passt der vorhandene Plan noch zu Teams und Angaben? */
export function planIsOutdated(plan, teams, config) {
  const ids = list => list.map(t => t.id).sort((a, b) => a - b).join()
  if (plan.dessertMode !== config.dessertMode || ids(plan.teams) !== ids(teams)) return true
  const sameExclusions = JSON.stringify(plan.exclusions) === JSON.stringify(config.exclusions)
  return !sameExclusions && validatePlan(plan, config.exclusions).excluded > 0
}

/** Muss vor dem Weitergehen noch ein Ort nachgeschlagen werden? */
export const placesAreOutdated = (plan, config) => (plan.dessertAddress ?? null) !== sharedAddress(config)
