import { setLang, useLang } from '../lib/i18n'

/** Umschalter Deutsch / Englisch. Die Auswahl gilt für alle Seiten. */
export default function LanguageSwitch({ className = '' }) {
  const { lang, tr } = useLang()
  return (
    <div role="group" aria-label={tr('Sprache', 'Language')} className={`inline-flex flex-shrink-0 rounded-lg bg-gray-100 p-0.5 ${className}`}>
      {[['de', 'Deutsch'], ['en', 'English']].map(([id, name]) => (
        <button key={id} type="button" lang={id} aria-label={name} title={name} aria-pressed={lang === id} onClick={() => setLang(id)}
          className={`min-h-9 min-w-9 px-1.5 rounded-md text-sm font-semibold uppercase ${lang === id ? 'bg-white text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}>{id}</button>
      ))}
    </div>
  )
}
