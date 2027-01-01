import { Link } from 'react-router-dom'
import Footer from '../components/Footer'
import { useState } from 'react'
import { adminPath, forgetDinner, loadDinners } from '../lib/myDinners'
import StartButton from '../components/StartButton'
import CourseTables from '../components/CourseTables'
import Steps from '../components/Steps'
import Logo from '../components/Logo'


function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-4">
          <Link to="/fuer-gaeste" className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors hidden sm:block">
            Für Gäste
          </Link>
          <StartButton />
        </div>
      </div>
    </nav>
  )
}

/** Dinner, die in diesem Browser angelegt oder geöffnet wurden */
function MyDinners() {
  const [dinners, setDinners] = useState(loadDinners)
  if (dinners.length === 0) return null
  return (
    <section aria-labelledby="my-dinners" className="max-w-xl mx-auto mt-10 bg-white border border-gray-200 rounded-2xl p-5 text-left">
      <h2 id="my-dinners" className="font-display text-xl text-gray-900">Deine Dinner</h2>
      <ul className="divide-y divide-gray-100">
        {dinners.map(d => (
          <li key={d.id} className="py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 break-words">{d.name || 'Running Dinner'}</p>
              <p className="text-sm text-gray-500">
                {d.date && `${new Date(`${d.date}T12:00:00`).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })} · `}
                <button onClick={() => setDinners(forgetDinner(d.id))} className="underline hover:text-gray-900">Aus der Liste nehmen</button>
              </p>
            </div>
            <Link to={adminPath(d.id, d.token)} className="btn btn-sm btn-primary flex-shrink-0">Öffnen</Link>
          </li>
        ))}
      </ul>
      <p className="text-xs text-gray-500">Diese Liste gibt es nur in diesem Browser. „Aus der Liste nehmen“ löscht keine Anmeldungen, du brauchst danach deinen Verwaltungslink.</p>
    </section>
  )
}

function Hero() {
  return (
    <section className="bg-gray-50 pt-14 pb-16 md:py-20 px-4">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-[2.6rem] md:text-6xl font-display text-gray-900 leading-tight mb-6">
          Dein Running Dinner,<br />
          <span className="text-accent">leicht geplant.</span>
        </h1>
        <p className="text-xl text-gray-500 text-balance mb-10 max-w-xl mx-auto">
          Drei Gänge, drei Wohnungen, lauter neue Leute am Tisch. Du lädst ein, wir verteilen die Teams. Kostenlos und ohne Konto.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <StartButton className="btn btn-primary" />
          <Link to="/fuer-gaeste" className="btn btn-secondary">Infos für Gäste</Link>
        </div>
        <MyDinners />
      </div>
    </section>
  )
}

function Explainer() {
  return (
    <section className="py-14 md:py-20 px-4 bg-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-display text-gray-900 mb-4">Was ist ein Running Dinner?</h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto leading-relaxed">
            Ihr kocht einen Gang bei euch zu Hause und seid für die anderen zu Gast. Nach jedem Gang mischt sich die Runde neu.
          </p>
        </div>
        <CourseTables />
      </div>
    </section>
  )
}

const STEPS = [
  { title: 'Dinner anlegen', desc: 'Datum und Uhrzeiten eintragen, Link an die Gäste schicken.' },
  { title: 'Anmeldungen sammeln', desc: 'Deine Gäste tragen Adresse, Ernährung und Allergien selbst ein.' },
  { title: 'Plan erstellen und verschicken', desc: 'Die Teams werden passend verteilt. Für jedes Team liegt eine fertige Nachricht bereit.' },
]

function HowItWorks() {
  return (
    <section className="py-14 md:py-20 px-4 bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-display text-gray-900 mb-10 text-center">So funktioniert’s</h2>
        <Steps steps={STEPS} />
      </div>
    </section>
  )
}

function FAQ() {
  const faqs = [
    {
      q: 'Wie viele Teams brauche ich?',
      a: 'Am besten mindestens 9 Teams, also 18 Personen. Möglich ist es ab 3 Teams, dann treffen sich einige mehrmals. Nach oben gibt es keine feste Grenze, getestet haben wir bis 60 Teams.',
    },
    {
      q: 'Wann sollte ich die Gäste einladen?',
      a: 'Schicke den Link etwa drei bis vier Wochen vorher herum. Schließe die Anmeldung ungefähr eine Woche vor dem Abend und verschicke dann die Pläne, damit alle in Ruhe einkaufen können.',
    },
    {
      q: 'Was ist, wenn ein Team absagt?',
      a: 'Entferne die Anmeldung auf deiner Verwaltungsseite und erstelle den Plan neu. Hast du die Nachrichten schon verschickt, siehst du bei jedem Team, ob sich sein Plan geändert hat.',
    },
    {
      q: 'Werden die Daten gespeichert?',
      a: 'Ja, die Anmeldungen liegen in einer Datenbank in der EU (Supabase), damit du sie jederzeit öffnen kannst. Nach dem Abend kannst du alles selbst löschen. Mehr dazu in der Datenschutzerklärung.',
    },
    {
      q: 'Ich habe schon Anmeldungen, zum Beispiel aus Google Forms. Geht das auch?',
      a: <>Ja. Exportiere sie als CSV-Datei und <Link to="/tool" className="underline text-accent">lade sie hier hoch</Link>.</>,
    },
  ]

  const [open, setOpen] = useState(null)

  return (
    <section className="py-14 md:py-20 px-4 bg-white">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-display text-gray-900 mb-4">Häufige Fragen</h2>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-5 text-left font-semibold text-gray-900 hover:bg-gray-50 transition-colors"
              >
                <span>{faq.q}</span>
                <span
                  className="text-xl text-accent transition-transform duration-200 flex-shrink-0 ml-4"
                  style={{ transform: open === i ? 'rotate(45deg)' : 'rotate(0deg)' }}
                >
                  +
                </span>
              </button>
              {open === i && (
                <div className="px-6 pb-5 text-gray-500 leading-relaxed border-t border-gray-100 pt-4">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Explainer />
        <HowItWorks />
        <FAQ />
      </main>
      <Footer />
    </div>
  )
}
