import { Link } from 'react-router-dom'
import { LANDING_FAQS_EN } from '../content/faqEn'
import Faq from '../components/Faq'
import Footer from '../components/Footer'
import { useState } from 'react'
import { adminPath, forgetDinner, loadDinners } from '../lib/myDinners'
import StartButton from '../components/StartButton'
import CourseTables from '../components/CourseTables'
import Steps from '../components/Steps'
import LanguageSwitch from '../components/LanguageSwitch'
import Logo from '../components/Logo'
import { useLang } from '../lib/i18n'


function Navbar() {
  const { tr } = useLang()
  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-4">
          <Link to="/fuer-gaeste" className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors hidden sm:block">
            {tr('Für Gäste', 'For guests')}
          </Link>
          <LanguageSwitch />
          <StartButton />
        </div>
      </div>
    </nav>
  )
}

/** Dinner, die in diesem Browser angelegt oder geöffnet wurden */
function MyDinners() {
  const { tr, locale } = useLang()
  const [dinners, setDinners] = useState(loadDinners)
  if (dinners.length === 0) return null
  return (
    <section aria-labelledby="my-dinners" className="max-w-xl mx-auto mt-10 bg-white border border-gray-200 rounded-2xl p-5 text-left">
      <h2 id="my-dinners" className="font-display text-xl text-gray-900">{tr('Deine Dinner', 'Your dinners')}</h2>
      <ul className="divide-y divide-gray-100">
        {dinners.map(d => (
          <li key={d.id} className="py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 break-words">{d.name || 'Running Dinner'}</p>
              {d.date && <p className="text-sm text-gray-600">{new Date(`${d.date}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}</p>}
              <button onClick={() => setDinners(forgetDinner(d.id))} className="text-sm text-gray-500 underline hover:text-gray-900 min-h-8">{tr('Aus der Liste nehmen', 'Remove from list')}</button>
            </div>
            <Link to={adminPath(d.id, d.token)} className="btn btn-sm btn-primary flex-shrink-0">{tr('Öffnen', 'Open')}</Link>
          </li>
        ))}
      </ul>
      <p className="text-xs text-gray-500">{tr('Diese Liste gibt es nur in diesem Browser. „Aus der Liste nehmen“ löscht keine Anmeldungen, du brauchst danach deinen Verwaltungslink.', 'This list only exists in this browser. “Remove from list” does not delete any registrations, but you will need your admin link afterwards.')}</p>
    </section>
  )
}

function Hero() {
  const { tr } = useLang()
  return (
    <section className="bg-gray-50 pt-14 pb-16 md:py-20 px-4">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-[2.6rem] md:text-6xl font-display text-gray-900 leading-tight mb-6">
          {tr('Dein Running Dinner,', 'Your Running Dinner,')}<br />
          <span className="text-accent">{tr('leicht geplant.', 'planned with ease.')}</span>
        </h1>
        <p className="text-xl text-gray-500 text-balance mb-10 max-w-xl mx-auto">
          {tr('Drei Gänge, drei Wohnungen, lauter neue Leute am Tisch. Du lädst ein, wir verteilen die Teams. Kostenlos und ohne Konto.', 'Three courses, three homes, new people at every table. You send the invitations, we assign the teams. Free and without an account.')}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <StartButton className="btn btn-primary" />
          <Link to="/fuer-gaeste" className="btn btn-secondary">{tr('Infos für Gäste', 'Info for guests')}</Link>
        </div>
        <MyDinners />
      </div>
    </section>
  )
}

function Explainer() {
  const { tr } = useLang()
  return (
    <section className="py-14 md:py-20 px-4 bg-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-display text-gray-900 mb-4">{tr('Was ist ein Running Dinner?', 'What is a Running Dinner?')}</h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto leading-relaxed">
            {tr('Ihr kocht einen Gang bei euch zu Hause und seid für die anderen zu Gast. Nach jedem Gang mischt sich die Runde neu.', 'You cook one course at home and are a guest for the others. After each course, the groups are mixed again.')}
          </p>
        </div>
        <CourseTables />
      </div>
    </section>
  )
}

const STEPS = [
  { title: 'Dinner anlegen', desc: 'Datum und Uhrzeiten eintragen, Link an die Gäste schicken.', en: { title: 'Create a dinner', desc: 'Enter the date and times, then send the link to your guests.' } },
  { title: 'Anmeldungen sammeln', desc: 'Deine Gäste tragen Adresse, Ernährung und Allergien selbst ein.', en: { title: 'Collect registrations', desc: 'Your guests enter their address, diet and allergies themselves.' } },
  { title: 'Plan erstellen und verschicken', desc: 'Die Teams werden passend verteilt. Für jedes Team liegt eine fertige Nachricht bereit.', en: { title: 'Create and send the plan', desc: 'The teams are assigned to fitting tables. A finished message is ready for every team.' } },
]

function HowItWorks() {
  const { tr } = useLang()
  return (
    <section className="py-14 md:py-20 px-4 bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-display text-gray-900 mb-10 text-center">{tr('So funktioniert’s', 'How it works')}</h2>
        <Steps steps={tr(STEPS, STEPS.map(s => s.en))} />
      </div>
    </section>
  )
}

const linkCls = 'underline text-accent'

const FAQS = [
  {
    title: 'Vor dem Start',
    items: [
      {
        q: 'Wie viele Teams brauche ich?',
        a: 'Am besten mindestens 9 Teams, also 18 Personen. Dann trifft sich in der Regel niemand doppelt, nur bei genau 10 Teams klappt das nicht ganz. Möglich ist es ab 3 Teams, dann treffen sich einige mehrmals. Nach oben gibt es keine feste Grenze, getestet haben wir bis 60 Teams.',
      },
      {
        q: 'Muss die Zahl der Teams durch 3 teilbar sein?',
        a: 'Nein. Geht es nicht genau auf, essen an einigen Tischen 2 oder 4 Teams statt 3. Jedes Team hat trotzdem in jedem Gang einen Platz.',
      },
      {
        q: 'Kann ich als Organisator selbst mitessen?',
        a: 'Ja. Melde dein eigenes Team einfach über den Link für Gäste an, so wie alle anderen.',
      },
      {
        q: 'Wann sollte ich die Gäste einladen?',
        a: 'Schicke den Link etwa drei bis vier Wochen vorher herum. Schließe die Anmeldung ungefähr eine Woche vor dem Abend und verschicke dann die Pläne, damit alle in Ruhe einkaufen können.',
      },
      {
        q: 'Welche Uhrzeiten passen gut?',
        a: 'Voreingestellt sind 18:00, 19:30 und 21:00 Uhr. So bleibt pro Gang gut eine Stunde zum Essen und danach Zeit für den Weg. Liegen die Wohnungen weit auseinander, plane mehr Abstand ein.',
      },
      {
        q: 'Nachspeise: alle zusammen oder in kleinen Runden?',
        a: 'Alle zusammen ist ein schöner Abschluss, du brauchst dafür aber einen Ort, an den alle passen. Die Teams mit der Nachspeise bereiten sie zu Hause vor und bringen sie mit. Ohne so einen Ort nimmst du kleine Runden, dann wird auch die Nachspeise bei den Teams gegessen. Du kannst das auch erst beim Planen entscheiden.',
      },
      {
        q: 'Funktioniert das in jeder Stadt?',
        a: 'Ja. Am einfachsten wird der Abend, wenn alle in derselben Gegend wohnen. Die Wege mit dem Fahrrad kannst du dir überall anzeigen lassen, Verbindungen mit Bus und Bahn nur in Berlin und Brandenburg.',
      },
      {
        q: 'Was kostet das?',
        a: 'Nichts. Weder du noch deine Gäste brauchen ein Konto. Die Zutaten für den eigenen Gang zahlt üblicherweise jedes Team selbst.',
      },
    ],
  },
  {
    title: 'Anmeldungen',
    items: [
      {
        q: 'Kann ich Anmeldungen ändern oder selbst eintragen?',
        a: 'Ja. Auf deiner Verwaltungsseite kannst du jede Anmeldung bearbeiten oder entfernen. Möchtest du ein Team selbst eintragen, fülle die Anmeldung über den Link für Gäste aus und kläre vorher, dass das Team einverstanden ist.',
      },
      {
        q: 'Ich habe schon Anmeldungen, zum Beispiel aus Google Forms. Geht das auch?',
        a: <>Ja. Exportiere sie als CSV-Datei mit einer Zeile pro Team und <Link to="/tool" className={linkCls}>lade sie hier hoch</Link>. Hilfreich sind Spalten für Namen, Adresse, Klingelschild, Handynummer, E-Mail, Ernährung und Allergien.</>,
      },
      {
        q: 'Wie komme ich später wieder zu meinem Dinner?',
        a: 'Im selben Browser findest du es auf der Startseite unter „Deine Dinner“. Auf jedem anderen Gerät brauchst du deinen Verwaltungslink. Maile ihn dir am besten gleich nach dem Anlegen und gib ihn nicht weiter.',
      },
    ],
  },
  {
    title: 'Plan und Nachrichten',
    items: [
      {
        q: 'Wie werden die Teams verteilt?',
        a: 'Zuerst achten wir darauf, dass sich Teams möglichst nicht zweimal treffen. Danach zählen kurze Wege und eine ähnliche Ernährung am Tisch. Hat ein Team angegeben, dass es einen Gang nicht kochen kann, berücksichtigen wir das nach Möglichkeit.',
      },
      {
        q: 'Kann ich den Plan selbst anpassen?',
        a: 'Ja. Vor dem Erstellen kannst du festlegen, welche Teams nicht zusammen essen sollen. Im fertigen Plan kannst du Plätze und Gänge einzeln tauschen oder alles neu mischen.',
      },
      {
        q: 'Was ist mit Allergien und verschiedenen Ernährungsweisen?',
        a: 'Das fragt die Anmeldung ab. Wer kocht, liest in der eigenen Nachricht, ob der Gang vegetarisch oder vegan sein soll und welche Allergien es am Tisch gibt.',
      },
      {
        q: 'Wie bekommen die Gäste ihren Plan?',
        a: 'Du verschickst ihn. Für jedes Team liegt eine fertige Nachricht bereit, mit Uhrzeiten, Adressen und dem Gang, den es kocht, auf Deutsch oder Englisch. Ein Klick öffnet WhatsApp oder dein Mailprogramm, abschicken musst du selbst. Automatisch geht nichts raus.',
      },
      {
        q: 'Was ist, wenn ein Team absagt?',
        a: 'Findest du Ersatz, bearbeite die Anmeldung und trage dort das neue Team ein. Die Tische bleiben dann gleich. Ohne Ersatz entfernst du die Anmeldung, und der Plan wird neu gemischt. In beiden Fällen öffnest du danach den Plan und klickst auf „Übernehmen“. Beim Verschicken siehst du, welche Teams eine neue Nachricht brauchen.',
      },
      {
        q: 'Kann ich den Plan auf einem anderen Gerät öffnen?',
        a: 'Nein, der Plan liegt nur in dem Browser, in dem du ihn erstellt hast, und wird nach 30 Tagen ohne Öffnen gelöscht. Lade ihn zur Sicherheit als PDF herunter. Die Anmeldungen erreichst du mit dem Verwaltungslink von überall.',
      },
    ],
  },
  {
    title: 'Daten',
    items: [
      {
        q: 'Wo werden die Daten gespeichert, und wer sieht sie?',
        a: <>Die Anmeldungen liegen in einer Datenbank in der EU (Supabase). Sehen können sie alle, die deinen Verwaltungslink haben, und der Betreiber dieser Website. Lädst du stattdessen eine CSV-Datei hoch, bleiben die Anmeldungen in deinem Browser. Für Karte und Wege werden Adressen ohne Namen an Kartendienste übertragen. Mehr dazu in der <Link to="/datenschutz" className={linkCls}>Datenschutzerklärung</Link>.</>,
      },
      {
        q: 'Wie lösche ich alles nach dem Abend?',
        a: 'Ganz unten auf deiner Verwaltungsseite löschst du das Dinner mit allen Anmeldungen. Ein Plan, der in diesem Browser gespeichert ist, wird mitgelöscht. Heruntergeladene Dateien und verschickte Nachrichten bleiben bestehen.',
      },
    ],
  },
]

export default function LandingPage() {
  const { tr } = useLang()
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Explainer />
        <HowItWorks />
        <Faq title={tr('Häufige Fragen', 'Frequently asked questions')} groups={tr(FAQS, LANDING_FAQS_EN)}>
          {tr('Du bist eingeladen? Antworten für Gäste findest du unter', 'Have you been invited? You can find answers for guests under')} <Link to="/fuer-gaeste" className={linkCls}>{tr('Infos für Gäste', 'Info for guests')}</Link>.
        </Faq>
      </main>
      <Footer />
    </div>
  )
}
