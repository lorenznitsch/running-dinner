import { ACCENT, ACCENT_SOFT, LINE } from '../lib/theme'
import { inputCls } from '../lib/formStyles'

/** Beschriftung und Eingabefeld gehören zusammen, damit ein Klick auf den Text das Feld auswählt */
export function Field({ label, required, hint, small, children }) {
  return (
    <label className="block min-w-0">
      <span className={small ? 'block text-xs font-semibold text-gray-500 mb-1' : 'block text-sm font-semibold text-gray-700 mb-2'}>
        {label}
        {required && <span className="text-red-700"> *</span>}
        {hint && <span className="text-gray-400 font-normal"> {hint}</span>}
      </span>
      {children}
    </label>
  )
}

export function TextField({ label, required, hint, small, value, onChange, ...input }) {
  return (
    <Field label={label} required={required} hint={hint} small={small}>
      <input type="text" {...input} required={required} value={value ?? ''} onChange={e => onChange(e.target.value)} className={inputCls} />
    </Field>
  )
}

/** Auswahlkarten. Mit multiple lassen sich mehrere Werte an- und abwählen. */
export function ChoiceCards({ legend, required, hint, name, options, value, onChange, multiple = false, children }) {
  const isOn = val => (multiple ? value.includes(val) : value === val)
  const toggle = val => onChange(multiple ? (isOn(val) ? value.filter(v => v !== val) : [...value, val]) : val)
  return (
    <fieldset className="min-w-0">
      <legend className="block text-sm font-semibold text-gray-700 mb-2">
        {legend}
        {required && <span className="text-red-700"> *</span>}
        {hint && <span className="text-gray-400 font-normal"> {hint}</span>}
      </legend>
      {children}
      <div className="flex gap-2 sm:gap-3">
        {options.map(opt => (
          <label key={opt.val} className="flex-1 min-w-0 cursor-pointer rounded-xl border-2 px-1.5 py-3 text-center transition-all"
            style={{ borderColor: isOn(opt.val) ? ACCENT : LINE, backgroundColor: isOn(opt.val) ? ACCENT_SOFT : 'white' }}>
            <input type={multiple ? 'checkbox' : 'radio'} name={name} value={opt.val} checked={isOn(opt.val)}
              required={required && !multiple} onChange={() => toggle(opt.val)} className="sr-only" />
            <span className="block text-sm font-semibold text-gray-800">{opt.label}</span>
            {opt.desc && <span className="block text-xs text-gray-400">{opt.desc}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
