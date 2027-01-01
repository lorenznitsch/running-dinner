import { useEffect, useState } from 'react'
import { compareTeams, fetchResponses, fetchSurvey, responsesToTeams, surveyToConfig } from '../../lib/survey'

/** Lädt die aktuellen Anmeldungen und vergleicht sie mit dem Stand, auf dem der Plan beruht. */
export function useRegistrations({ surveyId, adminToken, teams, config, active }) {
  const [latest, setLatest] = useState(null) // { surveyId, responses, config }
  useEffect(() => {
    if (!active || !surveyId || !adminToken) return
    let cancelled = false
    Promise.all([fetchResponses(surveyId, adminToken), fetchSurvey(surveyId, adminToken)])
      .then(([responses, survey]) => { if (!cancelled && survey) setLatest({ surveyId, responses, config: surveyToConfig(survey) }) })
      .catch(err => console.error(err)) // ohne Verbindung geht es mit dem gespeicherten Stand weiter
    return () => { cancelled = true }
  }, [active, surveyId, adminToken])

  // Alte Zwischenstände kennen die Anmeldungen hinter den Teams nicht
  if (!latest || latest.surveyId !== surveyId || !teams?.every(t => t.responseId)) return null

  const now = responsesToTeams(latest.responses, teams)
  const { added, removed, changed } = compareTeams(teams, now)
  const was = config.fromSurvey
  const details = was ? Object.fromEntries([...new Set([...Object.keys(was), ...Object.keys(latest.config)])]
    .filter(key => was[key] !== latest.config[key]).map(key => [key, latest.config[key]])) : {}
  const detailsChanged = Object.keys(details).length > 0
  if (added.length + removed.length + changed.length === 0 && !detailsChanged) return null
  return { teams: now, added, removed, changed, details, detailsChanged, fromSurvey: latest.config }
}
