import { Link } from 'react-router-dom'

const ACCENT = '#1D9E75'

export default function DatenschutzPage() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-gray-900">
            <span style={{ color: ACCENT }}>🍽️</span>
            <span>Running Dinner</span>
          </Link>
          <Link to="/" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">← Zurück zur Startseite</Link>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Datenschutzerklärung</h1>
        <p className="text-gray-400 text-sm mb-12">Stand: Januar 2027</p>

        <div className="prose prose-gray max-w-none space-y-10 text-gray-700 leading-relaxed">

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">1. Verantwortlicher</h2>
            <p>
              Verantwortlicher im Sinne der Datenschutz-Grundverordnung (DSGVO) ist:
            </p>
            <div className="mt-3 p-4 bg-gray-50 rounded-xl text-sm">
              <p className="font-semibold text-gray-900">Lorenz Nitsch</p>
              <p>E-Mail: <a href="mailto:lorenz_nitsch@hotmail.de" className="underline" style={{ color: ACCENT }}>lorenz_nitsch@hotmail.de</a></p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">2. Datenverarbeitung im Überblick</h2>
            <p>
              Diese Webanwendung verarbeitet Daten auf zwei Wegen:
            </p>
            <ul className="mt-3 list-disc pl-5 space-y-2 text-sm">
              <li>
                <strong>In Ihrem Browser:</strong> Plan, Nachrichten und CSV-Import werden in Ihrem Browser verarbeitet.
                Der Zwischenstand mit Teamdaten, Einstellungen und Plan wird dort im lokalen Speicher (localStorage) abgelegt,
                damit er beim Neuladen erhalten bleibt. Im Generator können Sie ihn jederzeit löschen. Liegt das
                letzte Öffnen mehr als 30 Tage zurück, wird er beim nächsten Öffnen des Generators gelöscht. Für Adresssuche, Karten und Routen werden dabei Adressen oder
                Koordinaten an externe Dienste übertragen (siehe Abschnitt 6).
              </li>
              <li>
                <strong>Serverseitig (Supabase):</strong> Wenn Sie die Umfrage-Funktion nutzen, werden Anmeldedaten
                von Teilnehmern (Namen, Adressen, E-Mail-Adressen, Telefonnummern, Ernährungsangaben) in einer
                Datenbank bei Supabase gespeichert (siehe Abschnitt 5).
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">3. Hosting (Vercel)</h2>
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
              {' '}<a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: ACCENT }}>Datenschutzrichtlinie von Vercel</a>.
              Da Vercel in den USA ansässig ist, erfolgt eine Datenübermittlung in ein Drittland.
              Vercel setzt hierbei Standardvertragsklauseln (SCCs) gemäß Art.&nbsp;46 DSGVO ein.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">4. Keine Cookies, kein Tracking, keine Analytics</h2>
            <p>
              Diese Website verwendet <strong>keine Cookies</strong>, kein Tracking, keine
              Analysetools (wie Google Analytics o.&nbsp;Ä.) und keine Remarketing-Pixel. Nur der
              Generator speichert einen Zwischenstand lokal in Ihrem Browser (siehe Abschnitt 2).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">5. Speicherung von Anmeldedaten (Supabase)</h2>
            <p>
              Wenn Teilnehmer das Online-Anmeldeformular unter <code className="bg-gray-100 px-1 rounded text-sm">/survey/:id</code> ausfüllen,
              werden folgende Daten in einer Datenbank bei <strong>Supabase Inc.</strong> gespeichert:
            </p>
            <ul className="mt-3 list-disc pl-5 space-y-1 text-sm">
              <li>Namen der Teilnehmer</li>
              <li>E-Mail-Adresse(n) (bis zu drei pro Gruppe)</li>
              <li>Telefonnummer(n)</li>
              <li>Wohnadresse (Straße, Hausnummer, PLZ, Ort, Klingelschild)</li>
              <li>Ernährungsweise und Allergien</li>
              <li>Freitext-Hinweise</li>
            </ul>
            <p className="mt-3">
              Zugriff auf alle Angaben haben der Organisator des jeweiligen Events (Inhaber des Admin-Links) und der
              Betreiber dieser Website. Für den Ablauf des Abends gibt der Organisator Adresse und Klingelschild an die
              Gruppen weiter, die dort essen, und Allergien an die Gruppen, die kochen. Die Daten werden ausschließlich
              zur Planung und Durchführung des Running Dinners verwendet.
            </p>
            <p className="mt-2">
              Supabase betreibt seine Datenbankserver innerhalb der EU (Frankfurt, AWS eu-central-1).
              Weitere Informationen finden Sie in der{' '}
              <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: ACCENT }}>Datenschutzrichtlinie von Supabase</a>.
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
              <strong>Löschung:</strong> Der Organisator kann die Umfrage mit allen Anmeldungen in der Admin-Ansicht selbst löschen.
              Bis dahin bleiben die Daten gespeichert. Sie können jederzeit die Löschung Ihrer Daten beim Organisator oder unter{' '}
              <a href="mailto:lorenz_nitsch@hotmail.de" className="underline" style={{ color: ACCENT }}>lorenz_nitsch@hotmail.de</a> beantragen.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">6. Externe Dienste für Adressen, Karten und Routen</h2>
            <p>Beim Erstellen und Ansehen eines Dinner-Plans sendet Ihr Browser Daten direkt an diese Dienste. Dabei wird auch Ihre IP-Adresse übertragen:</p>
            <ul className="mt-3 list-disc pl-5 space-y-2 text-sm">
              <li><strong>Nominatim</strong> (nominatim.openstreetmap.org, OpenStreetMap Foundation): Beim Klick auf „Dinner-Plan erstellen“ werden die Adressen aller Teams und des Nachspeise-Orts übertragen, um ihre Koordinaten zu ermitteln.</li>
              <li><strong>OpenStreetMap-Karten</strong> (tile.openstreetmap.org): Beim Anzeigen einer Karte wird der sichtbare Kartenausschnitt abgerufen.</li>
              <li><strong>OSRM</strong> (router.project-osrm.org): Beim Öffnen der Routen werden die Koordinaten der Stationen jedes Teams übertragen.</li>
              <li><strong>BVG-Auskunft</strong> (v6.bvg.transport.rest, ein unabhängig betriebener Zugang zur Fahrplanauskunft): Nur wenn Sie bei den Routen „Öffis“ auswählen, werden Koordinaten der Stationen sowie Datum und Uhrzeit übertragen.</li>
            </ul>
            <p className="mt-3">
              Namen, Telefonnummern und E-Mail-Adressen werden an diese Dienste nicht übertragen. Informationen zu
              OpenStreetMap finden Sie in der{' '}
              <a href="https://osmfoundation.org/wiki/Privacy_Policy" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: ACCENT }}>Datenschutzrichtlinie der OpenStreetMap Foundation</a>.
            </p>
            <p className="mt-2">
              Ein geteilter Kartenlink enthält die Koordinaten der Gastgeber-Orte, aber keine Namen oder Adressen.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">7. Weitere clientseitige Funktionen</h2>
            <p>Folgende Funktionen verarbeiten Daten ausschließlich lokal – es findet kein Datentransfer statt:</p>
            <ul className="mt-3 list-disc pl-5 space-y-1 text-sm">
              <li><strong>Kalender-Einladungen (.ics):</strong> Werden direkt im Browser generiert und lokal gespeichert. Es werden keine Daten übertragen.</li>
              <li><strong>Sprachumschaltung (Deutsch / Englisch):</strong> Rein clientseitig per React-State. Keine zusätzliche Datenverarbeitung.</li>
              <li><strong>mailto-Links:</strong> Beim Klick auf „Mail öffnen" wird Ihre native Mail-App geöffnet. Die Nachricht wird direkt von Ihrem Gerät versendet, nicht über unsere Server.</li>
              <li><strong>CSV-Import und CSV-Export:</strong> Werden vollständig im Browser verarbeitet.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">8. Ihre Rechte gemäß DSGVO</h2>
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
              {' '}<a href="mailto:lorenz_nitsch@hotmail.de" className="underline" style={{ color: ACCENT }}>lorenz_nitsch@hotmail.de</a>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">9. Beschwerderecht bei der Aufsichtsbehörde</h2>
            <p>
              Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde über die Verarbeitung
              Ihrer personenbezogenen Daten zu beschweren. Die zuständige Aufsichtsbehörde in Berlin ist:
            </p>
            <div className="mt-3 p-4 bg-gray-50 rounded-xl text-sm">
              <p className="font-semibold text-gray-900">Berliner Beauftragte für Datenschutz und Informationsfreiheit</p>
              <p>Friedrichstr. 219, 10969 Berlin</p>
              <p>Website: <a href="https://www.datenschutz-berlin.de" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: ACCENT }}>www.datenschutz-berlin.de</a></p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">10. Aktualität und Änderungen</h2>
            <p>
              Diese Datenschutzerklärung ist aktuell gültig. Durch die Weiterentwicklung der Website
              oder aufgrund geänderter gesetzlicher bzw. behördlicher Vorgaben kann es notwendig werden,
              diese Datenschutzerklärung anzupassen. Die jeweils aktuelle Fassung ist stets unter
              {' '}<code className="bg-gray-100 px-1 rounded text-sm">/datenschutz</code> abrufbar.
            </p>
          </section>

        </div>
      </main>

      <footer className="bg-gray-900 text-gray-400 py-10 px-4 mt-16">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 font-bold text-white">
            <span>🍽️</span>
            <span>Running Dinner Generator</span>
          </div>
          <div className="flex gap-6 text-sm flex-wrap justify-center">
            <Link to="/fuer-gaeste" className="hover:text-white transition-colors">Für Gäste</Link>
            <Link to="/datenschutz" className="hover:text-white transition-colors">Datenschutz</Link>
            <a href="https://github.com/lorenznitsch/running-dinner" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">GitHub</a>
            <a href="mailto:lorenz_nitsch@hotmail.de" className="hover:text-white transition-colors">Kontakt</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
