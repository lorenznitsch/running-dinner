import { Link } from 'react-router-dom'
import Footer from '../components/Footer'
import LanguageSwitch from '../components/LanguageSwitch'
import Logo from '../components/Logo'
import { useLang } from '../lib/i18n'


// Angaben nach § 5 DDG. Anschrift und Telefon stehen absichtlich nicht im öffentlichen Code,
// sondern in den Umgebungsvariablen bei Vercel (siehe SETUP.md). Fehlt die Anschrift,
// erscheint ein gelber Platzhalter; ohne Telefonnummer entfällt die Zeile.
const ANBIETER = {
  name: 'Lorenz Nitsch',
  strasse: import.meta.env.VITE_IMPRESSUM_STRASSE,
  ort: import.meta.env.VITE_IMPRESSUM_ORT,
  email: 'lorenz_nitsch@hotmail.de',
  telefon: import.meta.env.VITE_IMPRESSUM_TELEFON,
}

function Angabe({ wert, platzhalter }) {
  return wert || <mark className="bg-yellow-200 px-1 rounded">[{platzhalter}]</mark>
}

export default function ImpressumPage() {
  const { tr } = useLang()
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-4">
            <Link to="/" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">{tr('← Startseite', '← Home')}</Link>
            <LanguageSwitch />
          </div>
        </div>
      </nav>

      <main className="w-full max-w-3xl mx-auto px-4 py-16 flex-1 text-gray-700 leading-relaxed space-y-10">
        <h1 className="text-4xl font-display text-gray-900">{tr('Impressum', 'Legal notice')}</h1>

        <section>
          <h2 className="text-xl font-display text-gray-900 mb-3">{tr('Angaben gemäß § 5 DDG', 'Information in accordance with Section 5 DDG (German Digital Services Act)')}</h2>
          <address className="not-italic">
            {ANBIETER.name}<br />
            <Angabe wert={ANBIETER.strasse} platzhalter={tr('Straße und Hausnummer', 'Street and number')} /><br />
            <Angabe wert={ANBIETER.ort} platzhalter={tr('PLZ und Ort', 'Postcode and city')} />
          </address>
        </section>

        <section>
          <h2 className="text-xl font-display text-gray-900 mb-3">{tr('Kontakt', 'Contact')}</h2>
          <p>
            {tr('E-Mail', 'Email')}: <a href={`mailto:${ANBIETER.email}`} className="underline text-accent">{ANBIETER.email}</a>
            {ANBIETER.telefon && <><br />{tr('Telefon', 'Phone')}: {ANBIETER.telefon}</>}
          </p>
        </section>
      </main>

      <Footer />
    </div>
  )
}
