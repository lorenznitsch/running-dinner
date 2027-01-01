import { Link } from 'react-router-dom'
import Footer from '../components/Footer'

const ACCENT = '#1D9E75'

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
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-gray-900">
            <span style={{ color: ACCENT }}>🍽️</span>
            <span>Running Dinner</span>
          </Link>
          <Link to="/" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">← Zurück zur Startseite</Link>
        </div>
      </nav>

      <main className="w-full max-w-3xl mx-auto px-4 py-16 flex-1 text-gray-700 leading-relaxed space-y-10">
        <h1 className="text-4xl font-bold text-gray-900">Impressum</h1>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">Angaben gemäß § 5 DDG</h2>
          <address className="not-italic">
            {ANBIETER.name}<br />
            <Angabe wert={ANBIETER.strasse} platzhalter="Straße und Hausnummer" /><br />
            <Angabe wert={ANBIETER.ort} platzhalter="PLZ und Ort" />
          </address>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">Kontakt</h2>
          <p>
            E-Mail: <a href={`mailto:${ANBIETER.email}`} className="underline" style={{ color: ACCENT }}>{ANBIETER.email}</a>
            {ANBIETER.telefon && <><br />Telefon: {ANBIETER.telefon}</>}
          </p>
        </section>
      </main>

      <Footer />
    </div>
  )
}
