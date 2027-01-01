import { useEffect, useRef, useState } from 'react'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import { saveAs } from 'file-saver'
import { COURSE } from '../../lib/theme'
import TeamTable from './TeamTable'

function saveCsv(plan, config) {
  const at = (team, course) => team.groups[course]?.host
  const place = host => host?.address || host?.names || ''
  const header = ['Team', 'Kocht Gang', 'Vorspeise bei (Adresse)', 'Hauptspeise bei (Adresse)', 'Nachspeise bei (Adresse)', 'Ernährung', 'Allergien']
  const rows = plan.teams.map(team => [
    team.names, COURSE[team.hostCourse]?.name || '', place(at(team, 'starter')), place(at(team, 'main')),
    plan.dessertMode === 'distributed' ? place(at(team, 'dessert')) : config.dessertAddress, team.diet || '', team.allergies || '',
  ])
  const csv = [header, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
  saveAs(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' }), 'running-dinner-plan.csv')
}

/** Plan als PDF oder CSV. Die Tabelle für das PDF wird nur kurz außerhalb des Bildes gezeichnet. */
export default function PlanExport({ plan, config }) {
  const [saving, setSaving] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!saving) return
    html2canvas(ref.current, {
      scale: 2,
      backgroundColor: '#ffffff',
      onclone: doc => doc.querySelectorAll('.tag').forEach(tag => { tag.style.background = 'none'; tag.style.padding = '0' }),
    }).then(canvas => {
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
      const width = pdf.internal.pageSize.getWidth() - 20
      const pageHeight = pdf.internal.pageSize.getHeight() - 20
      const height = (canvas.height / canvas.width) * width
      const scale = Math.min(1, pageHeight / height) // viele Teams: verkleinern statt abschneiden
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 10, 10, width * scale, height * scale)
      pdf.save('running-dinner-plan.pdf')
    }).catch(err => console.error(err)).finally(() => setSaving(false))
  }, [saving])

  return (
    <>
      <button onClick={() => setSaving(true)} disabled={saving} className="btn btn-sm btn-secondary">{saving ? 'Wird gespeichert…' : 'Plan als PDF'}</button>
      <button onClick={() => saveCsv(plan, config)} className="btn btn-sm btn-secondary">Plan als CSV</button>
      {saving && (
        <div aria-hidden="true" className="fixed top-0 -left-[3000px] w-[1000px] bg-white p-2" ref={ref}><TeamTable plan={plan} /></div>
      )}
    </>
  )
}
