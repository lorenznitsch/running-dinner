import { useState, useEffect, useCallback } from 'react'
import { useParams, useSearchParams, useNavigate, useLocation, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { clearDraft, loadDraft } from '../lib/draft'
import { fetchResponses, fetchSurvey, formatAddress, responsesToTeams, surveyToConfig, rowToDinner, dinnerToRow, updateSurvey } from '../lib/survey'
import { adminPath, forgetDinner, rememberDinner } from '../lib/myDinners'
import { COURSE_NAMES, joinNames, parseCourses } from '../utils/algorithm'
import CopyButton from '../components/CopyButton'
import DietTag from '../components/DietTag'
import Dialog from '../components/Dialog'
import DinnerFields from '../components/DinnerFields'
import LegalLinks from '../components/LegalLinks'
import Logo from '../components/Logo'
import ResponseEditor from '../components/ResponseEditor'

const courseList = raw => parseCourses(raw).map(c => COURSE_NAMES[c]).join(', ')

function exportCsv(responses, eventName) {
  const header = ['Namen', 'Gruppengröße', 'E-Mail', 'E-Mail 2', 'Ernährung', 'Allergien', 'Adresse 1', 'Klingelschild 1', 'Adresse 2', 'Klingelschild 2', 'Telefon 1', 'Telefon 2', 'Hinweise', 'Name Gast 3', 'Handynummer Gast 3', 'E-Mail Gast 3', 'Kann nicht kochen']
  const rows = responses.map(r => {
    const addr1 = formatAddress(r, 1) || r.address || ''
    const addr2 = formatAddress(r, 2)
    return [
      r.names, r.group_size || 2, r.email || '', r.email2 || '', r.diet, r.allergies || '',
      addr1, r.doorbell1 || r.doorbell || '',
      addr2, r.doorbell2 || '',
      r.phone1 || r.phone || '', r.phone2 || '', r.notes || '',
      r.name3 || '', r.phone3 || '', r.email3 || '', courseList(r.cannot_cook),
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

/** Dinner samt Anmeldungen endgültig löschen, mit Rückfrage */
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
      setError('Das Dinner konnte nicht gelöscht werden. Es wurde nichts entfernt. Bitte versuche es später noch einmal.')
      return
    }
    // Der Plan-Zwischenstand in diesem Browser enthält dieselben Daten
    if (loadDraft()?.surveyId === surveyId) clearDraft()
    forgetDinner(surveyId)
    onDeleted()
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 mt-6">
      <h2 className="font-display text-gray-900 text-lg">Dinner löschen</h2>
      <p className="text-sm text-gray-500 mt-1 mb-4">
        Lösche das Dinner, wenn der Abend vorbei ist und du die Daten deiner Gäste nicht mehr brauchst.
      </p>
      {!confirming ? (
        <button onClick={() => setConfirming(true)}
          className="btn btn-sm btn-secondary text-red-700">
          Dinner und Anmeldungen löschen
        </button>
      ) : (
        <div role="alertdialog" aria-label="Dinner löschen" className="notice notice-error">
          <p className="text-sm text-red-900 mb-3">
            Das Dinner und {count === 1 ? 'eine Anmeldung' : `alle ${count} Anmeldungen`} werden endgültig gelöscht.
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

/** Eckdaten ändern */
function EditDinner({ survey, adminToken, onClose, onSaved }) {
  const [form, setForm] = useState(() => rowToDinner(survey))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await updateSurvey(survey.id, adminToken, dinnerToRow(form))
      onSaved()
    } catch (err) {
      console.error(err)
      setError('Die Änderungen konnten nicht gespeichert werden. Bitte versuche es später noch einmal.')
      setBusy(false)
    }
  }
  return (
    <Dialog title="Angaben ändern" onClose={onClose} closeOnBackdrop={false}>
      <form onSubmit={save}>
        <DinnerFields form={form} set={(key, val) => setForm(f => ({ ...f, [key]: val }))} />
        {error && <div role="alert" className="notice notice-error mt-5">{error}</div>}
        <button type="submit" disabled={busy} className="btn btn-primary w-full mt-6">{busy ? 'Wird gespeichert…' : 'Speichern'}</button>
      </form>
    </Dialog>
  )
}

/** Öffnet das eigene Mailprogramm mit beiden Links; die Adresse trägt man dort selbst ein. */
function buildMailto({ name, guestUrl, adminUrl }) {
  const subject = `Verwaltungslink: ${name}`
  const body = ['Dein Verwaltungslink (nicht weitergeben):', adminUrl, '', 'Link für die Gäste:', guestUrl].join('\r\n')
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

function LinkLine({ label, hint, url, children }) {
  return (
    <div className="min-w-0">
      <p className="font-semibold text-gray-900">{label}</p>
      <p className="text-sm text-gray-500 mb-2">{hint}</p>
      <input readOnly aria-label={label} value={url} onFocus={e => e.target.select()}
        className="w-full text-sm bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-gray-700 truncate mb-2" />
      <div className="flex flex-wrap gap-2"><CopyButton text={url} label="Link kopieren" />{children}</div>
    </div>
  )
}

/** Eine Anmeldung: das Wichtigste auf einen Blick, Kontaktdaten zum Aufklappen */
function ResponseItem({ r, onEdit }) {
  const address2 = formatAddress(r, 2) || r.address2
  const cannot = courseList(r.cannot_cook)
  const phones = [r.phone1 || r.phone, r.phone2, r.phone3].filter(Boolean)
  const mails = [r.email, r.email2, r.email3].filter(Boolean)
  const name = joinNames(r.names, r.group_size === 3 ? r.name3 : '')
  return (
    <li className="px-5 sm:px-6 py-4 flex items-start justify-between gap-4">
      <div className="min-w-0 text-sm text-gray-700 space-y-1 break-words">
        <p className="flex flex-wrap items-center gap-2 font-semibold text-base text-gray-900">
          <span className="min-w-0">{name}</span>
          {r.group_size === 3 && <span className="tag">zu dritt</span>}
          <DietTag diet={r.diet} />
        </p>
        <p>{formatAddress(r, 1) || r.address || 'Keine Adresse'}{(r.doorbell1 || r.doorbell) && `, Klingel: ${r.doorbell1 || r.doorbell}`}</p>
        {address2 && <p>Zweite Adresse: {address2}{r.doorbell2 && `, Klingel: ${r.doorbell2}`}</p>}
        {r.allergies && <p><strong>Allergien:</strong> {r.allergies}</p>}
        {cannot && <p><strong>Kann nicht kochen:</strong> {cannot}</p>}
        {r.notes && <p><strong>Hinweis:</strong> {r.notes}</p>}
        <details>
          <summary className="text-gray-500 underline py-1">Kontakt</summary>
          <div className="space-y-1 pt-1">
            {phones.map(phone => <p key={phone}><a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="underline text-accent">{phone}</a></p>)}
            {mails.map(mail => <p key={mail}><a href={`mailto:${mail}`} className="underline text-accent">{mail}</a></p>)}
            <p className="text-gray-500">Angemeldet am {new Date(r.submitted_at).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}</p>
          </div>
        </details>
      </div>
      <button onClick={onEdit} aria-label={`Anmeldung von ${name} bearbeiten`} className="btn btn-sm btn-secondary flex-shrink-0">Bearbeiten</button>
    </li>
  )
}

export default function AdminPage() {
  const { surveyId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const justCreated = Boolean(useLocation().state?.created)
  const adminToken = searchParams.get('token')

  const [survey, setSurvey] = useState(null)
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [accessError, setAccessError] = useState('')
  const [deleted, setDeleted] = useState(false)
  const [editing, setEditing] = useState(null) // Anmeldung
  const [editDinner, setEditDinner] = useState(false)
  const [toggleError, setToggleError] = useState('')

  const fetchData = useCallback(async (showRefreshing = false) => {
    if (!adminToken) { setAccessError('Der Link ist unvollständig. Öffne den ganzen Verwaltungslink.'); setLoading(false); return }
    if (showRefreshing) setRefreshing(true)

    try {
      const surveyData = await fetchSurvey(surveyId, adminToken)
      if (!surveyData) { setAccessError('Dieses Dinner gibt es nicht oder es wurde gelöscht.'); forgetDinner(surveyId); return }

      // Token prüfen: Ein falscher Token liefert sonst nur eine leere Liste.
      // Fehlt die Funktion in der Datenbank (Migration 004), geht es ohne Prüfung weiter.
      const { data: isAdmin, error: checkError } = await supabase
        .rpc('is_survey_admin', { sid: surveyId })
        .setHeader('x-admin-token', adminToken)
      if (!checkError && isAdmin === false) {
        setAccessError('Der Verwaltungslink ist ungültig. Prüfe, ob du ihn vollständig kopiert hast.')
        return
      }
      setResponses(await fetchResponses(surveyId, adminToken))
      setSurvey(surveyData)
      rememberDinner({ id: surveyId, token: adminToken, name: surveyData.event_name, date: surveyData.event_date })
    } catch {
      setAccessError('Die Anmeldungen konnten nicht geladen werden. Bitte versuche es später noch einmal.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [surveyId, adminToken])

  useEffect(() => { fetchData() }, [fetchData])

  // Gibt es schon einen Plan zu diesem Dinner, geht es dort weiter. Neue Anmeldungen erkennt der Planer selbst.
  const draft = loadDraft()
  const hasPlan = draft?.surveyId === surveyId
  const openPlanner = () => navigate('/tool', {
    state: hasPlan ? null : { teams: responsesToTeams(responses), config: surveyToConfig(survey), surveyId, adminToken, startId: Date.now() },
  })

  const toggleClosed = async () => {
    setToggleError('')
    try {
      await updateSurvey(surveyId, adminToken, { closed: !survey.closed })
      await fetchData()
    } catch (err) {
      console.error(err)
      setToggleError('Das hat nicht geklappt. Bitte versuche es später noch einmal.')
    }
  }

  // ── Error / Loading ──────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-gray-400">
          <p>Lade dein Dinner…</p>
        </div>
      </div>
    )
  }

  if (deleted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <h1 className="text-2xl font-display text-gray-900 mb-3">Dinner gelöscht</h1>
          <p className="text-gray-500 mb-6">Das Dinner und alle Anmeldungen sind gelöscht. Beide Links funktionieren nicht mehr.</p>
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

  // ── Verwaltung ───────────────────────────────────────────────────────────────

  const guestUrl = `${window.location.origin}/survey/${surveyId}`
  const adminUrl = `${window.location.origin}${adminPath(surveyId, adminToken)}`
  const name = survey.event_name || 'Running Dinner'
  const dinner = rowToDinner(survey)
  const date = survey.event_date && new Date(`${survey.event_date}T12:00:00`).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const missing = 3 - responses.length

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-4"><Logo /></div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10 space-y-6">
        {justCreated && (
          <div className="notice" role="status">
            <p className="font-semibold text-accent text-base mb-1">Dein Dinner ist angelegt.</p>
            <p>Schicke jetzt den Link für Gäste herum. Sichere dir auch den Verwaltungslink: Nur damit kommst du von anderen Geräten wieder hierher.</p>
          </div>
        )}

        <section className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6">
          <h1 className="text-3xl font-display text-gray-900 break-words">{name}</h1>
          <p className="text-gray-600 mt-2">{[date, `${dinner.timeStarter}, ${dinner.timeMain} und ${dinner.timeDessert} Uhr`].filter(Boolean).join(' · ')}</p>
          <button onClick={() => setEditDinner(true)} className="text-sm font-semibold text-gray-500 hover:text-gray-900 underline min-h-10">Angaben ändern</button>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 grid sm:grid-cols-2 gap-6">
          <LinkLine label="Link für Gäste" hint="Zum Weiterschicken. Hier melden sich die Teams an." url={guestUrl} />
          <LinkLine label="Dein Verwaltungslink" hint="Nur für dich, bitte nicht weitergeben." url={adminUrl}>
            <a href={buildMailto({ name, guestUrl, adminUrl })} className="btn btn-sm btn-secondary">An mich mailen</a>
          </LinkLine>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100">
          <div className="px-5 sm:px-6 py-5 border-b border-gray-100">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-display text-gray-900">{responses.length === 1 ? '1 Anmeldung' : `${responses.length} Anmeldungen`}</h2>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => fetchData(true)} disabled={refreshing} className="btn btn-sm btn-secondary">{refreshing ? 'Aktualisiere…' : 'Aktualisieren'}</button>
                <button onClick={() => exportCsv(responses, survey.event_name)} disabled={responses.length === 0} className="btn btn-sm btn-secondary">Als CSV</button>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {survey.is_open ? 'Die Anmeldung ist offen.' : survey.closed ? 'Die Anmeldung ist geschlossen.' : 'Der Termin ist vorbei, die Anmeldung ist geschlossen.'}{' '}
              {(survey.is_open || survey.closed) && (
                <button onClick={toggleClosed} className="font-semibold underline hover:text-gray-900 min-h-10">{survey.closed ? 'Wieder öffnen' : 'Anmeldung schließen'}</button>
              )}
            </p>
            {toggleError && <p role="alert" className="text-sm text-red-700">{toggleError}</p>}
          </div>
          {responses.length === 0
            ? <p className="text-gray-500 text-center px-5 py-10">Noch niemand angemeldet. Schicke deinen Gästen den Link oben.</p>
            : <ul className="divide-y divide-gray-100">{responses.map(r => <ResponseItem key={r.id} r={r} onEdit={() => setEditing(r)} />)}</ul>}
          <div className="px-5 sm:px-6 py-5 border-t border-gray-100">
            <button onClick={openPlanner} disabled={missing > 0 && !hasPlan} className="btn btn-primary w-full">{hasPlan ? 'Weiter am Plan arbeiten →' : 'Plan erstellen →'}</button>
            {missing > 0 && !hasPlan && (
              <p className="text-sm text-gray-500 mt-2 text-center">Ab 3 Teams möglich, {missing === 1 ? 'eins fehlt' : `${missing} fehlen`} noch. Am besten klappt es ab 9 Teams.</p>
            )}
          </div>
        </section>

        <DeleteSurvey surveyId={surveyId} adminToken={adminToken} count={responses.length} onDeleted={() => setDeleted(true)} />
      </main>
      <LegalLinks className="pb-8 px-4" />

      {editing && <ResponseEditor response={editing} adminToken={adminToken} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); fetchData() }} />}
      {editDinner && <EditDinner survey={survey} adminToken={adminToken} onClose={() => setEditDinner(false)} onSaved={() => { setEditDinner(false); fetchData() }} />}
    </div>
  )
}
