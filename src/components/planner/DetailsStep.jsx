import { useState } from 'react'
import { ChoiceCards, Field, TextField } from '../form'
import { inputCls } from '../../lib/formStyles'
import { useLang } from '../../lib/i18n'

/** Hinweise und Zweitadressen, die man beim Planen kennen sollte */
function Notes({ teams }) {
  const { tr } = useLang()
  const items = teams.filter(t => t.notes || t.address2)
  if (items.length === 0) return null
  return (
    <div className="notice">
      <p className="font-semibold mb-1">{tr('Hinweise aus der Anmeldung', 'Notes from the registrations')}</p>
      <ul className="space-y-1 break-words">
        {items.map(t => (
          <li key={t.id}><strong>{t.names}:</strong> {[t.notes, t.address2 && `${tr('Zweite Adresse', 'Second address')}: ${t.address2}`].filter(Boolean).join(' · ')}</li>
        ))}
      </ul>
    </div>
  )
}

/** Teams, die nicht zusammen an einem Tisch sitzen sollen */
function Exclusions({ teams, exclusions, dessertMode, onChange }) {
  const { tr } = useLang()
  const [first, setFirst] = useState('')
  const [second, setSecond] = useState('')
  const nameOf = id => teams.find(t => t.id === id)?.names || '?'
  const pair = [Number(first), Number(second)]
  const exists = exclusions.some(ex => ex.includes(pair[0]) && ex.includes(pair[1]))
  const canAdd = first && second && first !== second && !exists
  const add = () => { onChange([...exclusions, pair]); setFirst(''); setSecond('') }

  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold text-gray-700 mb-1">{tr('Welche Teams sollen nicht zusammen essen?', 'Which teams should not eat together?')}{' '}<span className="text-gray-400 font-normal">(optional)</span></legend>
      <p className="text-sm text-gray-500 mb-3">
        {dessertMode === 'shared' ? tr('Gilt für Vor- und Hauptspeise, zur Nachspeise treffen sich alle.', 'Applies to starter and main course. Everyone meets for dessert.') : tr('Gilt für alle drei Gänge.', 'Applies to all three courses.')}
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <select aria-label={tr('Erstes Team', 'First team')} value={first} onChange={e => setFirst(e.target.value)} className={inputCls}>
          <option value="">{tr('Team wählen', 'Choose a team')}</option>
          {teams.map(t => <option key={t.id} value={t.id}>{t.names}</option>)}
        </select>
        <select aria-label={tr('Zweites Team', 'Second team')} value={second} onChange={e => setSecond(e.target.value)} className={inputCls}>
          <option value="">{tr('Team wählen', 'Choose a team')}</option>
          {teams.filter(t => String(t.id) !== first).map(t => <option key={t.id} value={t.id}>{t.names}</option>)}
        </select>
        <button type="button" disabled={!canAdd} onClick={add} className="btn btn-sm btn-secondary flex-shrink-0">{tr('Hinzufügen', 'Add')}</button>
      </div>
      {exclusions.length > 0 && (
        <ul className="mt-2 divide-y divide-gray-100">
          {exclusions.map(([a, b]) => (
            <li key={`${a}-${b}`} className="flex items-center gap-3 text-sm text-gray-700 py-1">
              <span className="flex-1 min-w-0 break-words">{nameOf(a)} {tr('und', 'and')} {nameOf(b)}</span>
              <button type="button" onClick={() => onChange(exclusions.filter(([x, y]) => x !== a || y !== b))}
                aria-label={tr(`Ausschluss ${nameOf(a)} und ${nameOf(b)} entfernen`, `Remove exclusion of ${nameOf(a)} and ${nameOf(b)}`)}
                className="font-semibold text-gray-500 hover:text-gray-900 underline min-h-10">{tr('Entfernen', 'Remove')}</button>
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  )
}

/** Was die Zahl der Teams für den Abend bedeutet, in höchstens zwei Sätzen */
function teamCountText(n, dessertMode, tr) {
  const tables = n % 3 === 0
    ? tr('Das geht genau auf: An jedem Tisch essen 3 Teams.', 'That works out exactly: 3 teams eat at every table.')
    : tr('Das geht nicht ganz auf: An einigen Tischen essen 2 oder 4 Teams statt 3.', 'That does not divide evenly: at some tables there will be 2 or 4 teams instead of 3.')
  const repeats = n < 8 || n === 10 || (n === 8 && dessertMode === 'distributed')
  return `${tables}${repeats ? tr(' Einige Teams treffen sich zweimal. Das lässt sich ab 9 Teams vermeiden, außer bei 10.', ' Some teams will meet twice. This can be avoided with 9 or more teams, except with 10.') : ''}`
}

export default function DetailsStep({ teams, config, set, outdated, hasPlan, back, onNext }) {
  const { tr, course } = useLang()
  const people = teams.reduce((sum, t) => sum + (t.groupSize || 2), 0)
  const tooFew = teams.length < 3
  return (
    <form onSubmit={e => { e.preventDefault(); onNext() }}>
      <h1 className="text-2xl font-display text-gray-900 mb-4">{tr('Angaben zum Abend', 'Details of the evening')}</h1>
      <div className="space-y-6">
        <div className={`notice ${tooFew ? 'notice-warn' : ''}`}>
          <strong>{teams.length} {teams.length === 1 ? tr('Team', 'team') : tr('Teams', 'teams')} {tr(`mit ${people} Personen`, `with ${people} people`)}.</strong>{' '}
          {tooFew ? tr('Für einen Plan brauchst du mindestens 3 Teams.', 'You need at least 3 teams for a plan.') : teamCountText(teams.length, config.dessertMode, tr)}
        </div>
        <Notes teams={teams} />

        <Field label={tr('Datum', 'Date')} required>
          <input type="date" required value={config.date} onChange={e => set('date', e.target.value)} className={inputCls} />
        </Field>
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">{tr('Uhrzeiten', 'Times')}</p>
          <div className="grid grid-cols-3 gap-2">
            {[['timeStarter', 'starter'], ['timeMain', 'main'], ['timeDessert', 'dessert']].map(([key, id]) => (
              <Field key={key} label={course(id)} small>
                <input type="time" required value={config[key]} onChange={e => set(key, e.target.value)} className={`${inputCls} !px-2`} />
              </Field>
            ))}
          </div>
        </div>
        <ChoiceCards legend={course('dessert')} name="dessertMode" value={config.dessertMode} onChange={v => set('dessertMode', v)}
          options={[
            { val: 'shared', label: tr('Alle zusammen', 'All together'), desc: tr('an einem Ort', 'in one place') },
            { val: 'distributed', label: tr('Kleine Runden', 'Small groups'), desc: tr('bei den Teams', 'at the teams’ homes') },
          ]} />
        {config.dessertMode === 'shared' && (
          <div className="grid sm:grid-cols-[2fr_1fr] gap-3">
            <TextField label={tr('Adresse für die Nachspeise', 'Address for dessert')} required placeholder="Musterstraße 42, 10115 Berlin"
              value={config.dessertAddress} onChange={v => set('dessertAddress', v)} />
            <TextField label={tr('Klingelschild', 'Doorbell name')} placeholder={tr('z.B. Müller', 'e.g. Müller')} value={config.dessertDoorbell} onChange={v => set('dessertDoorbell', v)} />
          </div>
        )}
        <Field label={tr('Kontakt für Notfälle am Abend', 'Emergency contact for the evening')} hint={tr('(optional, steht in den Nachrichten)', '(optional, included in the messages)')}>
          <textarea rows={2} placeholder="Lisa Müller: 0151 12345678" value={config.contacts} onChange={e => set('contacts', e.target.value)} className={inputCls} />
        </Field>
        <Exclusions teams={teams} exclusions={config.exclusions} dessertMode={config.dessertMode} onChange={ex => set('exclusions', ex)} />
      </div>

      {hasPlan && outdated && (
        <p className="notice notice-warn mt-6">{tr('Dein Plan passt nicht mehr zu diesen Angaben. Er wird neu gemischt, Änderungen von Hand gehen dabei verloren.', 'Your plan no longer matches these details. It will be reshuffled and manual changes will be lost.')}</p>
      )}
      <div className="flex flex-col-reverse sm:flex-row gap-3 mt-8">
        {back}
        <button type="submit" disabled={tooFew} className="btn btn-primary flex-1">
          {!hasPlan ? tr('Plan erstellen →', 'Create plan →') : outdated ? tr('Plan neu erstellen →', 'Create new plan →') : tr('Weiter zum Plan →', 'Continue to plan →')}
        </button>
      </div>
    </form>
  )
}
