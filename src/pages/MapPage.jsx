import { useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import LanguageSwitch from '../components/LanguageSwitch'
import LegalLinks from '../components/LegalLinks'
import Logo from '../components/Logo'
import { COURSE } from '../lib/theme'
import { useLang } from '../lib/i18n'

const MARKER_COLORS = { starter: COURSE.starter.color, main: COURSE.main.color, dessert: COURSE.dessert.color, shared: COURSE.dessert.color }

function createSvgIcon(color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="38" viewBox="0 0 28 38">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 9.333 14 24 14 24s14-14.667 14-24C28 6.268 21.732 0 14 0z" fill="${color}" stroke="white" stroke-width="2"/>
    <circle cx="14" cy="14" r="6" fill="white" opacity="0.9"/>
  </svg>`
  return 'data:image/svg+xml;base64,' + btoa(svg)
}

const CATEGORIES = Object.keys(MARKER_COLORS)
const labelOf = (cat, { tr, course }) => (cat === 'shared' ? tr('Gemeinsamer Ort', 'Shared location') : course(cat))

/** Liest die Punkte aus dem Link. Ältere Links enthalten nur [lat, lng] ohne Gang. */
function parsePoints(raw) {
  if (!raw) return { error: ['In diesem Link stecken keine Kartendaten. Bitte lass dir den Link noch einmal schicken.', 'This link contains no map data. Please ask for the link again.'] }
  try {
    const points = JSON.parse(atob(raw)).points
      .map(p => (Array.isArray(p) ? { lat: p[0], lng: p[1] } : p))
      .filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng))
    if (points.length === 0) return { error: ['Diese Karte enthält keine Orte.', 'This map contains no places.'] }
    return { points }
  } catch {
    return { error: ['Der Kartenlink ist unvollständig oder beschädigt. Bitte lass dir den Link noch einmal schicken.', 'The map link is incomplete or damaged. Please ask for the link again.'] }
  }
}

export default function MapPage() {
  const i18n = useLang()
  const { tr } = i18n
  const [searchParams] = useSearchParams()
  const mapRef = useRef(null)
  const raw = searchParams.get('data')
  const { points, error } = useMemo(() => parsePoints(raw), [raw])
  const categories = CATEGORIES.filter(cat => points?.some(p => p.cat === cat))

  useEffect(() => {
    if (!mapRef.current || !points) return
    const map = L.map(mapRef.current).setView([52.52, 13.405], 12)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map)
    for (const p of points) {
      const icon = L.icon({ iconUrl: createSvgIcon(MARKER_COLORS[p.cat] || '#6B5D50'), iconSize: [28, 38], iconAnchor: [14, 38], popupAnchor: [0, -38] })
      const marker = L.marker([p.lat, p.lng], { icon }).addTo(map)
      if (CATEGORIES.includes(p.cat)) marker.bindPopup(labelOf(p.cat, i18n))
    }
    map.fitBounds(L.latLngBounds(points.map(p => [p.lat, p.lng])), { padding: [40, 40], maxZoom: 16 })
    return () => map.remove()
  }, [points, i18n])

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Logo />
          <LanguageSwitch />
        </div>
      </nav>
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-display text-gray-900 mb-2">{tr('Karte der Locations', 'Map of the locations')}</h1>
        <p className="text-gray-500 mb-6 text-sm">{tr('Geteilte Karte eines Running Dinners.', 'Shared map of a Running Dinner.')}</p>

        <div className="flex flex-wrap gap-4 mb-4">
          {categories.map(cat => [labelOf(cat, i18n), MARKER_COLORS[cat]]).map(([label, color]) => (
            <div key={label} className="flex items-center gap-2 text-sm text-gray-600">
              <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: color }} />
              {label}
            </div>
          ))}
        </div>

        {error ? (
          <div className="notice notice-error">{tr(...error)}</div>
        ) : (
          <div className="rounded-2xl overflow-hidden border border-gray-200" style={{ height: 500 }}>
            <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
          </div>
        )}
      </div>
      <LegalLinks className="pb-8 px-4" />
    </div>
  )
}
