import { Link } from 'react-router-dom'
import Faq from '../components/Faq'
import Footer from '../components/Footer'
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
  { title: 'Abend genießen', desc: 'Pro Gang esst ihr in einer anderen Wohnung mit zwei anderen Teams.' },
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

const FAQS = [
  {
    title: 'Anmeldung',
    items: [
      {
        q: 'Kann ich mich auch alleine anmelden?',
        a: 'Nein, ein Team besteht aus zwei oder drei Personen. Hast du noch niemanden, frag die Person, die dich eingeladen hat. Vielleicht sucht noch jemand.',
      },
      {
        q: 'Unsere Wohnung ist klein. Können wir trotzdem mitmachen?',
        a: 'Ja. Ihr braucht nur Platz für etwa 6 Personen, und die müssen nicht an einem richtigen Esstisch sitzen. Geht es bei euch gar nicht, könnt ihr auch bei Freunden kochen. Tragt dann deren Adresse und Klingelschild in die Anmeldung ein.',
      },
      {
        q: 'Kann ich mir aussuchen, welchen Gang ich vorbereiten möchte?',
        a: 'In der Regel nicht, der Gang wird zugeteilt. Könnt ihr einen Gang nicht kochen, zum Beispiel ohne Backofen, wählt ihr ihn in der Anmeldung ab. Das wird nach Möglichkeit berücksichtigt.',
      },
      {
        q: 'Was kostet die Teilnahme?',
        a: 'Die Anmeldung über diese Website ist kostenlos. Üblicherweise zahlt jedes Team die Zutaten für den Gang, den es kocht.',
      },
      {
        q: 'Was ist, wenn wir etwas ändern oder absagen müssen?',
        a: 'Meldet euch bei der Person, die euch eingeladen hat. Sie kann eure Anmeldung ändern oder entfernen. Sagt bitte so früh wie möglich Bescheid, denn andere Teams rechnen mit eurem Essen. Am besten schlagt ihr gleich ein Team vor, das für euch einspringt.',
      },
      {
        q: 'Wer sieht unsere Daten?',
        a: <>Die Organisierenden und der Betreiber dieser Website sehen alle Angaben. Teams, mit denen ihr esst, können eure Adresse und euer Klingelschild erfahren. Wer für euch kocht, erfährt eure Allergien. Mehr dazu in der <Link to="/datenschutz" className="underline text-accent">Datenschutzerklärung</Link>.</>,
      },
    ],
  },
  {
    title: 'Vor dem Abend',
    items: [
      {
        q: 'Wann erfahren wir, wo wir hinmüssen und was wir kochen?',
        a: 'Vor dem Abend bekommt ihr euren persönlichen Plan, oft etwa eine Woche vorher. Darin stehen für jeden Gang Uhrzeit, Adresse und Klingelschild und was ihr vorbereitet. Ist er kurz vorher noch nicht da, fragt bei den Organisierenden nach.',
      },
      {
        q: 'Wissen wir vorher, wen wir treffen?',
        a: 'Nein, und das ist der Spaß daran! Im Plan stehen nur die Adressen und der Name an der Klingel. Wer sonst noch am Tisch sitzt, erfahrt ihr erst, wenn ihr da seid.',
      },
      {
        q: 'Für wie viele Personen müssen wir kochen?',
        a: 'Meist für etwa 6 Personen, euch selbst eingeschlossen. Die genaue Zahl steht in eurem Plan. Plant ruhig großzügig, ein guter Richtwert sind 20 bis 30 % mehr, als ihr denkt.',
      },
      {
        q: 'Woher wissen wir, was unsere Gäste essen?',
        a: 'In eurem Plan steht, ob euer Gang vegetarisch oder vegan sein soll und welche Allergien oder Unverträglichkeiten es gibt. Steht dort nichts, könnt ihr kochen, was ihr möchtet.',
      },
      {
        q: 'Was eignet sich zum Kochen?',
        a: 'Am besten etwas, das ihr vorher fertig machen und dann nur noch aufwärmen oder anrichten könnt. So sitzt ihr mit am Tisch, statt in der Küche zu stehen. Für eine gemeinsame Nachspeise passt etwas, das sich gut transportieren lässt.',
      },
      {
        q: 'Wir kochen die Hauptspeise, sind vorher aber selbst eingeladen. Wie klappt das?',
        a: 'Bereitet alles vor, bevor ihr zur Vorspeise geht, und brecht dort ein paar Minuten früher auf. Dann müsst ihr zu Hause nur noch aufwärmen, bis eure Gäste klingeln.',
      },
      {
        q: 'Müssen wir etwas mitbringen?',
        a: 'Nur wenn ihr die Nachspeise für alle vorbereitet, dann nehmt ihr sie mit zum gemeinsamen Ort. Getränke stellt üblicherweise das Team, das gerade kocht. Ist etwas anderes geplant, sagen euch das die Organisierenden.',
      },
    ],
  },
  {
    title: 'Am Abend',
    items: [
      {
        q: 'Wie lange dauert ein Gang?',
        a: 'Meist liegen etwa 90 Minuten zwischen zwei Gängen, der Weg schon eingerechnet. Brecht also rechtzeitig auf und plant für den Ortswechsel 20 bis 30 Minuten ein. Die genauen Uhrzeiten stehen in eurem Plan.',
      },
      {
        q: 'Was machen wir, wenn wir uns verspäten oder die Adresse nicht finden?',
        a: 'Ruft die Organisierenden an. Oft steht dafür eine Nummer in eurem Plan, speichert sie am besten vorher ein.',
      },
      {
        q: 'Wie geht der Abend zu Ende?',
        a: 'Mit der Nachspeise. Meist treffen sich dafür alle an einem Ort, manchmal gibt es sie wieder in kleinen Runden. Was bei euch geplant ist, steht in eurem Plan.',
      },
    ],
  },
]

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
        <Faq title="Häufige Fragen von Gästen" groups={FAQS}>
          Deine Frage ist nicht dabei? Frag die Person, die dich eingeladen hat.
        </Faq>

        {/* CTA */}
        <section className="py-14 px-4 text-center bg-accent-soft">
          <div className="max-w-xl mx-auto">
            <h2 className="text-2xl font-display text-gray-900 mb-3">Du organisierst ein Running Dinner?</h2>
            <p className="text-gray-500 mb-6">Anmeldung, Plan und Nachrichten für alle Teams stehen in wenigen Minuten.</p>
            <Link
              to="/"
              className="btn btn-primary"
            >
              Zur Startseite
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}
