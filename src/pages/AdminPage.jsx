import { useState, useEffect, useCallback } from 'react'
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { clearDraft, loadDraft } from '../lib/draft'
import { joinNames } from '../utils/algorithm'
import DietTag from '../components/DietTag'
import LegalLinks from '../components/LegalLinks'
import Logo from '../components/Logo'


/** Straße und Ort der ersten oder zweiten Adresse, leer wenn keine Straße angegeben ist */
function formatAddress(r, n) {
  return r[`street${n}`]
    ? `${r[`street${n}`]} ${r[`housenumber${n}`] || ''}, ${r[`zip${n}`] || ''} ${r[`city${n}`] || ''}`.trim()
    : ''
}

function exportCsv(responses, eventName) {
  const header = ['Namen', 'Gruppengröße', 'E-Mail', 'E-Mail 2', 'Ernährung', 'Allergien', 'Adresse 1', 'Klingelschild 1', 'Adresse 2', 'Klingelschild 2', 'Telefon 1', 'Telefon 2', 'Hinweise', 'Name Gast 3', 'Handynummer Gast 3', 'E-Mail Gast 3']
  const rows = responses.map(r => {
    const addr1 = formatAddress(r, 1) || r.address || ''
    const addr2 = formatAddress(r, 2)
    return [
      r.names, r.group_size || 2, r.email || '', r.email2 || '', r.diet, r.allergies || '',
      addr1, r.doorbell1 || r.doorbell || '',
      addr2, r.doorbell2 || '',
      r.phone1 || r.phone || '', r.phone2 || '', r.notes || '',
      r.name3 || '', r.phone3 || '', r.email3 || '',
    ]
  })
  const csv = [header, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')

  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `running-dinner-${eventName || 'anmeldungen'}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

/** Umfrage samt Anmeldungen endgültig löschen, mit Rückfrage */
function DeleteSurvey({ surveyId, adminToken, count, onDeleted }) {
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  const handleDelete = async () => {
    setDeleting(true)
    setError('')
    const { data, error: dbError } = await supabase
      .rpc('delete_survey', { sid: surveyId })
      .setHeader('x-admin-token', adminToken)
    setDeleting(false)
    if (dbError || data !== true) {
      setError('Die Umfrage konnte nicht gelöscht werden. Es wurde nichts entfernt. Bitte versuche es später noch einmal.')
      return
    }
    // Der Plan-Zwischenstand in diesem Browser enthält dieselben Daten
    if (loadDraft()?.surveyId === surveyId) clearDraft()
    onDeleted()
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 mt-6">
      <h2 className="font-display text-gray-900 text-lg">Umfrage löschen</h2>
      <p className="text-sm text-gray-500 mt-1 mb-4">
        Lösche die Umfrage, wenn das Dinner vorbei ist und du die Daten deiner Gäste nicht mehr brauchst.
      </p>
      {!confirming ? (
        <button onClick={() => setConfirming(true)}
          className="btn btn-sm btn-secondary text-red-700">
          Umfrage und Anmeldungen löschen
        </button>
      ) : (
        <div role="alertdialog" aria-label="Umfrage löschen" className="notice notice-error">
          <p className="text-sm text-red-900 mb-3">
            Die Umfrage und {count === 1 ? 'eine Anmeldung' : `alle ${count} Anmeldungen`} werden endgültig gelöscht.
            Das lässt sich nicht rückgängig machen. Heruntergeladene Dateien und verschickte Nachrichten bleiben bestehen.
          </p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { setConfirming(false); setError('') }} disabled={deleting}
              className="btn btn-sm btn-secondary">Abbrechen</button>
            <button onClick={handleDelete} disabled={deleting}
              className="btn btn-sm btn-danger">
              {deleting ? 'Wird gelöscht…' : 'Endgültig löschen'}
            </button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-red-700 mt-3">{error}</p>}
    </div>
  )
}

export default function AdminPage() {
  const { surveyId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const adminToken = searchParams.get('token')

  const [survey, setSurvey] = useState(null)
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [accessError, setAccessError] = useState('')
  const [deleted, setDeleted] = useState(false)

  const fetchData = useCallback(async (showRefreshing = false) => {
    if (!adminToken) { setAccessError('Kein Zugriff – Admin-Token fehlt in der URL.'); setLoading(false); return }
    if (showRefreshing) setRefreshing(true)

    try {
      // Fetch survey meta
      const { data: surveyData, error: surveyError } = await supabase
        .from('surveys')
        .select('id, event_name, event_date, time_starter, created_at')
        .eq('id', surveyId)
        .maybeSingle()

      if (surveyError || !surveyData) { setAccessError('Umfrage nicht gefunden.'); return }
      setSurvey(surveyData)

      // Token prüfen: Ein falscher Token liefert sonst nur eine leere Liste.
      // Fehlt die Funktion in der Datenbank (Migration 004), geht es ohne Prüfung weiter.
      const { data: isAdmin, error: checkError } = await supabase
        .rpc('is_survey_admin', { sid: surveyId })
        .setHeader('x-admin-token', adminToken)
      if (!checkError && isAdmin === false) {
        setAccessError('Der Admin-Link ist ungültig. Prüfe, ob du ihn vollständig kopiert hast.')
        return
      }

      // Fetch responses using admin token header
      const { data: resData, error: resError } = await supabase
        .from('responses')
        .select('*')
        .eq('survey_id', surveyId)
        .order('submitted_at', { ascending: false })
        .setHeader('x-admin-token', adminToken)

      if (resError) {
        setAccessError('Die Anmeldungen konnten nicht geladen werden. Bitte versuche es später noch einmal.')
        return
      }
      setResponses(resData || [])
    } catch {
      setAccessError('Unbekannter Fehler beim Laden.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [surveyId, adminToken])

  useEffect(() => { fetchData() }, [fetchData])

  const handleCreatePlan = () => {
    // Convert responses to team format expected by ToolPage
    const teams = responses.map((r, i) => ({
      id: i + 1,
      names: joinNames(r.names, r.group_size === 3 ? r.name3 : ''),
      groupSize: r.group_size || 2,
      phone3: r.phone3 || '',
      email3: r.email3 || '',
      email: r.email || '',
      email2: r.email2 || '',
      diet: r.diet || 'omnivor',
      allergies: r.allergies || '',
      address: r.address || '',
      address2: r.address2 || '',
      notes: r.notes || '',
      doorbell: r.doorbell || '',
      phone: r.phone || '',
      phone1: r.phone1 || r.phone || '',
      phone2: r.phone2 || '',
    }))
    // Datum und Uhrzeit aus der Umfrage übernehmen
    const config = {}
    if (survey?.event_date) config.date = survey.event_date
    const time = survey?.time_starter?.match(/(\d{1,2})[:.](\d{2})/)
    if (time) config.timeStarter = `${time[1].padStart(2, '0')}:${time[2]}`
    navigate('/tool', { state: { teams, config, surveyId, startId: Date.now() } })
  }

  // ── Error / Loading ──────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-gray-400">
          <p>Lade Admin-Ansicht…</p>
        </div>
      </div>
    )
  }

  if (deleted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <h1 className="text-2xl font-display text-gray-900 mb-3">Umfrage gelöscht</h1>
          <p className="text-gray-500 mb-6">Die Umfrage und alle Anmeldungen sind gelöscht. Teilnehmer-Link und Admin-Link funktionieren nicht mehr.</p>
          <Link to="/" className="text-sm font-semibold text-accent">← Zur Startseite</Link>
        </div>
      </div>
    )
  }

  if (accessError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <h1 className="text-2xl font-display text-gray-900 mb-3">Kein Zugriff</h1>
          <p className="text-gray-500 mb-6">{accessError}</p>
          <Link to="/" className="text-sm font-semibold text-accent">← Zur Startseite</Link>
        </div>
      </div>
    )
  }

  // ── Admin View ───────────────────────────────────────────────────────────────


  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Logo />
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full font-mono">{surveyId}</span>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
            <div>
              <h1 className="text-2xl font-display text-gray-900">
                {survey?.event_name || 'Running Dinner'} – Admin
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                Umfrage-ID: <code className="bg-gray-100 px-1 rounded">{surveyId}</code>
                {survey?.created_at && ` · Erstellt am ${new Date(survey.created_at).toLocaleDateString('de-DE')}`}
              </p>
            </div>
            <p className="text-gray-600 flex-shrink-0">
              <span className="font-display text-4xl text-accent mr-2">{responses.length}</span>
              {responses.length === 1 ? 'Anmeldung' : 'Anmeldungen'}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="btn btn-sm btn-secondary flex-1"
            >
              {refreshing ? 'Aktualisiere…' : 'Aktualisieren'}
            </button>
            <button
              onClick={() => exportCsv(responses, survey?.event_name)}
              disabled={responses.length === 0}
              className="btn btn-sm btn-secondary flex-1"
            >
              Als CSV exportieren
            </button>
            <button
              onClick={handleCreatePlan}
              disabled={responses.length < 3}
              className="btn btn-sm btn-primary flex-1"
              title={responses.length < 3 ? 'Mindestens 3 Anmeldungen benötigt' : ''}
            >
              Dinner-Plan erstellen →
            </button>
          </div>
          {responses.length < 3 && responses.length > 0 && (
            <p className="text-xs text-gray-400 mt-2 text-center">
              Mindestens 3 Anmeldungen für den Plan-Generator benötigt ({3 - responses.length} fehlen noch)
            </p>
          )}
        </div>

        {/* Share links */}
        <div className="notice mb-6">
          <p className="text-sm font-semibold text-gray-900 mb-3">Teilnehmer-Link teilen</p>
          <div className="flex gap-2">
            <input
              readOnly
              value={`${window.location.origin}/survey/${surveyId}`}
              className="flex-1 text-xs bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-gray-700 font-mono"
            />
            <button
              onClick={() => navigator.clipboard.writeText(`${window.location.origin}/survey/${surveyId}`)}
              className="btn btn-sm btn-secondary flex-shrink-0"
            >
              Kopieren
            </button>
          </div>
        </div>

        {/* Responses table */}
        {responses.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <p className="text-gray-500 font-medium">Noch keine Anmeldungen</p>
            <p className="text-gray-400 text-sm mt-1">Teile den Teilnehmer-Link mit deinen Gästen.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="font-display text-gray-900 text-lg">Alle Anmeldungen</h2>
            </div>
            {/* Handy: eine Karte pro Anmeldung */}
            <ul className="sm:hidden divide-y divide-gray-100">
              {responses.map(r => (
                <li key={r.id} className="px-5 py-4 text-sm text-gray-700 space-y-1 break-words">
                  <p className="flex items-center gap-2 font-semibold text-base text-gray-900">
                    <span className="min-w-0">{joinNames(r.names, r.group_size === 3 ? r.name3 : '')}</span>
                    <DietTag diet={r.diet} />
                  </p>
                  {r.allergies && <p><strong>Allergien:</strong> {r.allergies}</p>}
                  <p>{formatAddress(r, 1) || r.address}</p>
                  {r.street2 && <p>Zweite Adresse: {formatAddress(r, 2)}</p>}
                  {(r.doorbell1 || r.doorbell) && <p>Klingel: {[r.doorbell1 || r.doorbell, r.doorbell2].filter(Boolean).join(' / ')}</p>}
                  <p>{[r.phone1 || r.phone, r.phone2, r.phone3].filter(Boolean).join(' / ')}</p>
                  {[r.email, r.email2, r.email3].filter(Boolean).map(mail => (
                    <p key={mail}><a href={`mailto:${mail}`} className="underline text-accent">{mail}</a></p>
                  ))}
                  {r.notes && <p><strong>Hinweis:</strong> {r.notes}</p>}
                </li>
              ))}
            </ul>
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-400 uppercase tracking-wide border-b border-gray-100 bg-gray-50">
                    <th className="px-4 py-3 font-semibold">#</th>
                    <th className="px-4 py-3 font-semibold">Namen</th>
                    <th className="px-4 py-3 font-semibold">E-Mail</th>
                    <th className="px-4 py-3 font-semibold">Ernährung</th>
                    <th className="px-4 py-3 font-semibold">Allergien</th>
                    <th className="px-4 py-3 font-semibold">Adresse(n)</th>
                    <th className="px-4 py-3 font-semibold">Klingel</th>
                    <th className="px-4 py-3 font-semibold">Telefon</th>
                    <th className="px-4 py-3 font-semibold">Hinweis</th>
                    <th className="px-4 py-3 font-semibold">Eingegangen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {responses.map((r, i) => {
                    // Compose address display
                    const addr1 = formatAddress(r, 1) || r.address || '–'
                    const addr2 = formatAddress(r, 2)
                    const phones = [r.phone1 || r.phone, r.phone2, r.phone3].filter(Boolean).join(' / ')
                    const doorbells = [r.doorbell1 || r.doorbell, r.doorbell2].filter(Boolean).join(' / ')

                    return (
                      <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-gray-400 text-xs">{i + 1}</td>
                        <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{joinNames(r.names, r.group_size === 3 ? r.name3 : '')}</td>
                        <td className="px-4 py-3 text-accent text-xs whitespace-nowrap">
                          {r.email
                            ? <><a href={`mailto:${r.email}`} className="underline">{r.email}</a>
                               {r.email2 && <><br/><a href={`mailto:${r.email2}`} className="underline text-gray-400">{r.email2}</a></>}</>
                            : <span className="text-gray-400">–</span>}
                        </td>
                        <td className="px-4 py-3">
                          {r.diet && r.diet !== 'omnivor' ? <DietTag diet={r.diet} /> : <span className="text-xs text-gray-500">omnivor</span>}
                        </td>
                        <td className="px-4 py-3 text-amber-800 text-xs">{r.allergies || <span className="text-gray-400">–</span>}</td>
                        <td className="px-4 py-3 text-gray-600 text-xs">
                          <span>{addr1}</span>
                          {addr2 && <span className="block text-gray-400 mt-0.5">({addr2})</span>}
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                          {doorbells || <span className="text-gray-400">–</span>}
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                          {phones || <span className="text-gray-400">–</span>}
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-xs max-w-32 truncate">{r.notes || <span className="text-gray-400">–</span>}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                          {new Date(r.submitted_at).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <DeleteSurvey surveyId={surveyId} adminToken={adminToken} count={responses.length} onDeleted={() => setDeleted(true)} />
      </div>
      <LegalLinks className="pb-8 px-4" />
    </div>
  )
}
