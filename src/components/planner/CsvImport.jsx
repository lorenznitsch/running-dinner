import { useRef, useState } from 'react'
import { parseCSV } from '../../utils/algorithm'
import { ACCENT, ACCENT_SOFT, LINE } from '../../lib/theme'
import StartButton from '../StartButton'
import { useLang } from '../../lib/i18n'

/** Einstieg für alle, die ihre Anmeldungen schon woanders gesammelt haben */
export default function CsvImport({ onNext }) {
  const { tr } = useLang()
  const [dragging, setDragging] = useState(false)
  const [teams, setTeams] = useState(null)
  const [error, setError] = useState(null) // [deutsch, englisch]
  const fileRef = useRef()

  const readFile = async (file) => {
    if (!file) return
    setError(null)
    setTeams(null)
    if (!/\.csv$/i.test(file.name)) { setError(['Bitte eine CSV-Datei hochladen.', 'Please upload a CSV file.']); return }
    try { setTeams(parseCSV(await file.text())) } catch (err) {
      setError(err.message === 'empty'
        ? ['Die CSV-Datei enthält keine Anmeldungen.', 'The CSV file contains no registrations.']
        : ['Die Datei konnte nicht gelesen werden.', 'The file could not be read.'])
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-display text-gray-900 mb-2">{tr('Anmeldungen hochladen', 'Upload registrations')}</h1>
      <p className="text-gray-500 mb-6">{tr('Hast du deine Anmeldungen zum Beispiel mit Google Forms gesammelt? Exportiere die Antworten als CSV-Datei und lade sie hier hoch.', 'Did you collect your registrations with Google Forms, for example? Export the answers as a CSV file and upload it here.')}</p>
      <button type="button" onClick={() => fileRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); readFile(e.dataTransfer.files[0]) }}
        className="block w-full border-2 border-dashed rounded-2xl p-10 text-center transition-colors mb-4"
        style={{ borderColor: dragging ? ACCENT : LINE, backgroundColor: dragging ? ACCENT_SOFT : '#FAF5EC' }}>
        <span className="block text-lg font-semibold text-gray-700 mb-1">{tr('CSV-Datei auswählen', 'Choose CSV file')}</span>
        <span className="block text-gray-500 text-sm">{tr('oder hierher ziehen', 'or drag it here')}</span>
      </button>
      <input ref={fileRef} type="file" accept=".csv" aria-label={tr('CSV-Datei', 'CSV file')} className="hidden"
        onChange={e => { readFile(e.target.files[0]); e.target.value = '' }} />
      {error && <p role="alert" className="text-red-700 text-sm mb-4">{tr(...error)}</p>}
      {teams && (
        <div className="notice mb-4">
          <p className="font-semibold text-accent">{teams.length} {tr('Teams erkannt', 'teams found')}</p>
          <p className="max-h-40 overflow-y-auto">{teams.map(t => t.names).join(' · ')}</p>
        </div>
      )}
      <button disabled={!teams} onClick={() => onNext(teams)} className="btn btn-primary w-full">{tr('Weiter →', 'Next →')}</button>
      <div className="border-t border-gray-100 mt-8 pt-6">
        <p className="text-gray-700 mb-3">{tr('Noch keine Anmeldungen? Dann lege ein Dinner an. Du bekommst einen Link für deine Gäste.', 'No registrations yet? Create a dinner and you will get a link for your guests.')}</p>
        <StartButton className="btn btn-sm btn-secondary" />
      </div>
    </div>
  )
}
