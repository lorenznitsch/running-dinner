/** Deutsch und Englisch. Beide Texte stehen im Code nebeneinander: tr('Speichern', 'Save') */
import { useSyncExternalStore } from 'react'

const KEY = 'running-dinner-lang'

export const COURSE_NAMES = {
  de: { starter: 'Vorspeise', main: 'Hauptspeise', dessert: 'Nachspeise' },
  en: { starter: 'Starter', main: 'Main course', dessert: 'Dessert' },
}
/** Gespeichert werden immer die deutschen Werte, übersetzt wird nur die Anzeige. */
const DIETS_EN = { omnivor: 'omnivore', vegetarisch: 'vegetarian', vegan: 'vegan' }

const build = lang => ({
  lang,
  locale: lang === 'de' ? 'de-DE' : 'en-GB',
  tr: lang === 'de' ? de => de : (de, en) => en,
  course: key => COURSE_NAMES[lang][key] || '',
  /** Gang mitten im Satz: im Englischen klein */
  courseInText: key => (lang === 'de' ? COURSE_NAMES.de[key] : COURSE_NAMES.en[key]?.toLowerCase()) || '',
  diet: key => (lang === 'de' ? key : DIETS_EN[key]) || '',
})

/** Für Texte, deren Sprache nicht von der Seite abhängt, zum Beispiel die Nachrichten an die Teams */
export const I18N = { de: build('de'), en: build('en') }

/** Zuerst zählt die eigene Auswahl, sonst die Sprache des Browsers. */
function initialLang() {
  try {
    const saved = localStorage.getItem(KEY)
    if (I18N[saved]) return saved
  } catch { /* Speicher gesperrt */ }
  return /^de\b/i.test(navigator.language || 'de') ? 'de' : 'en'
}

let current = initialLang()
const listeners = new Set()
document.documentElement.lang = current

export function setLang(lang) {
  current = lang
  document.documentElement.lang = lang
  try { localStorage.setItem(KEY, lang) } catch { /* Speicher gesperrt: gilt dann bis zum Neuladen */ }
  listeners.forEach(notify => notify())
}

const subscribe = notify => {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

/** Texte in der gewählten Sprache. Das Ergebnis bleibt gleich, solange die Sprache gleich bleibt. */
export const useLang = () => I18N[useSyncExternalStore(subscribe, () => current)]
