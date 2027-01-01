import { Link } from 'react-router-dom'
import Footer from '../components/Footer'
import { useState } from 'react'
import StartButton from '../components/StartButton'
import CourseTables from '../components/CourseTables'
import Steps from '../components/Steps'
import Logo from '../components/Logo'


function GuestExplainer() {
  return (
    <section className="py-14 md:py-20 px-4 bg-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-display text-gray-900 mb-4">So läuft ein Running Dinner ab</h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto leading-relaxed">
            Ihr seid zu zweit oder zu dritt ein Team. Einen Gang kocht ihr selbst, für die anderen seid ihr eingeladen.
            Nach jedem Gang mischt sich die Runde neu.
          </p>
        </div>
        <CourseTables />
      </div>
    </section>
  )
}

const STEPS = [
  { title: 'Anmeldung ausfüllen', desc: 'Ihr bekommt einen Link und tragt Namen, Adresse, Ernährung und Allergien ein. Die Anmeldung ist verbindlich.' },
  { title: 'Persönlichen Plan erhalten', desc: 'Vor dem Abend kommt euer Plan per WhatsApp oder E-Mail. Darin steht, wo ihr wann hingeht und was ihr vorbereitet.' },
  { title: 'Abend genießen', desc: 'Pro Gang esst ihr in einer anderen Wohnung mit zwei anderen Gruppen.' },
]

function StepByStep() {
  return (
    <section className="py-14 md:py-20 px-4 bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-display text-gray-900 mb-10 text-center">Schritt für Schritt</h2>
        <Steps steps={STEPS} />
      </div>
    </section>
  )
}

function GuestFAQ() {
  const faqs = [
    {
      q: 'Werde ich im Vorhinein wissen, welche Personen ich treffe?',
      a: 'Nein – und das ist der Spaß daran! Die Gäste-Zusammensetzung pro Gang bleibt bis zum Abend selbst eine Überraschung. Im Dinner-Plan steht nur, wo ihr hingehen sollt. Wer sonst noch an dem Tisch sein wird, erfahrt ihr erst, wenn ihr klingelt.',
    },
    {
      q: 'Werde ich im Vorhinein wissen, wo ich genau hin muss?',
      a: 'Ja. Ihr erhaltet vor dem Event euren persönlichen Dinner-Plan mit den genauen Adressen für jeden Gang – inklusive Klingelschild und Uhrzeit. So könnt ihr euch entspannt auf den Weg machen.',
    },
    {
      q: 'Für wie viele Personen muss ich einen Gang vorbereiten?',
      a: 'Meist für etwa 6 Personen, euch selbst eingeschlossen. Die genaue Zahl steht in eurem persönlichen Dinner-Plan. Plant also großzügig – ein guter Richtwert sind ca. 20–30 % mehr als ihr denkt.',
    },
    {
      q: 'Kann ich mir aussuchen, welchen Gang ich vorbereiten möchte?',
      a: 'In der Regel nicht – der Gang wird per Los (durch den Algorithmus) zugeteilt. So ist die Verteilung fair und der Abend überraschend. Falls ihr eine starke Präferenz oder Einschränkung habt (z.&nbsp;B. keine Kochgelegenheit für ein Hauptgericht), könnt ihr das im Anmeldeformular unter „Hinweise" angeben. Der Organisator berücksichtigt das nach Möglichkeit.',
    },
  ]

  const [open, setOpen] = useState(null)

  return (
    <section className="py-14 md:py-20 px-4 bg-white">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-display text-gray-900 mb-4">Häufige Fragen von Gästen</h2>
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
                <div
                  className="px-6 pb-5 text-gray-500 leading-relaxed border-t border-gray-100 pt-4"
                  dangerouslySetInnerHTML={{ __html: faq.a }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function FuerGaestePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-4">
            <Link to="/fuer-gaeste" className="hidden sm:block text-sm font-semibold text-accent">Für Gäste</Link>
            <StartButton />
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gray-50 py-14 md:py-20 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-display text-gray-900 leading-tight mb-6">
            Alles, was du als<br />
            <span className="text-accent">Gast wissen musst.</span>
          </h1>
          <p className="text-xl text-gray-500 max-w-xl mx-auto leading-relaxed">
            Du wurdest zu einem Running Dinner eingeladen? Hier erfährst du, wie der Abend abläuft und was du erwartest.
          </p>
        </div>
      </section>

      <main className="flex-1">
        <GuestExplainer />
        <StepByStep />
        <GuestFAQ />

        {/* CTA */}
        <section className="py-14 px-4 text-center bg-accent-soft">
          <div className="max-w-xl mx-auto">
            <h2 className="text-2xl font-display text-gray-900 mb-3">Du organisierst ein Running Dinner?</h2>
            <p className="text-gray-500 mb-6">Mit dem Running Dinner Generator erstellst du Umfrage, Plan und Nachrichten in wenigen Minuten.</p>
            <Link
              to="/"
              className="btn btn-primary"
            >
              Zum Generator →
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}
