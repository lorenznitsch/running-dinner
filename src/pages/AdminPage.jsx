import { useState, useEffect, useCallback } from 'react'
import { useParams, useSearchParams, useNavigate, useLocation, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { clearDraft, loadDraft } from '../lib/draft'
import { fetchResponses, fetchSurvey, formatAddress, responsesToTeams, surveyToConfig, rowToDinner, dinnerToRow, updateSurvey } from '../lib/survey'
import { adminPath, forgetDinner, rememberDinner } from '../lib/myDinners'
import { joinNames, parseCourses } from '../utils/algorithm'
import CopyButton from '../components/CopyButton'
import DietTag from '../components/DietTag'
import Dialog from '../components/Dialog'
import DinnerFields from '../components/DinnerFields'
import LanguageSwitch from '../components/LanguageSwitch'
import LegalLinks from '../components/LegalLinks'
import Logo from '../components/Logo'
import ResponseEditor from '../components/ResponseEditor'
import { useLang } from '../lib/i18n'

const courseList = (raw, course) => parseCourses(raw).map(course).join(', ')

function exportCsv(responses, eventName, { tr, course, diet }) {
  const header = tr(['Namen', 'Gruppengröße', 'E-Mail', 'E-Mail 2', 'Ernährung', 'Allergien', 'Adresse 1', 'Klingelschild 1', 'Adresse 2', 'Klingelschild 2', 'Telefon 1', 'Telefon 2', 'Hinweise', 'Name Gast 3', 'Handynummer Gast 3', 'E-Mail Gast 3', 'Kann nicht kochen'],
  // Diese Spalten erkennt auch der CSV-Import
  ['Names', 'Group size', 'Email', 'Email 2', 'Diet', 'Allergies', 'Address 1', 'Doorbell 1', 'Address 2', 'Doorbell 2', 'Phone 1', 'Phone 2', 'Notes', 'Name 3', 'Phone 3', 'Email 3', 'Cannot cook'])
  const rows = responses.map(r => {
    const addr1 = formatAddress(r, 1) || r.address || ''
    const addr2 = formatAddress(r, 2)
    return [
      r.names, r.group_size || 2, r.email || '', r.email2 || '', diet(r.diet), r.allergies || '',
      addr1, r.doorbell1 || r.doorbell || '',
      addr2, r.doorbell2 || '',
      r.phone1 || r.phone || '', r.phone2 || '', r.notes || '',
      r.name3 || '', r.phone3 || '', r.email3 || '', courseList(r.cannot_cook, course),
    ]
  })
  const csv = [header, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')

  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `running-dinner-${eventName || tr('anmeldungen', 'registrations')}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

/** Dinner samt Anmeldungen endgültig löschen, mit Rückfrage */
function DeleteSurvey({ surveyId, adminToken, count, onDeleted }) {
  const { tr } = useLang()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    setError(false)
    const { data, error: dbError } = await supabase
      .rpc('delete_survey', { sid: surveyId })
      .setHeader('x-admin-token', adminToken)
    setDeleting(false)
    if (dbError || data !== true) {
      setError(true)
      return
    }
    // Der Plan-Zwischenstand in diesem Browser enthält dieselben Daten
    if (loadDraft()?.surveyId === surveyId) clearDraft()
    forgetDinner(surveyId)
    onDeleted()
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 mt-6">
      <h2 className="font-display text-gray-900 text-lg">{tr('Dinner löschen', 'Delete dinner')}</h2>
      <p className="text-sm text-gray-500 mt-1 mb-4">
        {tr('Lösche das Dinner, wenn der Abend vorbei ist und du die Daten deiner Gäste nicht mehr brauchst.', 'Delete the dinner once the evening is over and you no longer need your guests’ data.')}
      </p>
      {!confirming ? (
        <button onClick={() => setConfirming(true)}
          className="btn btn-sm btn-secondary text-red-700">
          {tr('Dinner und Anmeldungen löschen', 'Delete dinner and registrations')}
        </button>
      ) : (
        <div role="alertdialog" aria-label={tr('Dinner löschen', 'Delete dinner')} className="notice notice-error">
          <p className="text-sm text-red-900 mb-3">
            {tr(
              `Das Dinner und ${count === 1 ? 'eine Anmeldung' : `alle ${count} Anmeldungen`} werden endgültig gelöscht. Das lässt sich nicht rückgängig machen. Heruntergeladene Dateien und verschickte Nachrichten bleiben bestehen.`,
              `The dinner and ${count === 1 ? 'one registration' : `all ${count} registrations`} will be permanently deleted. This cannot be undone. Downloaded files and sent messages are not affected.`)}
          </p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { setConfirming(false); setError(false) }} disabled={deleting}
              className="btn btn-sm btn-secondary">{tr('Abbrechen', 'Cancel')}</button>
            <button onClick={handleDelete} disabled={deleting}
              className="btn btn-sm btn-danger">
              {deleting ? tr('Wird gelöscht…', 'Deleting…') : tr('Endgültig löschen', 'Delete permanently')}
            </button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-red-700 mt-3">{tr('Das Dinner konnte nicht gelöscht werden. Es wurde nichts entfernt. Bitte versuche es später noch einmal.', 'The dinner could not be deleted. Nothing was removed. Please try again later.')}</p>}
    </div>
  )
}

/** Eckdaten ändern */
function EditDinner({ survey, adminToken, onClose, onSaved }) {
  const { tr } = useLang()
  const [form, setForm] = useState(() => rowToDinner(survey))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await updateSurvey(survey.id, adminToken, dinnerToRow(form))
      onSaved()
    } catch (err) {
      console.error(err)
      setError(true)
      setBusy(false)
    }
  }
  return (
    <Dialog title={tr('Angaben ändern', 'Edit details')} onClose={onClose} closeOnBackdrop={false}>
      <form onSubmit={save}>
        <DinnerFields form={form} set={(key, val) => setForm(f => ({ ...f, [key]: val }))} />
        {error && <div role="alert" className="notice notice-error mt-5">{tr('Die Änderungen konnten nicht gespeichert werden. Bitte versuche es später noch einmal.', 'The changes could not be saved. Please try again later.')}</div>}
        <button type="submit" disabled={busy} className="btn btn-primary w-full mt-6">{busy ? tr('Wird gespeichert…', 'Saving…') : tr('Speichern', 'Save')}</button>
      </form>
    </Dialog>
  )
}

/** Öffnet das eigene Mailprogramm mit beiden Links; die Adresse trägt man dort selbst ein. */
function buildMailto({ name, guestUrl, adminUrl, tr }) {
  const subject = `${tr('Verwaltungslink', 'Admin link')}: ${name}`
  const body = [tr('Dein Verwaltungslink (nicht weitergeben):', 'Your admin link (do not share):'), adminUrl, '', tr('Link für die Gäste:', 'Link for guests:'), guestUrl].join('\r\n')
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

function LinkLine({ label, hint, url, children }) {
  const { tr } = useLang()
  return (
    <div className="min-w-0">
      <p className="font-semibold text-gray-900">{label}</p>
      <p className="text-sm text-gray-500 mb-2">{hint}</p>
      <input readOnly aria-label={label} value={url} onFocus={e => e.target.select()}
        className="w-full text-sm bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-gray-700 truncate mb-2" />
      <div className="flex flex-wrap gap-2"><CopyButton text={url} label={tr('Link kopieren', 'Copy link')} />{children}</div>
    </div>
  )
}

/** Eine Anmeldung: das Wichtigste auf einen Blick, Kontaktdaten zum Aufklappen */
function ResponseItem({ r, onEdit }) {
  const { tr, locale, course } = useLang()
  const address2 = formatAddress(r, 2) || r.address2
  const cannot = courseList(r.cannot_cook, course)
  const phones = [r.phone1 || r.phone, r.phone2, r.phone3].filter(Boolean)
  const mails = [r.email, r.email2, r.email3].filter(Boolean)
  const name = joinNames(r.names, r.group_size === 3 ? r.name3 : '')
  return (
    <li className="px-5 sm:px-6 py-4 flex items-start justify-between gap-4">
      <div className="min-w-0 text-sm text-gray-700 space-y-1 break-words">
        <p className="flex flex-wrap items-center gap-2 font-semibold text-base text-gray-900">
          <span className="min-w-0">{name}</span>
          {r.group_size === 3 && <span className="tag">{tr('zu dritt', '3 people')}</span>}
          <DietTag diet={r.diet} />
        </p>
        <p>{formatAddress(r, 1) || r.address || tr('Keine Adresse', 'No address')}{(r.doorbell1 || r.doorbell) && `, ${tr('Klingel', 'doorbell')}: ${r.doorbell1 || r.doorbell}`}</p>
        {address2 && <p>{tr('Zweite Adresse', 'Second address')}: {address2}{r.doorbell2 && `, ${tr('Klingel', 'doorbell')}: ${r.doorbell2}`}</p>}
        {r.allergies && <p><strong>{tr('Allergien:', 'Allergies:')}</strong> {r.allergies}</p>}
        {cannot && <p><strong>{tr('Kann nicht kochen:', 'Cannot cook:')}</strong> {cannot}</p>}
        {r.notes && <p><strong>{tr('Hinweis:', 'Note:')}</strong> {r.notes}</p>}
        <details>
          <summary className="text-gray-500 underline py-1">{tr('Kontakt', 'Contact')}</summary>
          <div className="space-y-1 pt-1">
            {phones.map(phone => <p key={phone}><a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="underline text-accent">{phone}</a></p>)}
            {mails.map(mail => <p key={mail}><a href={`mailto:${mail}`} className="underline text-accent">{mail}</a></p>)}
            <p className="text-gray-500">{tr('Angemeldet am', 'Registered on')} {new Date(r.submitted_at).toLocaleDateString(locale, { day: 'numeric', month: 'long' })}</p>
          </div>
        </details>
      </div>
      <button onClick={onEdit} aria-label={tr(`Anmeldung von ${name} bearbeiten`, `Edit registration of ${name}`)} className="btn btn-sm btn-secondary flex-shrink-0">{tr('Bearbeiten', 'Edit')}</button>
    </li>
  )
}

export default function AdminPage() {
  const i18n = useLang()
  const { tr, locale } = i18n
  const { surveyId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const justCreated = Boolean(useLocation().state?.created)
  const adminToken = searchParams.get('token')

  const [survey, setSurvey] = useState(null)
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [accessError, setAccessError] = useState(null) // [deutsch, englisch]
  const [deleted, setDeleted] = useState(false)
  const [editing, setEditing] = useState(null) // Anmeldung
  const [editDinner, setEditDinner] = useState(false)
  const [toggleError, setToggleError] = useState(false)

  const fetchData = useCallback(async () => {
    try {
      if (!adminToken) { setAccessError(['Der Link ist unvollständig. Öffne den ganzen Verwaltungslink.', 'The link is incomplete. Please open the full admin link.']); return }
      const surveyData = await fetchSurvey(surveyId, adminToken)
      if (!surveyData) { setAccessError(['Dieses Dinner gibt es nicht oder es wurde gelöscht.', 'This dinner does not exist or has been deleted.']); forgetDinner(surveyId); return }

      // Token prüfen: Ein falscher Token liefert sonst nur eine leere Liste.
      // Fehlt die Funktion in der Datenbank (Migration 004), geht es ohne Prüfung weiter.
      const { data: isAdmin, error: checkError } = await supabase
        .rpc('is_survey_admin', { sid: surveyId })
        .setHeader('x-admin-token', adminToken)
      if (!checkError && isAdmin === false) {
        setAccessError(['Der Verwaltungslink ist ungültig. Prüfe, ob du ihn vollständig kopiert hast.', 'The admin link is invalid. Please check that you copied all of it.'])
        return
      }
      setResponses(await fetchResponses(surveyId, adminToken))
      setSurvey(surveyData)
      rememberDinner({ id: surveyId, token: adminToken, name: surveyData.event_name, date: surveyData.event_date })
    } catch {
      setAccessError(['Die Anmeldungen konnten nicht geladen werden. Bitte versuche es später noch einmal.', 'The registrations could not be loaded. Please try again later.'])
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
    setToggleError(false)
    try {
      await updateSurvey(surveyId, adminToken, { closed: !survey.closed })
      await fetchData()
    } catch (err) {
      console.error(err)
      setToggleError(true)
    }
  }

  // ── Error / Loading ──────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-gray-400">
          <p>{tr('Lade dein Dinner…', 'Loading your dinner…')}</p>
        </div>
      </div>
    )
  }

  if (deleted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <h1 className="text-2xl font-display text-gray-900 mb-3">{tr('Dinner gelöscht', 'Dinner deleted')}</h1>
          <p className="text-gray-500 mb-6">{tr('Das Dinner und alle Anmeldungen sind gelöscht. Beide Links funktionieren nicht mehr.', 'The dinner and all registrations have been deleted. Both links no longer work.')}</p>
          <Link to="/" className="text-sm font-semibold text-accent">{tr('← Zur Startseite', '← Back to home')}</Link>
          <div className="mt-8"><LanguageSwitch /></div>
        </div>
      </div>
    )
  }

  if (accessError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <h1 className="text-2xl font-display text-gray-900 mb-3">{tr('Kein Zugriff', 'No access')}</h1>
          <p className="text-gray-500 mb-6">{tr(...accessError)}</p>
          <Link to="/" className="text-sm font-semibold text-accent">{tr('← Zur Startseite', '← Back to home')}</Link>
          <div className="mt-8"><LanguageSwitch /></div>
        </div>
      </div>
    )
  }

  // ── Verwaltung ───────────────────────────────────────────────────────────────

  const guestUrl = `${window.location.origin}/survey/${surveyId}`
  const adminUrl = `${window.location.origin}${adminPath(surveyId, adminToken)}`
  const name = survey.event_name || 'Running Dinner'
  const dinner = rowToDinner(survey)
  const date = survey.event_date && new Date(`${survey.event_date}T12:00:00`).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const missing = 3 - responses.length

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-4"><Logo /><LanguageSwitch /></div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10 space-y-6">
        {justCreated && (
          <div className="notice" role="status">
            <p className="font-semibold text-accent text-base mb-1">{tr('Dein Dinner ist angelegt.', 'Your dinner has been created.')}</p>
            <p>{tr('Schicke jetzt den Link für Gäste herum. Sichere dir auch den Verwaltungslink: Nur damit kommst du von anderen Geräten wieder hierher.', 'Now send the guest link around. Keep your admin link safe too: it is the only way back here from other devices.')}</p>
          </div>
        )}

        <section className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6">
          <h1 className="text-3xl font-display text-gray-900 break-words">{name}</h1>
          <p className="text-gray-600 mt-2">{[date, tr(`${dinner.timeStarter}, ${dinner.timeMain} und ${dinner.timeDessert} Uhr`, `${dinner.timeStarter}, ${dinner.timeMain} and ${dinner.timeDessert}`)].filter(Boolean).join(' · ')}</p>
          <button onClick={() => setEditDinner(true)} className="text-sm font-semibold text-gray-500 hover:text-gray-900 underline min-h-10">{tr('Angaben ändern', 'Edit details')}</button>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 grid sm:grid-cols-2 gap-6">
          <LinkLine label={tr('Link für Gäste', 'Link for guests')} hint={tr('Zum Weiterschicken. Hier melden sich die Teams an.', 'Share this one. Teams use it to register.')} url={guestUrl} />
          <LinkLine label={tr('Dein Verwaltungslink', 'Your admin link')} hint={tr('Nur für dich, bitte nicht weitergeben.', 'Just for you, please do not share it.')} url={adminUrl}>
            <a href={buildMailto({ name, guestUrl, adminUrl, tr })} className="btn btn-sm btn-secondary">{tr('An mich mailen', 'Email it to me')}</a>
          </LinkLine>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100">
          <div className="px-5 sm:px-6 py-5 border-b border-gray-100">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-display text-gray-900">{responses.length === 1 ? tr('1 Anmeldung', '1 registration') : `${responses.length} ${tr('Anmeldungen', 'registrations')}`}</h2>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => { setRefreshing(true); fetchData() }} disabled={refreshing} className="btn btn-sm btn-secondary">{refreshing ? tr('Aktualisiere…', 'Refreshing…') : tr('Aktualisieren', 'Refresh')}</button>
                <button onClick={() => exportCsv(responses, survey.event_name, i18n)} disabled={responses.length === 0} className="btn btn-sm btn-secondary">{tr('Als CSV', 'As CSV')}</button>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {survey.is_open ? tr('Die Anmeldung ist offen.', 'Registration is open.') : survey.closed ? tr('Die Anmeldung ist geschlossen.', 'Registration is closed.') : tr('Der Termin ist vorbei, die Anmeldung ist geschlossen.', 'The date has passed, registration is closed.')}{' '}
              {(survey.is_open || survey.closed) && (
                <button onClick={toggleClosed} className="font-semibold underline hover:text-gray-900 min-h-10">{survey.closed ? tr('Wieder öffnen', 'Reopen') : tr('Anmeldung schließen', 'Close registration')}</button>
              )}
            </p>
            {toggleError && <p role="alert" className="text-sm text-red-700">{tr('Das hat nicht geklappt. Bitte versuche es später noch einmal.', 'That did not work. Please try again later.')}</p>}
          </div>
          {responses.length === 0
            ? <p className="text-gray-500 text-center px-5 py-10">{tr('Noch niemand angemeldet. Schicke deinen Gästen den Link oben.', 'No registrations yet. Send your guests the link above.')}</p>
            : <ul className="divide-y divide-gray-100">{responses.map(r => <ResponseItem key={r.id} r={r} onEdit={() => setEditing(r)} />)}</ul>}
          <div className="px-5 sm:px-6 py-5 border-t border-gray-100">
            <button onClick={openPlanner} disabled={missing > 0 && !hasPlan} className="btn btn-primary w-full">{hasPlan ? tr('Weiter am Plan arbeiten →', 'Continue working on the plan →') : tr('Plan erstellen →', 'Create plan →')}</button>
            {missing > 0 && !hasPlan && (
              <p className="text-sm text-gray-500 mt-2 text-center">{tr(`Ab 3 Teams möglich, ${missing === 1 ? 'eins fehlt' : `${missing} fehlen`} noch. Am besten klappt es ab 9 Teams.`, `Possible from 3 teams, ${missing} more needed. It works best with 9 or more teams.`)}</p>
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
