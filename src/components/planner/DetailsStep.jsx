import { useState } from 'react'
import { ChoiceCards, Field, TextField } from '../form'
import { inputCls } from '../../lib/formStyles'

/** Hinweise und Zweitadressen, die man beim Planen kennen sollte */
function Notes({ teams }) {
  const items = teams.filter(t => t.notes || t.address2)
  if (items.length === 0) return null
  return (
    <div className="notice">
      <p className="font-semibold mb-1">Hinweise aus der Anmeldung</p>
      <ul className="space-y-1 break-words">
        {items.map(t => (
          <li key={t.id}><strong>{t.names}:</strong> {[t.notes, t.address2 && `Zweite Adresse: ${t.address2}`].filter(Boolean).join(' · ')}</li>
        ))}
      </ul>
    </div>
  )
}

/** Teams, die nicht zusammen an einem Tisch sitzen sollen */
function Exclusions({ teams, exclusions, dessertMode, onChange }) {
  const [first, setFirst] = useState('')
  const [second, setSecond] = useState('')
  const nameOf = id => teams.find(t => t.id === id)?.names || '?'
  const pair = [Number(first), Number(second)]
  const exists = exclusions.some(ex => ex.includes(pair[0]) && ex.includes(pair[1]))
  const canAdd = first && second && first !== second && !exists
  const add = () => { onChange([...exclusions, pair]); setFirst(''); setSecond('') }

  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold text-gray-700 mb-1">Welche Teams sollen nicht zusammen essen? <span className="text-gray-400 font-normal">(optional)</span></legend>
      <p className="text-sm text-gray-500 mb-3">
        {dessertMode === 'shared' ? 'Gilt für Vor- und Hauptspeise, zur Nachspeise treffen sich alle.' : 'Gilt für alle drei Gänge.'}
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <select aria-label="Erstes Team" value={first} onChange={e => setFirst(e.target.value)} className={inputCls}>
          <option value="">Team wählen</option>
          {teams.map(t => <option key={t.id} value={t.id}>{t.names}</option>)}
        </select>
        <select aria-label="Zweites Team" value={second} onChange={e => setSecond(e.target.value)} className={inputCls}>
          <option value="">Team wählen</option>
          {teams.filter(t => String(t.id) !== first).map(t => <option key={t.id} value={t.id}>{t.names}</option>)}
        </select>
        <button type="button" disabled={!canAdd} onClick={add} className="btn btn-sm btn-secondary flex-shrink-0">Hinzufügen</button>
      </div>
      {exclusions.length > 0 && (
        <ul className="mt-2 divide-y divide-gray-100">
          {exclusions.map(([a, b]) => (
            <li key={`${a}-${b}`} className="flex items-center gap-3 text-sm text-gray-700 py-1">
              <span className="flex-1 min-w-0 break-words">{nameOf(a)} und {nameOf(b)}</span>
              <button type="button" onClick={() => onChange(exclusions.filter(([x, y]) => x !== a || y !== b))}
                aria-label={`Ausschluss ${nameOf(a)} und ${nameOf(b)} entfernen`}
                className="font-semibold text-gray-500 hover:text-gray-900 underline min-h-10">Entfernen</button>
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  )
}

/** Was die Zahl der Teams für den Abend bedeutet, in höchstens zwei Sätzen */
function teamCountText(n, dessertMode) {
  const tables = n % 3 === 0
    ? 'Das geht genau auf: An jedem Tisch essen 3 Teams.'
    : 'Das geht nicht ganz auf: An einigen Tischen essen 2 oder 4 Teams statt 3.'
  const repeats = n < 8 || n === 10 || (n === 8 && dessertMode === 'distributed')
  return `${tables}${repeats ? ' Einige Teams treffen sich zweimal. Das lässt sich ab 9 Teams vermeiden, außer bei 10.' : ''}`
}

export default function DetailsStep({ teams, config, set, outdated, hasPlan, back, onNext }) {
  const people = teams.reduce((sum, t) => sum + (t.groupSize || 2), 0)
  const tooFew = teams.length < 3
  return (
    <form onSubmit={e => { e.preventDefault(); onNext() }}>
      <h1 className="text-2xl font-display text-gray-900 mb-4">Angaben zum Abend</h1>
      <div className="space-y-6">
        <div className={`notice ${tooFew ? 'notice-warn' : ''}`}>
          <strong>{teams.length} {teams.length === 1 ? 'Team' : 'Teams'} mit {people} Personen.</strong>{' '}
          {tooFew ? 'Für einen Plan brauchst du mindestens 3 Teams.' : teamCountText(teams.length, config.dessertMode)}
        </div>
        <Notes teams={teams} />

        <Field label="Datum" required>
          <input type="date" required value={config.date} onChange={e => set('date', e.target.value)} className={inputCls} />
        </Field>
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">Uhrzeiten</p>
          <div className="grid grid-cols-3 gap-2">
            {[['timeStarter', 'Vorspeise'], ['timeMain', 'Hauptspeise'], ['timeDessert', 'Nachspeise']].map(([key, label]) => (
              <Field key={key} label={label} small>
                <input type="time" required value={config[key]} onChange={e => set(key, e.target.value)} className={`${inputCls} !px-2`} />
              </Field>
            ))}
          </div>
        </div>
        <ChoiceCards legend="Nachspeise" name="dessertMode" value={config.dessertMode} onChange={v => set('dessertMode', v)}
          options={[
            { val: 'shared', label: 'Alle zusammen', desc: 'an einem Ort' },
            { val: 'distributed', label: 'Kleine Runden', desc: 'bei den Teams' },
          ]} />
        {config.dessertMode === 'shared' && (
          <div className="grid sm:grid-cols-[2fr_1fr] gap-3">
            <TextField label="Adresse für die Nachspeise" required placeholder="Musterstraße 42, 10115 Berlin"
              value={config.dessertAddress} onChange={v => set('dessertAddress', v)} />
            <TextField label="Klingelschild" placeholder="z.B. Müller" value={config.dessertDoorbell} onChange={v => set('dessertDoorbell', v)} />
          </div>
        )}
        <Field label="Kontakt für Notfälle am Abend" hint="(optional, steht in den Nachrichten)">
          <textarea rows={2} placeholder="Lisa Müller: 0151 12345678" value={config.contacts} onChange={e => set('contacts', e.target.value)} className={inputCls} />
        </Field>
        <Exclusions teams={teams} exclusions={config.exclusions} dessertMode={config.dessertMode} onChange={ex => set('exclusions', ex)} />
      </div>

      {hasPlan && outdated && (
        <p className="notice notice-warn mt-6">Dein Plan passt nicht mehr zu diesen Angaben. Er wird neu gemischt, Änderungen von Hand gehen dabei verloren.</p>
      )}
      <div className="flex flex-col-reverse sm:flex-row gap-3 mt-8">
        {back}
        <button type="submit" disabled={tooFew} className="btn btn-primary flex-1">
          {!hasPlan ? 'Plan erstellen →' : outdated ? 'Plan neu erstellen →' : 'Weiter zum Plan →'}
        </button>
      </div>
    </form>
  )
}
