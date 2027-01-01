import { ChoiceCards, Field, TextField } from './form'
import { inputCls } from '../lib/formStyles'
import { useLang } from '../lib/i18n'

/** Eckdaten eines Dinners, beim Anlegen und beim späteren Ändern */
export default function DinnerFields({ form, set, minDate }) {
  const { tr, course } = useLang()
  return (
    <div className="space-y-5">
      <TextField label={tr('Name des Abends', 'Name of the evening')} hint="(optional)" placeholder={tr('z.B. Running Dinner Prenzlauer Berg', 'e.g. Running Dinner Prenzlauer Berg')}
        value={form.name} onChange={v => set('name', v)} />
      <Field label={tr('Datum', 'Date')} required>
        <input type="date" required min={minDate} value={form.date} onChange={e => set('date', e.target.value)} className={inputCls} />
      </Field>
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">{tr('Uhrzeiten', 'Times')}</p>
        <div className="grid grid-cols-3 gap-2">
          {[['timeStarter', 'starter'], ['timeMain', 'main'], ['timeDessert', 'dessert']].map(([key, id]) => (
            <Field key={key} label={course(id)} small>
              <input type="time" required value={form[key]} onChange={e => set(key, e.target.value)} className={`${inputCls} !px-2`} />
            </Field>
          ))}
        </div>
      </div>
      <Field label={tr('Kontakt für Fragen und Absagen', 'Contact for questions and cancellations')} hint="(optional)">
        <input type="text" placeholder={tr('z.B. Lisa, 0151 12345678', 'e.g. Lisa, 0151 12345678')} value={form.contact} onChange={e => set('contact', e.target.value)} className={inputCls} />
        <span className="block text-xs text-gray-500 mt-1.5">{tr('Sieht jeder, der den Link zur Anmeldung hat.', 'Visible to anyone who has the registration link.')}</span>
      </Field>
      <ChoiceCards legend={course('dessert')} hint="(optional)" name="dessertMode" value={form.dessertMode} onChange={v => set('dessertMode', v)}
        options={[
          { val: 'shared', label: tr('Alle zusammen', 'All together'), desc: tr('an einem Ort', 'in one place') },
          { val: 'distributed', label: tr('Kleine Runden', 'Small groups'), desc: tr('bei den Teams', 'at the teams’ homes') },
          { val: '', label: tr('Noch offen', 'Not decided') },
        ]} />
      {form.dessertMode === 'shared' && (
        <div className="space-y-3">
          <TextField small label={tr('Adresse für die Nachspeise', 'Address for dessert')} hint={tr('(optional, Gäste sehen sie erst im Plan)', '(optional, guests only see it in their plan)')} placeholder="Musterstraße 42, 10115 Berlin"
            value={form.dessertAddress} onChange={v => set('dessertAddress', v)} />
          <TextField small label={tr('Klingelschild', 'Doorbell name')} hint="(optional)" placeholder={tr('z.B. Müller', 'e.g. Müller')}
            value={form.dessertDoorbell} onChange={v => set('dessertDoorbell', v)} />
        </div>
      )}
    </div>
  )
}
