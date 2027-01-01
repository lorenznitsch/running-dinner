import { ChoiceCards, Field, TextField } from './form'
import { inputCls } from '../lib/formStyles'

/** Eckdaten eines Dinners, beim Anlegen und beim späteren Ändern */
export default function DinnerFields({ form, set, minDate }) {
  return (
    <div className="space-y-5">
      <TextField label="Name des Abends" hint="(optional)" placeholder="z.B. Running Dinner Prenzlauer Berg"
        value={form.name} onChange={v => set('name', v)} />
      <Field label="Datum" required>
        <input type="date" required min={minDate} value={form.date} onChange={e => set('date', e.target.value)} className={inputCls} />
      </Field>
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Uhrzeiten</p>
        <div className="grid grid-cols-3 gap-2">
          {[['timeStarter', 'Vorspeise'], ['timeMain', 'Hauptspeise'], ['timeDessert', 'Nachspeise']].map(([key, label]) => (
            <Field key={key} label={label} small>
              <input type="time" required value={form[key]} onChange={e => set(key, e.target.value)} className={`${inputCls} !px-2`} />
            </Field>
          ))}
        </div>
      </div>
      <Field label="Kontakt für Fragen und Absagen" hint="(optional)">
        <input type="text" placeholder="z.B. Lisa, 0151 12345678" value={form.contact} onChange={e => set('contact', e.target.value)} className={inputCls} />
        <span className="block text-xs text-gray-500 mt-1.5">Sieht jeder, der den Link zur Anmeldung hat.</span>
      </Field>
      <ChoiceCards legend="Nachspeise" hint="(optional)" name="dessertMode" value={form.dessertMode} onChange={v => set('dessertMode', v)}
        options={[
          { val: 'shared', label: 'Alle zusammen', desc: 'an einem Ort' },
          { val: 'distributed', label: 'Kleine Runden', desc: 'bei den Teams' },
          { val: '', label: 'Noch offen' },
        ]} />
      {form.dessertMode === 'shared' && (
        <div className="space-y-3">
          <TextField small label="Adresse für die Nachspeise" hint="(optional, Gäste sehen sie erst im Plan)" placeholder="Musterstraße 42, 10115 Berlin"
            value={form.dessertAddress} onChange={v => set('dessertAddress', v)} />
          <TextField small label="Klingelschild" hint="(optional)" placeholder="z.B. Müller"
            value={form.dessertDoorbell} onChange={v => set('dessertDoorbell', v)} />
        </div>
      )}
    </div>
  )
}
