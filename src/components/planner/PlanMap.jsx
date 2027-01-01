import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import { escapeHtml } from '../../lib/html'
import { COURSE, LINE } from '../../lib/theme'
import CopyButton from '../CopyButton'
import { useLang } from '../../lib/i18n'

const OTHER = '#6B5D50'

function pinIcon(color, small) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="38" viewBox="0 0 28 38">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 9.333 14 24 14 24s14-14.667 14-24C28 6.268 21.732 0 14 0z" fill="${color}" stroke="white" stroke-width="2"/>
    <circle cx="14" cy="14" r="6" fill="white" opacity="0.9"/>
  </svg>`
  const [w, h] = small ? [20, 28] : [28, 38]
  return L.icon({ iconUrl: 'data:image/svg+xml;base64,' + btoa(svg), iconSize: [w, h], iconAnchor: [w / 2, h], popupAnchor: [0, -h] })
}

/** Alle Orte des Abends als { cat, lat, lng, title, sub, address } */
function collectPoints(plan, config, { tr, course: courseName }) {
  const points = []
  const add = (cat, coord, title, sub, address) => coord && points.push({ cat, lat: coord.lat, lng: coord.lng, title, sub, address })
  for (const course of ['starter', 'main', 'dessert']) {
    for (const { host } of plan.groups[course] || []) add(course, plan.teamCoords[host.id], host.names, courseName(course), host.address)
  }
  if (plan.dessertMode !== 'distributed') {
    add('dessert', plan.dessertCoord, tr('Gemeinsame Nachspeise', 'Shared dessert'), tr('Alle Teams', 'All teams'), config.dessertAddress)
    for (const t of plan.teams.filter(t => t.hostCourse === 'dessert')) add('other', plan.teamCoords[t.id], t.names, tr('Bringt die Nachspeise mit', 'Brings dessert'), t.address)
  }
  return points
}

export default function PlanMap({ plan, config }) {
  const i18n = useLang()
  const { tr, course } = i18n
  const mapRef = useRef(null)
  const layers = useRef({})
  const [hidden, setHidden] = useState([])
  const [saving, setSaving] = useState(false)
  const points = collectPoints(plan, config, i18n)
  const shared = plan.dessertMode !== 'distributed'
  const categories = [
    { key: 'starter', label: course('starter'), color: COURSE.starter.color },
    { key: 'main', label: course('main'), color: COURSE.main.color },
    { key: 'dessert', label: course('dessert'), color: COURSE.dessert.color },
    ...(shared ? [{ key: 'other', label: tr('Bringen Nachspeise mit', 'Bring dessert'), color: OTHER }] : []),
  ]

  useEffect(() => {
    const map = L.map(mapRef.current).setView([52.52, 13.405], 12)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 19,
    }).addTo(map)
    const all = collectPoints(plan, config, i18n)
    layers.current = {}
    for (const p of all) {
      const layer = (layers.current[p.cat] ??= L.layerGroup().addTo(map))
      L.marker([p.lat, p.lng], { icon: pinIcon(COURSE[p.cat]?.color || OTHER, p.cat === 'other') })
        .bindPopup(`<strong>${escapeHtml(p.title)}</strong><br/>${escapeHtml(p.sub)}<br/><small>${escapeHtml(p.address)}</small>`)
        .addTo(layer)
    }
    if (all.length > 0) map.fitBounds(L.latLngBounds(all.map(p => [p.lat, p.lng])), { padding: [40, 40] })
    return () => map.remove()
  }, [plan, config, i18n])

  // Ausgeblendete Gänge nach jedem Neuzeichnen wieder anwenden
  useEffect(() => {
    for (const [cat, layer] of Object.entries(layers.current)) {
      layer.eachLayer(marker => marker.setOpacity(hidden.includes(cat) ? 0 : 1))
    }
  }, [hidden, plan, config, i18n])

  const toggle = key => setHidden(h => (h.includes(key) ? h.filter(k => k !== key) : [...h, key]))

  // Der Link enthält nur Orte von Gastgebern, keine Namen oder Adressen
  const shareUrl = `${window.location.origin}/map?data=${encodeURIComponent(btoa(JSON.stringify({
    points: points.filter(p => p.cat !== 'other').map(({ lat, lng, cat }) => ({ lat, lng, cat: cat === 'dessert' && shared ? 'shared' : cat })),
  })))}`

  const savePdf = async () => {
    setSaving(true)
    try {
      const canvas = await html2canvas(mapRef.current, { useCORS: true, scale: 1.5 })
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
      const w = pdf.internal.pageSize.getWidth()
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, w, (canvas.height / canvas.width) * w)
      pdf.save('running-dinner-karte.pdf')
    } finally { setSaving(false) }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {categories.map(({ key, label, color }) => {
          const on = !hidden.includes(key)
          return (
            <button key={key} onClick={() => toggle(key)} aria-pressed={on}
              className="flex items-center gap-1.5 px-2.5 min-h-9 rounded-lg text-xs font-medium border"
              style={{ borderColor: on ? color : LINE, backgroundColor: on ? color + '18' : 'white', color: on ? color : OTHER }}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: on ? color : LINE }} />{label}
            </button>
          )
        })}
      </div>
      <div ref={mapRef} className="relative z-0 h-80 rounded-xl overflow-hidden border border-gray-200" />
      <div className="flex flex-wrap gap-2 mt-3">
        <CopyButton text={shareUrl} label={tr('Link zur Karte kopieren', 'Copy map link')} />
        <button onClick={savePdf} disabled={saving} className="btn btn-sm btn-secondary">{saving ? tr('Wird gespeichert…', 'Saving…') : tr('Als PDF', 'As PDF')}</button>
      </div>
    </div>
  )
}
