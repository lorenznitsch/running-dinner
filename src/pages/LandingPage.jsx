import { Link } from 'react-router-dom'
import Footer from '../components/Footer'
import { useState } from 'react'
import CreateSurveyModal from '../components/CreateSurveyModal'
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

function Hero() {
  const [showModal, setShowModal] = useState(false)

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
          <button
            onClick={() => setShowModal(true)}
            className="btn btn-primary"
          >
            Umfrage erstellen & starten
          </button>
          <Link
            to="/fuer-gaeste"
            className="btn btn-secondary"
          >
            Infos für Gäste →
          </Link>
        </div>
      </div>
      {showModal && <CreateSurveyModal onClose={() => setShowModal(false)} />}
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
  { title: 'Umfrage erstellen', desc: 'Datum und Uhrzeit eintragen, Link an die Gäste schicken.' },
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
      q: 'Was ist ein Running Dinner?',
      a: 'Beim Running Dinner melden sich Gruppen von je 2–3 Personen an. Das Abendessen wird in drei Gänge aufgeteilt (Vorspeise, Hauptspeise, Nachspeise). Pro Gang essen jeweils 3 Teams zusammen – die Teams werden nach jedem Gang neu gemischt, sodass jeder Gang an einem anderen Ort mit anderen Personen stattfindet. Zur Nachspeise kommen alle gemeinsam an einem Ort zusammen.',
    },
    {
      q: 'Werden meine Daten gespeichert?',
      a: 'Anmeldedaten (Namen, Adressen, E-Mails) werden in einer sicheren Datenbank (Supabase, Server in der EU) gespeichert, damit du als Organisator jederzeit Zugriff hast. Die Daten werden nur für dieses Event genutzt. Mehr dazu in der Datenschutzerklärung.',
    },
    {
      q: 'Kann ich auch Google Forms verwenden?',
      a: 'Ja, als Alternative kannst du Anmeldedaten per CSV-Datei importieren. Lade einfach den Generator ohne Umfrage und importiere deine eigene CSV. Für die meisten Fälle empfehlen wir aber die eingebaute Umfrage – einfacher und alles an einem Ort.',
    },
    {
      q: 'Wie viele Teams sind möglich?',
      a: 'Der Algorithmus funktioniert am besten mit mindestens 9 Teams (damit 3×3 Gruppen gebildet werden können). Es gibt keine obere Grenze – wir haben es mit bis zu 60 Teams getestet.',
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
