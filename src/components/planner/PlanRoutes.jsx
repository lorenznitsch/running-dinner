import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { haversineDistance } from '../../lib/dinnerAlgorithm'
import { berlinTime, fetchTransitLeg } from '../../lib/transit'
import { escapeHtml } from '../../lib/html'
import { ACCENT, COURSE, LINE } from '../../lib/theme'
import { useLang } from '../../lib/i18n'

const ROUTE_COLORS = [
  '#e74c3c','#e67e22','#2ecc71','#3498db','#9b59b6',
  '#1abc9c','#f39c12','#e91e8c','#607d8b','#00bcd4',
  '#ff5722','#8bc34a','#673ab7',
]

const osrmCache = new Map()

async function fetchOSRMRoute(waypoints) {
  const coords = waypoints.map(p => `${p.lng},${p.lat}`).join(';')
  if (osrmCache.has(coords)) return osrmCache.get(coords)
  const url = `https://router.project-osrm.org/route/v1/bicycle/${coords}?overview=full&geometries=geojson&steps=false`
  const res = await fetch(url)
  await new Promise(r => setTimeout(r, 1000)) // höchstens 1 Anfrage pro Sekunde
  if (!res.ok) throw new Error(`OSRM ${res.status}`)
  const data = await res.json()
  if (data.code !== 'Ok') throw new Error('OSRM: ' + data.code)
  const route = data.routes[0]
  const totalKm = Math.round(route.distance / 100) / 10
  const result = {
    legs: route.legs.map(l => {
      const distanceKm = Math.round(l.distance / 100) / 10
      return { distanceKm, durationMin: Math.round((distanceKm / 13) * 60) }
    }),
    totalKm,
    totalMin: Math.round((totalKm / 13) * 60),
    geometry: route.geometry,
  }
  osrmCache.set(coords, result)
  return result
}

/** Luftlinie, falls der Routendienst nicht antwortet */
function straightLineRoute(waypoints) {
  const legs = waypoints.slice(1).map((p, i) => {
    const distanceKm = Math.round(haversineDistance(waypoints[i], p) * 10) / 10
    return { distanceKm, durationMin: Math.round((distanceKm / 13) * 60) }
  })
  const totalKm = Math.round(legs.reduce((sum, l) => sum + l.distanceKm, 0) * 10) / 10
  return { legs, totalKm, totalMin: Math.round((totalKm / 13) * 60), fallback: true }
}

/** ÖPNV: jede Etappe so, dass das Team pünktlich zum jeweiligen Gang da ist */
async function fetchTransitRoute(waypoints, config) {
  const legs = []
  const times = [config.timeStarter, config.timeMain, config.timeDessert]
  for (let i = 0; i < times.length; i++) {
    legs.push(await fetchTransitLeg(waypoints[i], waypoints[i + 1], berlinTime(config.date, times[i])))
  }
  return { legs, totalKm: null, totalMin: legs.reduce((sum, l) => sum + l.durationMin, 0) }
}

export default function PlanRoutes({ plan, config }) {
  const { tr, course } = useLang()
  const mapRef         = useRef(null)
  const mapInstanceRef = useRef(null)
  const routeLayersRef = useRef({}) // teamId → L.polyline
  const [mode,         setMode]         = useState('bike') // 'bike' | 'transit'
  const [routeData,    setRouteData]    = useState(null)
  const [loading,      setLoading]      = useState(true)
  const [progress,     setProgress]     = useState({ done: 0, total: 0 })
  const [visibleTeams, setVisibleTeams] = useState({})
  const { date, timeStarter, timeMain, timeDessert } = config

  function drawMap(results, vis) {
    if (!mapRef.current) return
    if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null }
    routeLayersRef.current = {}
    const map = L.map(mapRef.current).setView([52.52, 13.405], 12)
    mapInstanceRef.current = map
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map)
    const allPoints = []
    results.forEach(({ team, geometry, waypoints }, idx) => {
      const color = ROUTE_COLORS[idx % ROUTE_COLORS.length]
      let layer
      if (geometry) {
        const latlngs = geometry.coordinates.map(c => [c[1], c[0]])
        layer = L.polyline(latlngs, { color, weight: 3, opacity: 0.75 }).bindPopup(escapeHtml(team.names))
        allPoints.push(...latlngs)
      } else if (waypoints) {
        const latlngs = waypoints.map(p => [p.lat, p.lng])
        layer = L.polyline(latlngs, { color, weight: 2, opacity: 0.5, dashArray: '6 4' }).bindPopup(escapeHtml(team.names))
        allPoints.push(...latlngs)
      }
      if (layer) {
        routeLayersRef.current[team.id] = layer
        if (vis[team.id] !== false) layer.addTo(map)
      }
    })
    if (allPoints.length > 0) map.fitBounds(L.latLngBounds(allPoints), { padding: [30, 30] })
  }

  // Lädt neu, wenn sich Plan oder Verkehrsmittel ändern; bekannte Strecken kommen aus dem Cache.
  useEffect(() => {
    let cancelled = false
    const loadRoutes = async () => {
      if (!plan.teamCoords) { setLoading(false); return }
      setLoading(true)
      setRouteData(null)
      setProgress({ done: 0, total: plan.teams.length })

      const results = []
      for (const team of plan.teams) {
        const waypoints = [
          plan.teamCoords[team.id],
          plan.teamCoords[team.groups?.starter?.host?.id],
          plan.teamCoords[team.groups?.main?.host?.id],
          plan.dessertMode === 'distributed' ? plan.teamCoords[team.groups?.dessert?.host?.id] : plan.dessertCoord,
        ]
        if (waypoints.some(p => !p)) {
          results.push({ team, legs: null, totalKm: null, totalMin: null, error: ['Mindestens eine Adresse wurde nicht gefunden.', 'At least one address was not found.'] })
        } else {
          try {
            const route = mode === 'transit'
              ? await fetchTransitRoute(waypoints, { date, timeStarter, timeMain, timeDessert })
              : await fetchOSRMRoute(waypoints)
            results.push({ team, waypoints, ...route })
          } catch {
            results.push(mode === 'transit'
              ? { team, waypoints, legs: null, totalKm: null, totalMin: null, error: ['Keine Öffi-Verbindung gefunden. Das passiert außerhalb von Berlin und Brandenburg, bei vergangenen Terminen oder wenn die BVG-Auskunft nicht antwortet.', 'No public transport connection found. This happens outside Berlin and Brandenburg, for dates in the past, or when the BVG timetable service does not respond.'] }
              : { team, waypoints, ...straightLineRoute(waypoints) })
          }
        }
        if (cancelled) return
        setProgress(p => ({ ...p, done: p.done + 1 }))
      }

      const vis = Object.fromEntries(results.map(({ team }) => [team.id, true]))
      setVisibleTeams(vis)
      setRouteData(results)
      setLoading(false)
      drawMap(results, vis)
    }
    loadRoutes()
    return () => {
      cancelled = true
      if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null }
    }
  }, [plan, mode, date, timeStarter, timeMain, timeDessert])

  const toggleTeam = (teamId) => {
    setVisibleTeams(v => {
      const nv = { ...v, [teamId]: !v[teamId] }
      const layer = routeLayersRef.current[teamId]
      if (layer && mapInstanceRef.current) {
        if (nv[teamId]) layer.addTo(mapInstanceRef.current)
        else layer.remove()
      }
      return nv
    })
  }
  const setAllVisible = (val) => {
    setVisibleTeams(v => {
      const nv = Object.fromEntries(Object.keys(v).map(k => [k, val]))
      Object.values(routeLayersRef.current).forEach(layer => {
        if (mapInstanceRef.current) { if (val) layer.addTo(mapInstanceRef.current); else layer.remove() }
      })
      return nv
    })
  }

  const wpLabels = (team) => {
    let dessertLabel
    if (plan.dessertMode === 'distributed') {
      const dHost = team.groups?.dessert?.host
      dessertLabel = dHost
        ? `${dHost.address || dHost.names} (${tr('bei', 'at')} ${dHost.names})`
        : '?'
    } else {
      dessertLabel = `${config.dessertAddress || tr('Gemeinsamer Ort', 'Shared location')} ${tr('(gemeinsamer Ort)', '(shared location)')}`
    }
    return [
      { color: '#6B5D50', label: `Start: ${team.address || team.names}` },
      { color: COURSE.starter.color, label: `${course('starter')}: ${team.groups?.starter?.host?.address || team.groups?.starter?.host?.names || '?'}` },
      { color: COURSE.main.color, label: `${course('main')}: ${team.groups?.main?.host?.address || team.groups?.main?.host?.names || '?'}` },
      { color: COURSE.dessert.color, label: `${course('dessert')}: ${dessertLabel}` },
    ]
  }

  const legText = (leg) => {
    if (mode === 'bike') return `${leg.distanceKm} km · ${tr('ca.', 'approx.')} ${leg.durationMin} min`
    if (!leg.departure) return tr('Ihr seid schon da', 'You are already there')
    return `${tr(`los um ${leg.departure} Uhr · ca.`, `leave at ${leg.departure} · approx.`)} ${leg.durationMin} min · ${leg.lines.length > 0 ? leg.lines.join(' → ') : tr('zu Fuß', 'on foot')}`
  }
  const measure = r => (mode === 'transit' ? r.totalMin : r.totalKm)
  const routeText = (km, min) => [km !== null && `${km} km`, min !== null && `${tr('ca.', 'approx.')} ${min} min`].filter(Boolean).join(' · ')
  const validRoutes = (routeData || []).filter(r => r.legs)
  const avgKm  = mode === 'bike' && validRoutes.length > 0 ? Math.round(validRoutes.reduce((s,r) => s + r.totalKm,  0) / validRoutes.length * 10) / 10 : null
  const avgMin = validRoutes.filter(r => r.totalMin !== null).length > 0
    ? Math.round(validRoutes.filter(r => r.totalMin !== null).reduce((s,r) => s + r.totalMin, 0) / validRoutes.filter(r => r.totalMin !== null).length)
    : null
  const maxR = validRoutes.length > 0 ? validRoutes.reduce((a,b) => measure(a) > measure(b) ? a : b) : null
  const minR = validRoutes.length > 0 ? validRoutes.reduce((a,b) => measure(a) < measure(b) ? a : b) : null

  return (
    <div>
      {/* Verkehrsmittel */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-4" role="group" aria-label={tr('Verkehrsmittel', 'Means of transport')}>
        {[{ id: 'bike', label: tr('Fahrrad', 'Bike') }, { id: 'transit', label: tr('Öffis', 'Public transport') }].map(m => (
          <button key={m.id} onClick={() => setMode(m.id)} aria-pressed={mode === m.id}
            className="flex-1 py-2 px-3 rounded-lg text-sm font-semibold transition-all"
            style={mode === m.id ? { backgroundColor: 'white', color: '#2E2620', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' } : { color: '#54483D' }}>
            {m.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="notice mb-4">
          <p className="text-sm font-semibold text-gray-900 mb-2">{mode === 'transit' ? tr('Öffi-Verbindungen werden berechnet…', 'Finding public transport connections…') : tr('Fahrrad-Routen werden berechnet…', 'Calculating bike routes…')} ({progress.done}/{progress.total} {tr('Teams', 'teams')})</p>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="h-2 rounded-full transition-all" style={{ width: `${progress.total > 0 ? progress.done / progress.total * 100 : 0}%`, backgroundColor: ACCENT }} />
          </div>
          <p className="text-xs text-gray-500 mt-1">{mode === 'transit' ? tr('Fahrplanauskunft der BVG (Berlin und Brandenburg) · ca. 3 Sek. pro Team', 'BVG timetable service (Berlin and Brandenburg) · approx. 3 sec. per team') : tr('Routenberechnung mit OSRM · ca. 1 Sek. pro Team', 'Routes by OSRM · approx. 1 sec. per team')}</p>
        </div>
      )}

      {/* Map with team filter */}
      {routeData && !loading && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-xs text-gray-500 font-semibold">{tr('Teams einblenden:', 'Show teams:')}</span>
            <button onClick={() => setAllVisible(true)}  className="text-xs px-2 py-1 rounded border border-gray-200 hover:bg-gray-50">{tr('Alle', 'All')}</button>
            <button onClick={() => setAllVisible(false)} className="text-xs px-2 py-1 rounded border border-gray-200 hover:bg-gray-50">{tr('Keine', 'None')}</button>
            {routeData.map(({ team }, idx) => {
              const color = ROUTE_COLORS[idx % ROUTE_COLORS.length]
              return (
                <button key={team.id} onClick={() => toggleTeam(team.id)}
                  className="flex items-center gap-1 text-xs px-2 py-1 rounded border transition-all"
                  style={{ borderColor: visibleTeams[team.id] ? color : LINE, backgroundColor: visibleTeams[team.id] ? color + '18' : 'white', color: visibleTeams[team.id] ? color : '#6B5D50' }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: visibleTeams[team.id] ? color : LINE }} />
                  {team.names.split('&')[0].trim()}
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="relative rounded-2xl overflow-hidden border border-gray-200 mb-5" style={{ height: 320 }}>
        {loading && !routeData && (
          <div className="absolute inset-0 z-10 bg-white/80 flex items-center justify-center">
            <p className="text-sm text-gray-400">{tr('Karte wird geladen…', 'Loading map…')}</p>
          </div>
        )}
        <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
      </div>

      {/* Stats */}
      {routeData && validRoutes.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { label: mode === 'transit' ? tr('Ø Fahrzeit', 'Avg. travel time') : tr('Ø Strecke', 'Avg. distance'), val: routeText(avgKm, avgMin) },
            { label: tr('Längste', 'Longest'), val: maxR ? `${maxR.team.names.split('&')[0].trim()}: ${routeText(maxR.totalKm, maxR.totalMin)}` : '—' },
            { label: tr('Kürzeste', 'Shortest'), val: minR ? `${minR.team.names.split('&')[0].trim()}: ${routeText(minR.totalKm, minR.totalMin)}` : '—' },
          ].map(({ label, val }) => (
            <div key={label} className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
              <p className="text-xs text-gray-400 mb-1">{label}</p>
              <p className="text-xs font-bold text-gray-800 leading-snug">{val}</p>
            </div>
          ))}
        </div>
      )}

      {/* Speed hint */}
      {routeData && <p className="text-xs text-gray-400 text-center mb-4">{mode === 'transit' ? tr('Verbindungen laut Fahrplan, Ankunft jeweils zum Beginn des Gangs. Fußwege sind enthalten. Die Linien auf der Karte sind Luftlinien.', 'Connections according to the timetable, arriving at the start of each course. Walking is included. The lines on the map are straight lines.') : tr('Fahrtzeiten basieren auf ca. 13 km/h (Stadtfahrrad). Die Strecke folgt dem Straßennetz für Autos, Radwege können abweichen.', 'Times are based on approx. 13 km/h (city bike). Routes follow the road network for cars, cycle paths may differ.')}</p>}

      {/* Per-team cards */}
      {routeData && (
        <div className="space-y-3">
          {routeData.map(({ team, legs, totalKm, totalMin, fallback, error }, idx) => {
            const labels = wpLabels(team)
            const color  = ROUTE_COLORS[idx % ROUTE_COLORS.length]
            return (
              <div key={team.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: color, flexShrink: 0 }} />
                  <span className="font-semibold text-gray-900 flex-1">{team.names}</span>
                  {legs && (
                    <span className="text-xs font-bold" style={{ color: ACCENT }}>{routeText(totalKm, totalMin)}</span>
                  )}
                  {fallback && <span className="text-xs text-amber-800">{tr('(Luftlinie)', '(straight line)')}</span>}
                </div>
                {error ? (
                  <p className="text-xs text-gray-400">{tr(...error)}</p>
                ) : legs ? (
                  <div className="space-y-0.5">
                    {labels.map((wp, i) => (
                      <div key={i}>
                        <div className="flex items-start gap-2 text-xs">
                          <span className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5" style={{ backgroundColor: wp.color }} />
                          <span className="text-gray-700 leading-relaxed">{wp.label}</span>
                        </div>
                        {i < labels.length - 1 && legs[i] && (
                          <div className="flex items-center gap-1 ml-5 my-0.5">
                            <div className="w-px h-3 bg-gray-200 ml-0.5" />
                            <span className="text-xs text-gray-400 ml-1">
                              ↓ {legText(legs[i])}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400">{tr('Adresse nicht gefunden', 'Address not found')}</p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
