import { useRef, useState } from 'react'
import { parseCSV } from '../../utils/algorithm'
import { ACCENT, ACCENT_SOFT, LINE } from '../../lib/theme'
import StartButton from '../StartButton'

/** Einstieg für alle, die ihre Anmeldungen schon woanders gesammelt haben */
export default function CsvImport({ onNext }) {
  const [dragging, setDragging] = useState(false)
  const [teams, setTeams] = useState(null)
  const [error, setError] = useState('')
  const fileRef = useRef()

  const readFile = async (file) => {
    if (!file) return
    setError('')
    setTeams(null)
    if (!/\.csv$/i.test(file.name)) { setError('Bitte eine CSV-Datei hochladen.'); return }
    try { setTeams(parseCSV(await file.text())) } catch (err) { setError(err.message) }
  }

  return (
    <div>
      <h1 className="text-2xl font-display text-gray-900 mb-2">Anmeldungen hochladen</h1>
      <p className="text-gray-500 mb-6">Hast du deine Anmeldungen zum Beispiel mit Google Forms gesammelt? Exportiere die Antworten als CSV-Datei und lade sie hier hoch.</p>
      <button type="button" onClick={() => fileRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); readFile(e.dataTransfer.files[0]) }}
        className="block w-full border-2 border-dashed rounded-2xl p-10 text-center transition-colors mb-4"
        style={{ borderColor: dragging ? ACCENT : LINE, backgroundColor: dragging ? ACCENT_SOFT : '#FAF5EC' }}>
        <span className="block text-lg font-semibold text-gray-700 mb-1">CSV-Datei auswählen</span>
        <span className="block text-gray-500 text-sm">oder hierher ziehen</span>
      </button>
      <input ref={fileRef} type="file" accept=".csv" aria-label="CSV-Datei" className="hidden"
        onChange={e => { readFile(e.target.files[0]); e.target.value = '' }} />
      {error && <p role="alert" className="text-red-700 text-sm mb-4">{error}</p>}
      {teams && (
        <div className="notice mb-4">
          <p className="font-semibold text-accent">{teams.length} Teams erkannt</p>
          <p className="max-h-40 overflow-y-auto">{teams.map(t => t.names).join(' · ')}</p>
        </div>
      )}
      <button disabled={!teams} onClick={() => onNext(teams)} className="btn btn-primary w-full">Weiter →</button>
      <div className="border-t border-gray-100 mt-8 pt-6">
        <p className="text-gray-700 mb-3">Noch keine Anmeldungen? Dann lege ein Dinner an. Du bekommst einen Link für deine Gäste.</p>
        <StartButton className="btn btn-sm btn-secondary" />
      </div>
    </div>
  )
}
