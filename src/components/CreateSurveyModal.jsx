import { useState } from 'react'
import { nanoid } from 'nanoid'
import { supabase } from '../lib/supabase'
import { ACCENT } from '../lib/theme'


function CopyLine({ label, value, hint }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = async () => {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
        {hint && <span className="text-xs text-amber-800 font-medium">{hint}</span>}
      </div>
      <div className="flex gap-2">
        <input
          readOnly
          value={value}
          className="flex-1 text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-gray-700 font-mono truncate"
        />
        <button
          onClick={handleCopy}
          className="btn btn-sm btn-secondary flex-shrink-0"
          style={{
            borderColor: copied ? ACCENT : '#DDD0BD',
            color: copied ? ACCENT : '#453A30',
            backgroundColor: copied ? '#EDF3EA' : 'white',
          }}
        >
          {copied ? 'Kopiert' : 'Kopieren'}
        </button>
      </div>
    </div>
  )
}

/** Öffnet das eigene Mailprogramm mit beiden Links; die Adresse trägt man dort selbst ein. */
function buildMailto({ eventName, participantUrl, adminUrl }) {
  const subject = `Admin-Link: ${eventName || 'Running Dinner'}`
  const body = [
    'Admin-Link (nur für mich, nicht weitergeben):', adminUrl, '',
    'Teilnehmer-Link für die Gäste:', participantUrl,
  ].join('\r\n')
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

const inputCls = 'w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2'

export default function CreateSurveyModal({ onClose }) {
  const [eventName, setEventName] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [timeStarter, setTimeStarter] = useState('18:00 Uhr')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const today = new Date().toLocaleDateString('sv-SE') // YYYY-MM-DD in Ortszeit
  const origin = window.location.origin

  const handleCreate = async () => {
    if (!eventDate || !timeStarter.trim()) {
      setError('Bitte Datum und Uhrzeit der Vorspeise angeben.')
      return
    }
    if (eventDate < today) {
      setError('Das Datum liegt in der Vergangenheit.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const surveyId = nanoid(8)
      const adminToken = nanoid(32)

      const { error: dbError } = await supabase
        .from('surveys')
        .insert({
          id: surveyId,
          admin_token: adminToken,
          event_name: eventName || null,
          event_date: eventDate || null,
          time_starter: timeStarter.trim() || null,
        })

      if (dbError) throw new Error(dbError.message)

      setResult({
        surveyId,
        adminToken,
        eventName,
        participantUrl: `${origin}/survey/${surveyId}`,
        adminUrl: `${origin}/admin/${surveyId}?token=${adminToken}`,
      })
    } catch (err) {
      console.error(err)
      setError('Die Umfrage konnte nicht erstellt werden. Bitte versuche es in ein paar Minuten noch einmal.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-display text-gray-900">Neue Umfrage erstellen</h2>
            <p className="text-sm text-gray-400 mt-0.5">Deine Gäste füllen direkt online aus</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none font-light">✕</button>
        </div>

        <div className="px-6 py-6">
          {!result ? (
            <>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Name deines Events <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="z.B. Running Dinner Prenzlauer Berg"
                    value={eventName}
                    onChange={e => setEventName(e.target.value)}
                    className={inputCls}
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Event-Datum <span className="text-red-700">*</span>
                  </label>
                  <input
                    type="date"
                    min={today}
                    value={eventDate}
                    onChange={e => setEventDate(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Uhrzeit Vorspeise <span className="text-red-700">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="z.B. 18:00 Uhr"
                    value={timeStarter}
                    onChange={e => setTimeStarter(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              {error && (
                <div className="notice notice-error mb-4">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={onClose} className="btn btn-secondary flex-1">
                  Abbrechen
                </button>
                <button
                  onClick={handleCreate}
                  disabled={loading}
                  className="btn btn-primary flex-1"
                >
                  {loading ? 'Erstelle…' : 'Umfrage erstellen'}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="notice mb-5">
                <p className="text-sm font-semibold text-accent mb-0.5">Umfrage erstellt!</p>
                <p>
                  {result.eventName ? `„${result.eventName}"` : 'Deine Umfrage'} ist bereit. Teile den Teilnehmer-Link mit deinen Gästen.
                </p>
              </div>

              <CopyLine
                label="Teilnehmer-Link (für deine Gäste)"
                value={result.participantUrl}
              />
              <CopyLine
                label="Admin-Link (nur für dich!)"
                value={result.adminUrl}
                hint="Nicht weitergeben"
              />

              <a
                href={buildMailto(result)}
                className="btn btn-sm btn-secondary w-full mb-4"
              >
                Admin-Link an mich mailen
              </a>

              <div className="notice notice-warn mt-2">
                <p className="leading-relaxed">
                  <strong>Wichtig:</strong> Speichere den Admin-Link jetzt – er wird nur einmal angezeigt! Über diesen Link kannst du alle Anmeldungen sehen und den Dinner-Plan erstellen.
                </p>
              </div>

              <button
                onClick={onClose}
                className="btn btn-primary mt-5 w-full"
              >
                Fertig
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
