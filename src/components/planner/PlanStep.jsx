import { useState } from 'react'
import { calculateTotalDistance, canCook, validatePlan } from '../../lib/dinnerAlgorithm'
import { cookConflicts, swapGuests, swapTeams } from '../../lib/planEdit'
import { COURSE } from '../../lib/theme'
import Dialog from '../Dialog'
import PlanExport from './PlanExport'
import PlanMap from './PlanMap'
import PlanRoutes from './PlanRoutes'
import TeamName from './TeamName'
import TeamCards from './TeamCards'
import TeamTable from './TeamTable'

const COURSES = ['starter', 'main', 'dessert']
const tableSize = group => [group.host, ...group.guests].reduce((sum, t) => sum + (t.groupSize || 2), 0)

/** Ein Satz, wenn alles passt. Sonst werden nur die Probleme aufgezählt. */
function PlanStatus({ plan, config }) {
  const { pairs, excluded } = validatePlan(plan, config.exclusions)
  const tables = COURSES.flatMap(course => (plan.groups[course] || []).map(group => ({ course, host: group.host.names, size: tableSize(group) })))
  const sizes = tables.map(t => t.size)
  const min = Math.min(...sizes)
  const max = Math.max(...sizes)
  const { avgKmPerTeam } = calculateTotalDistance(plan, plan.teamCoords, plan.dessertCoord, plan.dessertMode)
  const nameOf = id => plan.teams.find(t => String(t.id) === id)?.names
  const problems = [
    ...cookConflicts(plan).map(t => `${t.names} kocht ${COURSE[t.hostCourse].name}, hat diesen Gang bei der Anmeldung aber ausgeschlossen.`),
    excluded > 0 && (excluded === 1 ? 'Zwei Teams, die nicht zusammen essen sollen, sitzen an einem Tisch.' : `${excluded} ausgeschlossene Kombinationen sitzen an einem Tisch.`),
    pairs.length > 0 && (pairs.length <= 3
      ? `Treffen sich mehrmals: ${pairs.map(([a, b]) => `${nameOf(a)} mit ${nameOf(b)}`).join(', ')}.`
      : `${pairs.length} Paare von Teams treffen sich mehrmals.`),
    ...tables.filter(t => t.size < 5 || t.size > 8).map(t => `${COURSE[t.course].name} bei ${t.host}: ${t.size} Personen.`),
  ].filter(Boolean)
  const sizeText = `Pro Tisch ${min === max ? min : `${min} bis ${max}`} Personen`
  const distText = avgKmPerTeam > 0 ? `, im Schnitt ${String(avgKmPerTeam).replace('.', ',')} km Weg pro Team` : ''

  return (
    <div className={`notice ${problems.length > 0 ? 'notice-warn' : ''}`} role="status">
      {problems.length > 0 ? (
        <>
          <p className="font-semibold">Schau dir das noch einmal an:</p>
          <ul className="list-disc pl-5 my-1">{problems.map(p => <li key={p}>{p}</li>)}</ul>
          <p>{sizeText}{distText}.</p>
        </>
      ) : <p><strong className="text-accent">Der Plan passt.</strong> Niemand trifft sich doppelt. {sizeText}{distText}.</p>}
    </div>
  )
}

function SwapButton({ label, onClick }) {
  return <button onClick={onClick} aria-label={`Tauschen, ${label}`} className="text-xs font-semibold text-gray-500 hover:text-gray-900 underline px-2 min-h-10 flex-shrink-0">Tauschen</button>
}

function CourseColumn({ nr, course, plan, config, onSwap }) {
  const { name, color, tint } = COURSE[course]
  const row = 'pl-3 pr-1 py-0.5 flex items-center justify-between gap-1'
  const shared = course === 'dessert' && plan.dessertMode !== 'distributed'
  return (
    <section>
      <h2 className="font-display text-base mb-2" style={{ color }}>{nr}. {name}</h2>
      {shared ? (
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-3 py-2 border-b border-gray-200 text-sm" style={{ backgroundColor: tint }}>
            <strong className="block text-gray-900">{config.dessertAddress || 'Gemeinsamer Ort'}</strong>
            <span className="text-xs text-gray-600">Alle Teams. Diese bringen die Nachspeise mit:</span>
          </div>
          {plan.teams.filter(t => t.hostCourse === 'dessert').map(t => (
            <div key={t.id} className={`${row} border-b border-gray-100 last:border-b-0`}>
              <TeamName team={t} />
              <SwapButton label={`${t.names}: anderen Gang kochen`} onClick={() => onSwap({ team: t, course: null })} />
            </div>
          ))}
        </div>
      ) : plan.groups[course].map(group => (
        <div key={group.host.id} className="border border-gray-200 rounded-xl overflow-hidden mb-2">
          <div className={`${row} border-b border-gray-200`} style={{ backgroundColor: tint }}>
            <div className="py-1.5 min-w-0">
              <TeamName team={group.host} host />
              <span className="text-xs text-gray-600">kocht für {tableSize(group)} Personen</span>
            </div>
            <SwapButton label={`${group.host.names}: anderen Gang kochen`} onClick={() => onSwap({ team: group.host, course: null })} />
          </div>
          {group.guests.map(g => (
            <div key={g.id} className={`${row} border-b border-gray-100 last:border-b-0`}>
              <TeamName team={g} />
              <SwapButton label={`${g.names}: ${name} an einem anderen Tisch`} onClick={() => onSwap({ team: g, course })} />
            </div>
          ))}
        </div>
      ))}
    </section>
  )
}

const optionCls = 'w-full text-left px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-sm'

/** Mit course: Platz an einem Tisch tauschen. Ohne: den Gang tauschen, den das Team kocht. */
function SwapDialog({ plan, team, course, onPick, onClose }) {
  const [newCourse, setNewCourse] = useState(null)
  const before = validatePlan(plan).duplicates

  const seats = course && plan.groups[course].filter(g => g.host.id !== team.groups[course].host.id)
  const choose = (next) => onPick({ ...next, edited: true })

  return (
    <Dialog title={`${team.names} tauschen`} onClose={onClose}>
      {course ? (
        <>
          <p className="text-gray-600 mb-4">{COURSE[course].name}: Mit wem soll das Team den Platz tauschen?</p>
          <div className="space-y-4">
            {seats.map(group => (
              <div key={group.host.id}>
                <p className="text-sm text-gray-500 mb-1.5">Am Tisch von {group.host.names}</p>
                <div className="space-y-1.5">
                  {group.guests.map(guest => {
                    const next = swapGuests(plan, course, team.id, guest.id)
                    return (
                      <button key={guest.id} onClick={() => choose(next)} className={optionCls}>
                        <strong className="text-gray-900">Tauschen mit {guest.names}</strong>
                        {validatePlan(next).duplicates > before && <span className="block text-xs text-amber-800">Dann treffen sich Teams mehrmals</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
            {seats.length === 0 && <p className="text-gray-500">Es gibt keinen anderen Tisch für diesen Gang.</p>}
          </div>
        </>
      ) : (
        <>
          <p className="text-gray-600 mb-3">Das Team kocht gerade die {COURSE[team.hostCourse].name}. Was soll es stattdessen kochen?</p>
          <div className="flex gap-2 mb-4">
            {COURSES.filter(c => c !== team.hostCourse).map(c => (
              <button key={c} onClick={() => setNewCourse(c)} aria-pressed={newCourse === c}
                className={`btn btn-sm flex-1 ${newCourse === c ? 'btn-primary' : 'btn-secondary'}`}>{COURSE[c].name}</button>
            ))}
          </div>
          {newCourse && (
            <>
              {!canCook(team, newCourse) && <p className="notice notice-warn mb-3">{team.names} kann diesen Gang laut Anmeldung nicht kochen.</p>}
              <p className="text-sm text-gray-500 mb-2">Die beiden Teams tauschen den Gang und alle Tische.</p>
              <div className="space-y-1.5">
                {plan.teams.filter(t => t.hostCourse === newCourse).map(t => (
                  <button key={t.id} onClick={() => choose(swapTeams(plan, team.id, t.id))} className={optionCls}>
                    <strong className="text-gray-900">Tauschen mit {t.names}</strong>
                    {!canCook(t, team.hostCourse) && <span className="block text-xs text-amber-800">Kann {COURSE[team.hostCourse].name} laut Anmeldung nicht kochen</span>}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </Dialog>
  )
}

/** Inhalt erst beim Öffnen laden: Karte und Routen fragen externe Dienste ab */
function Foldout({ title, children }) {
  const [open, setOpen] = useState(false)
  return (
    <details onToggle={e => setOpen(e.currentTarget.open)} className="border border-gray-200 rounded-xl">
      <summary className="px-4 py-3 font-semibold text-gray-700">{title}</summary>
      {open && <div className="border-t border-gray-200 p-3 sm:p-4">{children}</div>}
    </details>
  )
}

export default function PlanStep({ plan, config, onChange, onReshuffle, registrations, onBack, onNext }) {
  const [view, setView] = useState('tables')
  const [swap, setSwap] = useState(null) // { team, course }
  const [confirmMix, setConfirmMix] = useState(false)
  const shared = plan.dessertMode !== 'distributed'
  const missing = plan.teams.filter(t => !plan.teamCoords[t.id]).map(t => t.names)
  const mix = () => { setConfirmMix(false); onReshuffle() }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h1 className="text-2xl font-display text-gray-900">Dein Plan</h1>
        <button onClick={() => (plan.edited ? setConfirmMix(true) : mix())} className="btn btn-sm btn-secondary">Neu mischen</button>
      </div>

      <div className="space-y-3 mb-6">
        <PlanStatus plan={plan} config={config} />
        {missing.length > 0 && (
          <div className="notice notice-warn">
            Adresse nicht gefunden: {missing.join(', ')}. Diese Wege konnten wir nicht berücksichtigen.{' '}
            {registrations || 'Prüfe die Schreibweise in deiner CSV-Datei.'}
          </div>
        )}
        {shared && !plan.dessertCoord && (
          <div className="notice notice-warn">
            Der Ort für die Nachspeise wurde nicht gefunden. <button onClick={onBack} className="font-semibold underline">Adresse prüfen</button>
          </div>
        )}
      </div>

      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-5" role="group" aria-label="Ansicht">
        {[['tables', 'Nach Tischen'], ['teams', 'Nach Teams']].map(([id, label]) => (
          <button key={id} onClick={() => setView(id)} aria-pressed={view === id}
            className={`flex-1 min-h-10 px-3 rounded-lg text-sm font-semibold ${view === id ? 'bg-white text-gray-900' : 'text-gray-600'}`}>{label}</button>
        ))}
      </div>

      {view === 'tables' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-3 mb-6">
          {COURSES.map((course, i) => <CourseColumn key={course} nr={i + 1} course={course} plan={plan} config={config} onSwap={setSwap} />)}
        </div>
      ) : (
        <div className="mb-6">
          <div className="sm:hidden"><TeamCards plan={plan} onSwap={setSwap} /></div>
          <div className="hidden sm:block overflow-x-auto"><TeamTable plan={plan} onSwap={setSwap} /></div>
        </div>
      )}

      <div className="space-y-3">
        <Foldout title="Karte"><PlanMap plan={plan} config={config} /></Foldout>
        <Foldout title="Wege der Teams"><PlanRoutes plan={plan} config={config} /></Foldout>
        <div className="flex flex-wrap gap-2"><PlanExport plan={plan} config={config} /></div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row gap-3 mt-8">
        <button onClick={onBack} className="btn btn-secondary flex-1">← Angaben</button>
        <button onClick={onNext} className="btn btn-primary flex-1">Weiter zum Verschicken →</button>
      </div>

      {swap && <SwapDialog plan={plan} {...swap} onClose={() => setSwap(null)} onPick={next => { onChange(next); setSwap(null) }} />}
      {confirmMix && (
        <Dialog title="Neu mischen?" onClose={() => setConfirmMix(false)}>
          <p className="text-gray-600 mb-5">Alle Tische werden neu verteilt. Deine Änderungen von Hand gehen dabei verloren.</p>
          <div className="flex gap-2">
            <button onClick={() => setConfirmMix(false)} className="btn btn-sm btn-secondary flex-1">Abbrechen</button>
            <button onClick={mix} className="btn btn-sm btn-primary flex-1">Neu mischen</button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
