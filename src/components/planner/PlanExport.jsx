import { useEffect, useRef, useState } from 'react'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import { saveAs } from 'file-saver'
import TeamTable from './TeamTable'
import { useLang } from '../../lib/i18n'

function saveCsv(plan, config, { tr, course, diet }) {
  const at = (team, key) => team.groups[key]?.host
  const place = host => host?.address || host?.names || ''
  const header = tr(
    ['Team', 'Kocht Gang', 'Vorspeise bei (Adresse)', 'Hauptspeise bei (Adresse)', 'Nachspeise bei (Adresse)', 'Ernährung', 'Allergien'],
    ['Team', 'Cooks', 'Starter at (address)', 'Main course at (address)', 'Dessert at (address)', 'Diet', 'Allergies'])
  const rows = plan.teams.map(team => [
    team.names, course(team.hostCourse), place(at(team, 'starter')), place(at(team, 'main')),
    plan.dessertMode === 'distributed' ? place(at(team, 'dessert')) : config.dessertAddress, diet(team.diet), team.allergies || '',
  ])
  const csv = [header, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
  saveAs(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' }), 'running-dinner-plan.csv')
}

/** Plan als PDF oder CSV. Die Tabelle für das PDF wird nur kurz außerhalb des Bildes gezeichnet. */
export default function PlanExport({ plan, config }) {
  const i18n = useLang()
  const { tr } = i18n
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
      <button onClick={() => setSaving(true)} disabled={saving} className="btn btn-sm btn-secondary">{saving ? tr('Wird gespeichert…', 'Saving…') : tr('Plan als PDF', 'Plan as PDF')}</button>
      <button onClick={() => saveCsv(plan, config, i18n)} className="btn btn-sm btn-secondary">{tr('Plan als CSV', 'Plan as CSV')}</button>
      {saving && (
        <div aria-hidden="true" className="fixed top-0 -left-[3000px] w-[1000px] bg-white p-2" ref={ref}><TeamTable plan={plan} /></div>
      )}
    </>
  )
}
