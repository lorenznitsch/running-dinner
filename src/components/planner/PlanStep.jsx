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
import { useLang } from '../../lib/i18n'

const COURSES = ['starter', 'main', 'dessert']
const tableSize = group => [group.host, ...group.guests].reduce((sum, t) => sum + (t.groupSize || 2), 0)

/** Ein Satz, wenn alles passt. Sonst werden nur die Probleme aufgezählt. */
function PlanStatus({ plan, config }) {
  const { tr, course: courseName, courseInText } = useLang()
  const { pairs, excluded } = validatePlan(plan, config.exclusions)
  const tables = COURSES.flatMap(course => (plan.groups[course] || []).map(group => ({ course, host: group.host.names, size: tableSize(group) })))
  const sizes = tables.map(t => t.size)
  const min = Math.min(...sizes)
  const max = Math.max(...sizes)
  const { avgKmPerTeam } = calculateTotalDistance(plan, plan.teamCoords, plan.dessertCoord, plan.dessertMode)
  const nameOf = id => plan.teams.find(t => String(t.id) === id)?.names
  const problems = [
    ...cookConflicts(plan).map(t => tr(`${t.names} kocht ${courseInText(t.hostCourse)}, hat diesen Gang bei der Anmeldung aber ausgeschlossen.`, `${t.names} cooks the ${courseInText(t.hostCourse)} but ruled out this course when registering.`)),
    excluded > 0 && (excluded === 1 ? tr('Zwei Teams, die nicht zusammen essen sollen, sitzen an einem Tisch.', 'Two teams that should not eat together are at the same table.') : tr(`${excluded} ausgeschlossene Kombinationen sitzen an einem Tisch.`, `${excluded} excluded combinations are at the same table.`)),
    pairs.length > 0 && (pairs.length <= 3
      ? `${tr('Treffen sich mehrmals', 'Meet more than once')}: ${pairs.map(([a, b]) => `${nameOf(a)} ${tr('mit', 'with')} ${nameOf(b)}`).join(', ')}.`
      : tr(`${pairs.length} Paare von Teams treffen sich mehrmals.`, `${pairs.length} pairs of teams meet more than once.`)),
    ...tables.filter(t => t.size < 5 || t.size > 8).map(t => `${courseName(t.course)} ${tr('bei', 'at')} ${t.host}: ${t.size} ${tr('Personen', 'people')}.`),
  ].filter(Boolean)
  const sizeText = tr(`Pro Tisch ${min === max ? min : `${min} bis ${max}`} Personen`, `${min === max ? min : `${min} to ${max}`} people per table`)
  const distText = avgKmPerTeam > 0 ? tr(`, im Schnitt ${String(avgKmPerTeam).replace('.', ',')} km Weg pro Team`, `, ${avgKmPerTeam} km of travel per team on average`) : ''

  return (
    <div className={`notice ${problems.length > 0 ? 'notice-warn' : ''}`} role="status">
      {problems.length > 0 ? (
        <>
          <p className="font-semibold">{tr('Schau dir das noch einmal an:', 'Please take another look at this:')}</p>
          <ul className="list-disc pl-5 my-1">{problems.map(p => <li key={p}>{p}</li>)}</ul>
          <p>{sizeText}{distText}.</p>
        </>
      ) : <p><strong className="text-accent">{tr('Der Plan passt.', 'The plan works.')}</strong> {tr('Niemand trifft sich doppelt.', 'Nobody meets twice.')} {sizeText}{distText}.</p>}
    </div>
  )
}

function SwapButton({ label, onClick }) {
  const { tr } = useLang()
  return <button onClick={onClick} aria-label={`${tr('Tauschen', 'Swap')}, ${label}`} className="text-xs font-semibold text-gray-500 hover:text-gray-900 underline px-2 min-h-10 flex-shrink-0">{tr('Tauschen', 'Swap')}</button>
}

function CourseColumn({ nr, course, plan, config, onSwap }) {
  const { tr, course: courseName } = useLang()
  const { color, tint } = COURSE[course]
  const name = courseName(course)
  const row = 'pl-3 pr-1 py-0.5 flex items-center justify-between gap-1'
  const shared = course === 'dessert' && plan.dessertMode !== 'distributed'
  return (
    <section>
      <h2 className="font-display text-base mb-2" style={{ color }}>{nr}. {name}</h2>
      {shared ? (
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-3 py-2 border-b border-gray-200 text-sm" style={{ backgroundColor: tint }}>
            <strong className="block text-gray-900">{config.dessertAddress || tr('Gemeinsamer Ort', 'Shared location')}</strong>
            <span className="text-xs text-gray-600">{tr('Alle Teams. Diese bringen die Nachspeise mit:', 'All teams. These bring dessert:')}</span>
          </div>
          {plan.teams.filter(t => t.hostCourse === 'dessert').map(t => (
            <div key={t.id} className={`${row} border-b border-gray-100 last:border-b-0`}>
              <TeamName team={t} />
              <SwapButton label={`${t.names}: ${tr('anderen Gang kochen', 'cook a different course')}`} onClick={() => onSwap({ team: t, course: null })} />
            </div>
          ))}
        </div>
      ) : plan.groups[course].map(group => (
        <div key={group.host.id} className="border border-gray-200 rounded-xl overflow-hidden mb-2">
          <div className={`${row} border-b border-gray-200`} style={{ backgroundColor: tint }}>
            <div className="py-1.5 min-w-0">
              <TeamName team={group.host} host />
              <span className="text-xs text-gray-600">{tr(`kocht für ${tableSize(group)} Personen`, `cooks for ${tableSize(group)} people`)}</span>
            </div>
            <SwapButton label={`${group.host.names}: ${tr('anderen Gang kochen', 'cook a different course')}`} onClick={() => onSwap({ team: group.host, course: null })} />
          </div>
          {group.guests.map(g => (
            <div key={g.id} className={`${row} border-b border-gray-100 last:border-b-0`}>
              <TeamName team={g} />
              <SwapButton label={`${g.names}: ${name} ${tr('an einem anderen Tisch', 'at a different table')}`} onClick={() => onSwap({ team: g, course })} />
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
  const { tr, course: courseName, courseInText } = useLang()
  const [newCourse, setNewCourse] = useState(null)
  const before = validatePlan(plan).duplicates

  const seats = course && plan.groups[course].filter(g => g.host.id !== team.groups[course].host.id)
  const choose = (next) => onPick({ ...next, edited: true })

  return (
    <Dialog title={tr(`${team.names} tauschen`, `Swap ${team.names}`)} onClose={onClose}>
      {course ? (
        <>
          <p className="text-gray-600 mb-4">{courseName(course)}: {tr('Mit wem soll das Team den Platz tauschen?', 'Who should the team swap places with?')}</p>
          <div className="space-y-4">
            {seats.map(group => (
              <div key={group.host.id}>
                <p className="text-sm text-gray-500 mb-1.5">{tr('Am Tisch von', 'At the table of')} {group.host.names}</p>
                <div className="space-y-1.5">
                  {group.guests.map(guest => {
                    const next = swapGuests(plan, course, team.id, guest.id)
                    return (
                      <button key={guest.id} onClick={() => choose(next)} className={optionCls}>
                        <strong className="text-gray-900">{tr('Tauschen mit', 'Swap with')} {guest.names}</strong>
                        {validatePlan(next).duplicates > before && <span className="block text-xs text-amber-800">{tr('Dann treffen sich Teams mehrmals', 'Some teams would then meet more than once')}</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
            {seats.length === 0 && <p className="text-gray-500">{tr('Es gibt keinen anderen Tisch für diesen Gang.', 'There is no other table for this course.')}</p>}
          </div>
        </>
      ) : (
        <>
          <p className="text-gray-600 mb-3">{tr(`Das Team kocht gerade die ${courseInText(team.hostCourse)}. Was soll es stattdessen kochen?`, `The team currently cooks the ${courseInText(team.hostCourse)}. What should it cook instead?`)}</p>
          <div className="flex gap-2 mb-4">
            {COURSES.filter(c => c !== team.hostCourse).map(c => (
              <button key={c} onClick={() => setNewCourse(c)} aria-pressed={newCourse === c}
                className={`btn btn-sm flex-1 ${newCourse === c ? 'btn-primary' : 'btn-secondary'}`}>{courseName(c)}</button>
            ))}
          </div>
          {newCourse && (
            <>
              {!canCook(team, newCourse) && <p className="notice notice-warn mb-3">{tr(`${team.names} kann diesen Gang laut Anmeldung nicht kochen.`, `According to their registration, ${team.names} cannot cook this course.`)}</p>}
              <p className="text-sm text-gray-500 mb-2">{tr('Die beiden Teams tauschen den Gang und alle Tische.', 'The two teams swap their course and all their tables.')}</p>
              <div className="space-y-1.5">
                {plan.teams.filter(t => t.hostCourse === newCourse).map(t => (
                  <button key={t.id} onClick={() => choose(swapTeams(plan, team.id, t.id))} className={optionCls}>
                    <strong className="text-gray-900">{tr('Tauschen mit', 'Swap with')} {t.names}</strong>
                    {!canCook(t, team.hostCourse) && <span className="block text-xs text-amber-800">{tr(`Kann ${courseInText(team.hostCourse)} laut Anmeldung nicht kochen`, `Cannot cook the ${courseInText(team.hostCourse)} according to their registration`)}</span>}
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
  const { tr } = useLang()
  const [view, setView] = useState('tables')
  const [swap, setSwap] = useState(null) // { team, course }
  const [confirmMix, setConfirmMix] = useState(false)
  const shared = plan.dessertMode !== 'distributed'
  const missing = plan.teams.filter(t => !plan.teamCoords[t.id]).map(t => t.names)
  const mix = () => { setConfirmMix(false); onReshuffle() }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h1 className="text-2xl font-display text-gray-900">{tr('Dein Plan', 'Your plan')}</h1>
        <button onClick={() => (plan.edited ? setConfirmMix(true) : mix())} className="btn btn-sm btn-secondary">{tr('Neu mischen', 'Reshuffle')}</button>
      </div>

      <div className="space-y-3 mb-6">
        <PlanStatus plan={plan} config={config} />
        {missing.length > 0 && (
          <div className="notice notice-warn">
            {tr('Adresse nicht gefunden', 'Address not found')}: {missing.join(', ')}. {tr('Diese Wege konnten wir nicht berücksichtigen.', 'We could not take these routes into account.')}{' '}
            {registrations || tr('Prüfe die Schreibweise in deiner CSV-Datei.', 'Check the spelling in your CSV file.')}
          </div>
        )}
        {shared && !plan.dessertCoord && (
          <div className="notice notice-warn">
            {tr('Der Ort für die Nachspeise wurde nicht gefunden.', 'The dessert location was not found.')} <button onClick={onBack} className="font-semibold underline">{tr('Adresse prüfen', 'Check address')}</button>
          </div>
        )}
      </div>

      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-5" role="group" aria-label={tr('Ansicht', 'View')}>
        {[['tables', tr('Nach Tischen', 'By table')], ['teams', tr('Nach Teams', 'By team')]].map(([id, label]) => (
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
        <Foldout title={tr('Karte', 'Map')}><PlanMap plan={plan} config={config} /></Foldout>
        <Foldout title={tr('Wege der Teams', 'Team routes')}><PlanRoutes plan={plan} config={config} /></Foldout>
        <div className="flex flex-wrap gap-2"><PlanExport plan={plan} config={config} /></div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row gap-3 mt-8">
        <button onClick={onBack} className="btn btn-secondary flex-1">{tr('← Angaben', '← Details')}</button>
        <button onClick={onNext} className="btn btn-primary flex-1">{tr('Weiter zum Verschicken →', 'Continue to sending →')}</button>
      </div>

      {swap && <SwapDialog plan={plan} {...swap} onClose={() => setSwap(null)} onPick={next => { onChange(next); setSwap(null) }} />}
      {confirmMix && (
        <Dialog title={tr('Neu mischen?', 'Reshuffle?')} onClose={() => setConfirmMix(false)}>
          <p className="text-gray-600 mb-5">{tr('Alle Tische werden neu verteilt. Deine Änderungen von Hand gehen dabei verloren.', 'All tables will be reassigned. Your manual changes will be lost.')}</p>
          <div className="flex gap-2">
            <button onClick={() => setConfirmMix(false)} className="btn btn-sm btn-secondary flex-1">{tr('Abbrechen', 'Cancel')}</button>
            <button onClick={mix} className="btn btn-sm btn-primary flex-1">{tr('Neu mischen', 'Reshuffle')}</button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
