import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import CsvImport from '../components/planner/CsvImport'
import DetailsStep from '../components/planner/DetailsStep'
import PlanStep from '../components/planner/PlanStep'
import SendStep from '../components/planner/SendStep'
import { useRegistrations } from '../components/planner/useRegistrations'
import Dialog from '../components/Dialog'
import LegalLinks from '../components/LegalLinks'
import Logo from '../components/Logo'
import { clearDraft, loadDraft, saveDraft } from '../lib/draft'
import { adminPath, loadDinners } from '../lib/myDinners'
import { createPlan, DEFAULT_CONFIG, placesAreOutdated, planIsOutdated, refreshPlan, reshuffle } from '../lib/planner'
import { ACCENT, LINE } from '../lib/theme'

const STEPS = ['Angaben', 'Plan', 'Verschicken']

function StepIndicator({ current, onSelect }) {
  return (
    <ol className="flex gap-2 mb-6">
      {STEPS.map((label, i) => {
        const nr = i + 1
        const done = nr < current
        const text = `${nr}. ${label}`
        return (
          <li key={label} className="flex-1 min-w-0" aria-current={nr === current ? 'step' : undefined}>
            <div className="h-1.5 rounded-full mb-1" style={{ backgroundColor: nr <= current ? ACCENT : LINE }} />
            {done
              ? <button onClick={() => onSelect(nr)} className="text-sm text-accent underline min-h-8">{text}</button>
              : <span className={`inline-flex items-center text-sm min-h-8 ${nr === current ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>{text}</span>}
          </li>
        )
      })}
    </ol>
  )
}

/** Was sich an den Anmeldungen geändert hat, seit der Plan begonnen wurde */
function RegistrationNews({ news, willRemix, onApply }) {
  const names = list => list.map(t => t.names).join(', ')
  return (
    <div className="notice notice-warn mb-4" role="status">
      <p className="font-semibold">Bei den Anmeldungen hat sich etwas geändert</p>
      <ul className="list-disc pl-5 my-1 break-words">
        {news.added.length > 0 && <li>Neu: {names(news.added)}</li>}
        {news.removed.length > 0 && <li>Entfernt: {names(news.removed)}</li>}
        {news.changed.length > 0 && <li>Angaben geändert: {names(news.changed)}</li>}
        {news.detailsChanged && <li>Angaben zum Abend geändert</li>}
      </ul>
      {willRemix && <p>Der Plan wird dafür neu gemischt, Änderungen von Hand gehen verloren.</p>}
      <button onClick={onApply} className="btn btn-sm btn-primary mt-2">Übernehmen</button>
    </div>
  )
}

function Progress({ done, total }) {
  return (
    <div role="status" className="py-8 text-center">
      <p className="font-display text-xl text-gray-900 mb-2">Dein Plan entsteht…</p>
      <p className="text-gray-600 mb-4">{total > 0 ? `Adresse ${done + 1} von ${total} wird gesucht. Das dauert etwa eine Sekunde pro Adresse.` : 'Gleich fertig.'}</p>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div className="h-2 rounded-full transition-all" style={{ width: `${total > 0 ? (done / total) * 100 : 100}%`, backgroundColor: ACCENT }} />
      </div>
    </div>
  )
}

const withDefaults = config => ({ ...DEFAULT_CONFIG, ...config })
const fromInjected = injected => ({
  step: injected ? 1 : 0,
  teams: injected?.teams ?? null,
  config: withDefaults({ ...injected?.config, ...(injected && { fromSurvey: injected.config }) }),
  plan: null,
  sent: {},
  startId: injected?.startId ?? null,
  surveyId: injected?.surveyId ?? null,
  adminToken: injected?.adminToken ?? null,
})
const fromDraft = draft => ({
  ...draft,
  config: withDefaults(draft.config),
  sent: draft.sent ?? {},
  // Ältere Zwischenstände enthalten den Verwaltungslink noch nicht
  adminToken: draft.adminToken ?? loadDinners().find(d => d.id === draft.surveyId)?.token ?? null,
})

export default function ToolPage() {
  const navigate = useNavigate()
  // Teams von der Verwaltungsseite (React Router State, bleibt beim Neuladen erhalten)
  const location = useLocation()
  const injected = location.state?.teams ? location.state : null

  const [draft] = useState(loadDraft)
  // Neuer Start, aber es gibt noch einen anderen Zwischenstand: erst fragen
  const [asking, setAsking] = useState(Boolean(injected && draft && draft.startId !== injected.startId))
  const [state, setState] = useState(() => (draft && !asking ? fromDraft(draft) : fromInjected(injected)))
  const { step, teams, config, plan, sent, startId, surveyId, adminToken } = state
  const update = changes => setState(s => ({ ...s, ...(typeof changes === 'function' ? changes(s) : changes) }))
  const setConfig = (key, val) => update(s => ({ config: { ...s.config, [key]: val } }))

  const [progress, setProgress] = useState(null) // { done, total }, solange Adressen gesucht werden
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (!asking && teams) saveDraft({ step, teams, config, plan, startId, surveyId, adminToken, sent })
  }, [asking, step, teams, config, plan, startId, surveyId, adminToken, sent])
  useEffect(() => { window.scrollTo(0, 0) }, [step])

  const news = useRegistrations({ surveyId, adminToken, teams, config, active: !asking })

  /** Plan mit diesen Teams und Angaben erstellen oder, wenn möglich, mit gleichen Tischen behalten */
  const preparePlan = async (newTeams, newConfig, keep) => {
    setError('')
    setProgress({ done: 0, total: 0 })
    const onProgress = (done, total) => setProgress({ done, total })
    try {
      const next = keep
        ? await refreshPlan(plan, newTeams, newConfig, onProgress)
        : await createPlan(newTeams, newConfig, plan, onProgress)
      update(s => ({ teams: newTeams, config: newConfig, plan: next, step: Math.max(2, s.step) }))
    } catch (err) {
      console.error(err)
      setError('Der Plan konnte nicht erstellt werden. Bitte versuche es noch einmal.')
    } finally {
      setProgress(null)
    }
  }

  const outdated = Boolean(plan) && planIsOutdated(plan, teams, config)
  const goToPlan = () => {
    if (!plan || outdated) preparePlan(teams, config, false)
    else if (placesAreOutdated(plan, config)) preparePlan(teams, config, true)
    else update({ step: 2 })
  }

  // Neue Anmeldungen übernehmen
  const newConfig = news && withDefaults({
    ...config,
    ...Object.fromEntries(Object.entries(news.details).filter(([, v]) => v !== undefined)),
    fromSurvey: news.fromSurvey,
    exclusions: config.exclusions.filter(pair => pair.every(id => news.teams.some(t => t.id === id))),
  })
  const willRemix = Boolean(news && plan) && planIsOutdated(plan, news.teams, newConfig)
  const applyNews = () => {
    const removed = new Set(news.removed.map(t => String(t.id)))
    const newSent = Object.fromEntries(Object.entries(sent).filter(([id]) => !removed.has(id)))
    const incomplete = newConfig.dessertMode === 'shared' && !newConfig.dessertAddress
    if (!plan || news.teams.length < 3 || incomplete) {
      update({ teams: news.teams, config: newConfig, sent: newSent, plan: news.teams.length < 3 ? null : plan, step: 1 })
      return
    }
    update({ sent: newSent })
    // In den Angaben erst nur übernehmen, der Plan folgt mit „Weiter“
    if (step === 1 && willRemix) update({ teams: news.teams, config: newConfig })
    else preparePlan(news.teams, newConfig, !willRemix)
  }

  const discard = () => {
    clearDraft()
    setConfirmDelete(false)
    if (asking) { setAsking(false); return } // die neuen Anmeldungen sind schon geladen
    if (surveyId && adminToken) { navigate(adminPath(surveyId, adminToken), { replace: true }); return }
    setState(fromInjected(null))
    window.history.replaceState({ ...window.history.state, usr: null }, '')
  }
  const continueDraft = () => {
    // Als Zwischenstand dieses Starts merken, damit nach dem Neuladen nicht erneut gefragt wird
    setState({ ...fromDraft(draft), startId: injected.startId })
    setAsking(false)
  }

  const registrationsPath = surveyId && adminToken ? adminPath(surveyId, adminToken) : null
  const card = 'bg-white rounded-2xl border border-gray-100 p-5 sm:p-8'

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <Logo />
          {registrationsPath && !asking && <Link to={registrationsPath} className="text-sm font-semibold text-accent underline whitespace-nowrap"><span className="hidden sm:inline">Zurück zu den </span>Anmeldungen</Link>}
        </div>
      </nav>
      <main className="max-w-3xl mx-auto px-4 py-8">
        {asking ? (
          <div className={card}>
            <h1 className="text-2xl font-display text-gray-900 mb-2">Du hast noch einen anderen Plan in Arbeit</h1>
            <p className="text-gray-500 mb-6">
              Er ist vom {new Date(draft.savedAt).toLocaleString('de-DE', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} Uhr
              und hat {draft.teams.length} Teams. Es gibt immer nur einen Plan pro Browser. Wenn du neu beginnst, wird er gelöscht.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={discard} className="btn btn-secondary flex-1">Neu beginnen mit {injected.teams.length} Anmeldungen</button>
              <button onClick={continueDraft} className="btn btn-primary flex-1">Am alten Plan weiterarbeiten</button>
            </div>
          </div>
        ) : (
          <>
            {step > 0 && <StepIndicator current={step} onSelect={nr => !progress && update({ step: nr })} />}
            {news && !progress && <RegistrationNews news={news} willRemix={willRemix} onApply={applyNews} />}
            {error && <div role="alert" className="notice notice-error mb-4">{error}</div>}
            <div className={card}>
              {progress ? <Progress {...progress} /> : (
                <>
                  {step === 0 && <CsvImport onNext={t => update({ ...fromInjected(null), teams: t, step: 1 })} />}
                  {step === 1 && (
                    <DetailsStep teams={teams} config={config} set={setConfig} hasPlan={Boolean(plan)} outdated={outdated} onNext={goToPlan}
                      back={registrationsPath
                        ? <Link to={registrationsPath} className="btn btn-secondary flex-1">← Anmeldungen</Link>
                        : !surveyId && <button type="button" onClick={() => update({ step: 0 })} className="btn btn-secondary flex-1">← Andere Datei</button>} />
                  )}
                  {step === 2 && (
                    <PlanStep plan={plan} config={config} onChange={next => update({ plan: next })}
                      onReshuffle={() => update({ plan: reshuffle(plan, config) })}
                      registrations={registrationsPath && <Link to={registrationsPath} className="font-semibold underline">Anmeldung bearbeiten</Link>}
                      onBack={() => update({ step: 1 })} onNext={() => update({ step: 3 })} />
                  )}
                  {step === 3 && (
                    <SendStep plan={plan} config={config} set={setConfig} sent={sent}
                      setSent={change => update(s => ({ sent: change(s.sent) }))} onBack={() => update({ step: 2 })} />
                  )}
                </>
              )}
            </div>
            {teams && !progress && (
              <p className="text-sm text-gray-500 text-center mt-4">
                Dein Plan wird automatisch gespeichert, aber nur in diesem Browser.{' '}
                <button onClick={() => setConfirmDelete(true)} className="underline hover:text-gray-900">Plan löschen</button>
              </p>
            )}
          </>
        )}
      </main>
      <LegalLinks className="pb-8 px-4" />

      {confirmDelete && (
        <Dialog title="Plan löschen?" onClose={() => setConfirmDelete(false)}>
          <p className="text-gray-600 mb-5">
            Plan und Einstellungen werden aus diesem Browser gelöscht.{surveyId ? ' Die Anmeldungen bleiben erhalten.' : ' Deine CSV-Datei kannst du jederzeit wieder hochladen.'}
          </p>
          <div className="flex gap-2">
            <button onClick={() => setConfirmDelete(false)} className="btn btn-sm btn-secondary flex-1">Abbrechen</button>
            <button onClick={discard} className="btn btn-sm btn-danger flex-1">Löschen</button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
