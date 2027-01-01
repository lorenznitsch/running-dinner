import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import CsvImport from '../components/planner/CsvImport'
import DetailsStep from '../components/planner/DetailsStep'
import PlanStep from '../components/planner/PlanStep'
import SendStep from '../components/planner/SendStep'
import { useRegistrations } from '../components/planner/useRegistrations'
import Dialog from '../components/Dialog'
import LanguageSwitch from '../components/LanguageSwitch'
import LegalLinks from '../components/LegalLinks'
import Logo from '../components/Logo'
import { clearDraft, loadDraft, saveDraft } from '../lib/draft'
import { adminPath, loadDinners } from '../lib/myDinners'
import { createPlan, DEFAULT_CONFIG, placesAreOutdated, planIsOutdated, refreshPlan, reshuffle } from '../lib/planner'
import { ACCENT, LINE } from '../lib/theme'
import { useLang } from '../lib/i18n'

const STEPS = [['Angaben', 'Details'], ['Plan', 'Plan'], ['Verschicken', 'Send']]

function StepIndicator({ current, onSelect }) {
  const { tr } = useLang()
  return (
    <ol className="flex gap-2 mb-6">
      {STEPS.map((labels, i) => {
        const nr = i + 1
        const done = nr < current
        const text = `${nr}. ${tr(...labels)}`
        return (
          <li key={nr} className="flex-1 min-w-0" aria-current={nr === current ? 'step' : undefined}>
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
  const { tr } = useLang()
  const names = list => list.map(t => t.names).join(', ')
  return (
    <div className="notice notice-warn mb-4" role="status">
      <p className="font-semibold">{tr('Bei den Anmeldungen hat sich etwas geändert', 'The registrations have changed')}</p>
      <ul className="list-disc pl-5 my-1 break-words">
        {news.added.length > 0 && <li>{tr('Neu', 'New')}: {names(news.added)}</li>}
        {news.removed.length > 0 && <li>{tr('Entfernt', 'Removed')}: {names(news.removed)}</li>}
        {news.changed.length > 0 && <li>{tr('Angaben geändert', 'Details changed')}: {names(news.changed)}</li>}
        {news.detailsChanged && <li>{tr('Angaben zum Abend geändert', 'Details of the evening changed')}</li>}
      </ul>
      {willRemix && <p>{tr('Der Plan wird dafür neu gemischt, Änderungen von Hand gehen verloren.', 'The plan will be reshuffled for this and manual changes will be lost.')}</p>}
      <button onClick={onApply} className="btn btn-sm btn-primary mt-2">{tr('Übernehmen', 'Apply')}</button>
    </div>
  )
}

function Progress({ done, total }) {
  const { tr } = useLang()
  return (
    <div role="status" className="py-8 text-center">
      <p className="font-display text-xl text-gray-900 mb-2">{tr('Dein Plan entsteht…', 'Creating your plan…')}</p>
      <p className="text-gray-600 mb-4">{total > 0 ? tr(`Adresse ${done + 1} von ${total} wird gesucht. Das dauert etwa eine Sekunde pro Adresse.`, `Looking up address ${done + 1} of ${total}. This takes about a second per address.`) : tr('Gleich fertig.', 'Almost done.')}</p>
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
  // Ältere Zwischenstände: Was schon verschickt ist, war auf Deutsch
  config: withDefaults({ ...(Object.values(draft.sent ?? {}).some(Boolean) && { messageLang: 'de' }), ...draft.config }),
  sent: draft.sent ?? {},
  // Ältere Zwischenstände enthalten den Verwaltungslink noch nicht
  adminToken: draft.adminToken ?? loadDinners().find(d => d.id === draft.surveyId)?.token ?? null,
})

export default function ToolPage() {
  const { tr, locale } = useLang()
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
  const [error, setError] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (!asking && teams) saveDraft({ step, teams, config, plan, startId, surveyId, adminToken, sent })
  }, [asking, step, teams, config, plan, startId, surveyId, adminToken, sent])
  useEffect(() => { window.scrollTo(0, 0) }, [step])

  const news = useRegistrations({ surveyId, adminToken, teams, config, active: !asking })

  /** Plan mit diesen Teams und Angaben erstellen oder, wenn möglich, mit gleichen Tischen behalten */
  const preparePlan = async (newTeams, newConfig, keep) => {
    setError(false)
    setProgress({ done: 0, total: 0 })
    const onProgress = (done, total) => setProgress({ done, total })
    try {
      const next = keep
        ? await refreshPlan(plan, newTeams, newConfig, onProgress)
        : await createPlan(newTeams, newConfig, plan, onProgress)
      update(s => ({ teams: newTeams, config: newConfig, plan: next, step: Math.max(2, s.step) }))
    } catch (err) {
      console.error(err)
      setError(true)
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
  const draftDate = draft && new Date(draft.savedAt).toLocaleString(locale, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
  const card = 'bg-white rounded-2xl border border-gray-100 p-5 sm:p-8'

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-4">
            {registrationsPath && !asking && <Link to={registrationsPath} className="text-sm font-semibold text-accent underline whitespace-nowrap"><span className="hidden sm:inline">{tr('Zurück zu den Anmeldungen', 'Back to registrations')}</span><span className="sm:hidden">{tr('Anmeldungen', 'Registrations')}</span></Link>}
            <LanguageSwitch />
          </div>
        </div>
      </nav>
      <main className="max-w-3xl mx-auto px-4 py-8">
        {asking ? (
          <div className={card}>
            <h1 className="text-2xl font-display text-gray-900 mb-2">{tr('Du hast noch einen anderen Plan in Arbeit', 'You are still working on another plan')}</h1>
            <p className="text-gray-500 mb-6">
              {tr(
                `Er ist vom ${draftDate} Uhr und hat ${draft.teams.length} Teams. Es gibt immer nur einen Plan pro Browser. Wenn du neu beginnst, wird er gelöscht.`,
                `It is from ${draftDate} and has ${draft.teams.length} teams. There is only ever one plan per browser. If you start over, it will be deleted.`)}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={discard} className="btn btn-secondary flex-1">{tr(`Neu beginnen mit ${injected.teams.length} Anmeldungen`, `Start over with ${injected.teams.length} registrations`)}</button>
              <button onClick={continueDraft} className="btn btn-primary flex-1">{tr('Am alten Plan weiterarbeiten', 'Continue with the old plan')}</button>
            </div>
          </div>
        ) : (
          <>
            {step > 0 && <StepIndicator current={step} onSelect={nr => !progress && update({ step: nr })} />}
            {news && !progress && <RegistrationNews news={news} willRemix={willRemix} onApply={applyNews} />}
            {error && <div role="alert" className="notice notice-error mb-4">{tr('Der Plan konnte nicht erstellt werden. Bitte versuche es noch einmal.', 'The plan could not be created. Please try again.')}</div>}
            <div className={card}>
              {progress ? <Progress {...progress} /> : (
                <>
                  {step === 0 && <CsvImport onNext={t => update({ ...fromInjected(null), teams: t, step: 1 })} />}
                  {step === 1 && (
                    <DetailsStep teams={teams} config={config} set={setConfig} hasPlan={Boolean(plan)} outdated={outdated} onNext={goToPlan}
                      back={registrationsPath
                        ? <Link to={registrationsPath} className="btn btn-secondary flex-1">{tr('← Anmeldungen', '← Registrations')}</Link>
                        : !surveyId && <button type="button" onClick={() => update({ step: 0 })} className="btn btn-secondary flex-1">{tr('← Andere Datei', '← Other file')}</button>} />
                  )}
                  {step === 2 && (
                    <PlanStep plan={plan} config={config} onChange={next => update({ plan: next })}
                      onReshuffle={() => update({ plan: reshuffle(plan, config) })}
                      registrations={registrationsPath && <Link to={registrationsPath} className="font-semibold underline">{tr('Anmeldung bearbeiten', 'Edit registration')}</Link>}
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
                {tr('Dein Plan wird automatisch gespeichert, aber nur in diesem Browser.', 'Your plan is saved automatically, but only in this browser.')}{' '}
                <button onClick={() => setConfirmDelete(true)} className="underline hover:text-gray-900">{tr('Plan löschen', 'Delete plan')}</button>
              </p>
            )}
          </>
        )}
      </main>
      <LegalLinks className="pb-8 px-4" />

      {confirmDelete && (
        <Dialog title={tr('Plan löschen?', 'Delete plan?')} onClose={() => setConfirmDelete(false)}>
          <p className="text-gray-600 mb-5">
            {tr('Plan und Einstellungen werden aus diesem Browser gelöscht.', 'The plan and settings will be deleted from this browser.')}{' '}
            {surveyId ? tr('Die Anmeldungen bleiben erhalten.', 'The registrations will be kept.') : tr('Deine CSV-Datei kannst du jederzeit wieder hochladen.', 'You can upload your CSV file again at any time.')}
          </p>
          <div className="flex gap-2">
            <button onClick={() => setConfirmDelete(false)} className="btn btn-sm btn-secondary flex-1">{tr('Abbrechen', 'Cancel')}</button>
            <button onClick={discard} className="btn btn-sm btn-danger flex-1">{tr('Löschen', 'Delete')}</button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
