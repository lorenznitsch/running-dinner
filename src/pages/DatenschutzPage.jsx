import { Link } from 'react-router-dom'
import Footer from '../components/Footer'
import Logo from '../components/Logo'


export default function DatenschutzPage() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Logo />
          <Link to="/" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">← Startseite</Link>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-display text-gray-900 mb-2">Datenschutzerklärung</h1>
        <p className="text-gray-400 text-sm mb-12">Stand: Januar 2027</p>

        <div className="prose prose-gray max-w-none space-y-10 text-gray-700 leading-relaxed">

          <section>
            <h2 className="text-xl font-display text-gray-900 mb-3">1. Verantwortlicher</h2>
            <p>
              Verantwortlicher im Sinne der Datenschutz-Grundverordnung (DSGVO) ist:
            </p>
            <div className="mt-3 p-4 bg-gray-50 rounded-xl text-sm">
              <p className="font-semibold text-gray-900">Lorenz Nitsch</p>
              <p>E-Mail: <a href="mailto:lorenz_nitsch@hotmail.de" className="underline text-accent">lorenz_nitsch@hotmail.de</a></p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-900 mb-3">2. Datenverarbeitung im Überblick</h2>
            <p>
              Diese Webanwendung verarbeitet Daten auf zwei Wegen:
            </p>
            <ul className="mt-3 list-disc pl-5 space-y-2 text-sm">
              <li>
                <strong>In Ihrem Browser:</strong> Plan, Nachrichten und CSV-Import werden in Ihrem Browser verarbeitet.
                Der Zwischenstand mit Teamdaten, Einstellungen und Plan wird dort im lokalen Speicher (localStorage) abgelegt,
                damit er beim Neuladen erhalten bleibt. Mit „Plan löschen“ können Sie ihn jederzeit entfernen. Liegt das
                letzte Öffnen mehr als 30 Tage zurück, wird er beim nächsten Öffnen der Planungsseite gelöscht.
                Wenn Sie ein Dinner anlegen oder verwalten, merkt sich der Browser dort außerdem Name, Datum und Verwaltungslink,
                bis Sie den Eintrag auf der Startseite aus der Liste nehmen. Angefangene Anmeldungen bleiben nur bis zum
                Absenden oder bis zum Schließen des Tabs im Browser (sessionStorage). Für Adresssuche, Karten und Routen werden dabei Adressen oder
                Koordinaten an externe Dienste übertragen (siehe Abschnitt 6).
              </li>
              <li>
                <strong>Serverseitig (Supabase):</strong> Wenn Sie ein Dinner anlegen, werden dessen Eckdaten (Name, Datum, Uhrzeiten, Kontakt für Fragen, Ort der Nachspeise) gespeichert. Den Kontakt für Fragen sieht jeder, der den Link zur Anmeldung hat. Melden sich Teams an, werden deren Anmeldedaten
                von Teilnehmern (Namen, Adressen, E-Mail-Adressen, Telefonnummern, Ernährungsangaben) in einer
                Datenbank bei Supabase gespeichert (siehe Abschnitt 5).
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-900 mb-3">3. Hosting (Vercel)</h2>
            <p>
              Diese Website wird über die Infrastruktur von <strong>Vercel Inc.</strong> (340 Pine Street,
              Suite 1201, San Francisco, CA 94104, USA) gehostet. Beim Aufruf der Website werden
              technisch bedingt folgende Daten durch Vercel verarbeitet:
            </p>
            <ul className="mt-3 list-disc pl-5 space-y-1 text-sm">
              <li>IP-Adresse des anfragenden Geräts</li>
              <li>Datum und Uhrzeit des Zugriffs</li>
              <li>Aufgerufene URL, HTTP-Methode und Statuscode</li>
              <li>Übertragene Datenmenge</li>
              <li>Browser-Typ und Betriebssystem (User-Agent)</li>
            </ul>
            <p className="mt-3">
              Diese Daten werden von Vercel zur Bereitstellung und Absicherung des Dienstes verarbeitet.
              Rechtsgrundlage ist Art.&nbsp;6 Abs.&nbsp;1 lit.&nbsp;f DSGVO (berechtigtes Interesse an
              einem sicheren Betrieb). Weitere Informationen finden Sie in der
              {' '}<a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="underline text-accent">Datenschutzrichtlinie von Vercel</a>.
              Da Vercel in den USA ansässig ist, erfolgt eine Datenübermittlung in ein Drittland.
              Vercel setzt hierbei Standardvertragsklauseln (SCCs) gemäß Art.&nbsp;46 DSGVO ein.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-900 mb-3">4. Keine Cookies, kein Tracking, keine Analytics</h2>
            <p>
              Diese Website verwendet <strong>keine Cookies</strong>, kein Tracking, keine
              Analysetools (wie Google Analytics o.&nbsp;Ä.) und keine Remarketing-Pixel. Nur
              der Zwischenstand, die Liste Ihrer Dinner und angefangene Anmeldungen liegen lokal in Ihrem Browser (siehe Abschnitt 2).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-900 mb-3">5. Speicherung von Anmeldedaten (Supabase)</h2>
            <p>
              Wenn Teilnehmer das Online-Anmeldeformular unter <code className="bg-gray-100 px-1 rounded text-sm">/survey/:id</code> ausfüllen,
              werden folgende Daten in einer Datenbank bei <strong>Supabase Inc.</strong> gespeichert:
            </p>
            <ul className="mt-3 list-disc pl-5 space-y-1 text-sm">
              <li>Namen der Teilnehmer</li>
              <li>E-Mail-Adresse(n) (bis zu drei pro Team)</li>
              <li>Telefonnummer(n)</li>
              <li>Wohnadresse (Straße, Hausnummer, PLZ, Ort, Klingelschild)</li>
              <li>Ernährungsweise und Allergien</li>
              <li>Gänge, die Sie nicht kochen können</li>
              <li>Freitext-Hinweise</li>
            </ul>
            <p className="mt-3">
              Zugriff auf alle Angaben haben der Organisator des jeweiligen Events (Inhaber des Verwaltungslinks) und der
              Betreiber dieser Website. Für den Ablauf des Abends gibt der Organisator Adresse und Klingelschild an die
              Teams weiter, die dort essen, und Allergien an die Teams, die kochen. Die Daten werden ausschließlich
              zur Planung und Durchführung des Running Dinners verwendet.
            </p>
            <p className="mt-2">
              Supabase betreibt seine Datenbankserver innerhalb der EU (Frankfurt, AWS eu-central-1).
              Weitere Informationen finden Sie in der{' '}
              <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer" className="underline text-accent">Datenschutzrichtlinie von Supabase</a>.
              Rechtsgrundlage ist Ihre Einwilligung, die Sie im Formular ausdrücklich erteilen
              (Art.&nbsp;6 Abs.&nbsp;1 lit.&nbsp;a DSGVO, für Angaben zu Allergien Art.&nbsp;9 Abs.&nbsp;2 lit.&nbsp;a DSGVO).
              Der Zeitpunkt der Einwilligung wird gespeichert. Sie können sie jederzeit mit Wirkung für die Zukunft widerrufen.
            </p>
            <p className="mt-2">
              <strong>E-Mail-Adressen:</strong> Die gespeicherten E-Mail-Adressen können vom Organisator genutzt werden,
              um Teilnehmer mit dem persönlichen Dinner-Plan zu kontaktieren. Das Versenden erfolgt über die native
              Mail-App des Organisators (mailto-Link) – es werden keine E-Mails über Drittanbieter-Server versendet.
            </p>
            <p className="mt-2">
              <strong>Löschung:</strong> Der Organisator kann einzelne Anmeldungen ändern oder entfernen und das Dinner mit allen Anmeldungen auf der Verwaltungsseite löschen.
              Bis dahin bleiben die Daten gespeichert. Sie können jederzeit die Löschung Ihrer Daten beim Organisator oder unter{' '}
              <a href="mailto:lorenz_nitsch@hotmail.de" className="underline text-accent">lorenz_nitsch@hotmail.de</a> beantragen.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-900 mb-3">6. Externe Dienste für Adressen, Karten und Routen</h2>
            <p>Beim Erstellen und Ansehen eines Dinner-Plans sendet Ihr Browser Daten direkt an diese Dienste. Dabei wird auch Ihre IP-Adresse übertragen:</p>
            <ul className="mt-3 list-disc pl-5 space-y-2 text-sm">
              <li><strong>Nominatim</strong> (nominatim.openstreetmap.org, OpenStreetMap Foundation): Beim Erstellen oder Aktualisieren des Plans werden die Adressen aller Teams und des Nachspeise-Orts übertragen, um ihre Koordinaten zu ermitteln.</li>
              <li><strong>OpenStreetMap-Karten</strong> (tile.openstreetmap.org): Beim Anzeigen einer Karte wird der sichtbare Kartenausschnitt abgerufen.</li>
              <li><strong>OSRM</strong> (router.project-osrm.org): Beim Öffnen von „Wege der Teams“ werden die Koordinaten der Stationen jedes Teams übertragen.</li>
              <li><strong>BVG-Auskunft</strong> (v6.bvg.transport.rest, ein unabhängig betriebener Zugang zur Fahrplanauskunft): Nur wenn Sie dort „Öffis“ auswählen, werden Koordinaten der Stationen sowie Datum und Uhrzeit übertragen.</li>
            </ul>
            <p className="mt-3">
              Namen, Telefonnummern und E-Mail-Adressen werden an diese Dienste nicht übertragen. Informationen zu
              OpenStreetMap finden Sie in der{' '}
              <a href="https://osmfoundation.org/wiki/Privacy_Policy" target="_blank" rel="noopener noreferrer" className="underline text-accent">Datenschutzrichtlinie der OpenStreetMap Foundation</a>.
            </p>
            <p className="mt-2">
              Ein geteilter Kartenlink enthält die Koordinaten der Gastgeber-Orte, aber keine Namen oder Adressen.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-900 mb-3">7. Weitere clientseitige Funktionen</h2>
            <p>Folgende Funktionen verarbeiten Daten ausschließlich lokal – es findet kein Datentransfer statt:</p>
            <ul className="mt-3 list-disc pl-5 space-y-1 text-sm">
              <li><strong>Kalender-Einladungen (.ics):</strong> Werden direkt im Browser generiert und lokal gespeichert. Es werden keine Daten übertragen.</li>
              <li><strong>Sprachumschaltung (Deutsch / Englisch):</strong> Rein clientseitig per React-State. Keine zusätzliche Datenverarbeitung.</li>
              <li><strong>mailto-Links:</strong> Beim Klick auf „Mail öffnen" wird Ihre native Mail-App geöffnet. Die Nachricht wird direkt von Ihrem Gerät versendet, nicht über unsere Server.</li>
              <li><strong>CSV-Import und CSV-Export:</strong> Werden vollständig im Browser verarbeitet.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-900 mb-3">8. Ihre Rechte gemäß DSGVO</h2>
            <p>Sie haben gegenüber dem Verantwortlichen folgende Rechte:</p>
            <ul className="mt-3 list-disc pl-5 space-y-1 text-sm">
              <li><strong>Auskunftsrecht</strong> (Art.&nbsp;15 DSGVO): Sie können Auskunft über die zu Ihrer Person gespeicherten Daten verlangen.</li>
              <li><strong>Recht auf Berichtigung</strong> (Art.&nbsp;16 DSGVO): Sie können die Berichtigung unrichtiger Daten verlangen.</li>
              <li><strong>Recht auf Löschung</strong> (Art.&nbsp;17 DSGVO): Sie können die Löschung Ihrer personenbezogenen Daten verlangen.</li>
              <li><strong>Recht auf Einschränkung der Verarbeitung</strong> (Art.&nbsp;18 DSGVO)</li>
              <li><strong>Recht auf Datenübertragbarkeit</strong> (Art.&nbsp;20 DSGVO)</li>
              <li><strong>Widerspruchsrecht</strong> (Art.&nbsp;21 DSGVO)</li>
              <li><strong>Recht auf Beschwerde</strong> bei einer Aufsichtsbehörde (Art.&nbsp;77 DSGVO)</li>
            </ul>
            <p className="mt-3 text-sm">
              Für Anfragen bezüglich Ihrer gespeicherten Daten wenden Sie sich bitte an den Organisator Ihres Events
              oder per E-Mail an
              {' '}<a href="mailto:lorenz_nitsch@hotmail.de" className="underline text-accent">lorenz_nitsch@hotmail.de</a>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-900 mb-3">9. Beschwerderecht bei der Aufsichtsbehörde</h2>
            <p>
              Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde über die Verarbeitung
              Ihrer personenbezogenen Daten zu beschweren. Die zuständige Aufsichtsbehörde in Berlin ist:
            </p>
            <div className="mt-3 p-4 bg-gray-50 rounded-xl text-sm">
              <p className="font-semibold text-gray-900">Berliner Beauftragte für Datenschutz und Informationsfreiheit</p>
              <p>Friedrichstr. 219, 10969 Berlin</p>
              <p>Website: <a href="https://www.datenschutz-berlin.de" target="_blank" rel="noopener noreferrer" className="underline text-accent">www.datenschutz-berlin.de</a></p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-900 mb-3">10. Aktualität und Änderungen</h2>
            <p>
              Diese Datenschutzerklärung ist aktuell gültig. Durch die Weiterentwicklung der Website
              oder aufgrund geänderter gesetzlicher bzw. behördlicher Vorgaben kann es notwendig werden,
              diese Datenschutzerklärung anzupassen. Die jeweils aktuelle Fassung ist stets unter
              {' '}<code className="bg-gray-100 px-1 rounded text-sm">/datenschutz</code> abrufbar.
            </p>
          </section>

        </div>
      </main>

      <Footer className="mt-16" />
    </div>
  )
}
