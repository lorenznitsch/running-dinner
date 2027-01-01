/** Datenschutzerklärung auf Englisch. Bei Änderungen auch PrivacyDe.jsx anpassen. */
const h2 = 'text-xl font-display text-gray-900 mb-3'
const link = 'underline text-accent'

const Ext = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className={link}>{children}</a>
const Mail = () => <a href="mailto:lorenz_nitsch@hotmail.de" className={link}>lorenz_nitsch@hotmail.de</a>

export default function PrivacyEn() {
  return (
    <>
      <p className="notice">This is a translation of the German privacy policy. If the two versions differ, the German version applies.</p>

      <section>
        <h2 className={h2}>1. Controller</h2>
        <p>The controller within the meaning of the General Data Protection Regulation (GDPR) is:</p>
        <div className="mt-3 p-4 bg-gray-50 rounded-xl text-sm">
          <p className="font-semibold text-gray-900">Lorenz Nitsch</p>
          <p>Email: <Mail /></p>
        </div>
      </section>

      <section>
        <h2 className={h2}>2. Overview of data processing</h2>
        <p>This web application processes data in two ways:</p>
        <ul className="mt-3 list-disc pl-5 space-y-2 text-sm">
          <li>
            <strong>In your browser:</strong> The plan, messages and CSV import are processed in your browser.
            Your work in progress, with team data, settings and plan, is kept there in local storage (localStorage)
            so that it is still there when you reload the page. You can remove it at any time with “Delete plan”. If you last
            opened it more than 30 days ago, it is deleted the next time you open the planning page.
            When you create or manage a dinner, the browser also remembers its name, date and admin link there
            until you remove the entry from the list on the home page. Registrations you have started only stay in the browser
            until you submit them or close the tab (sessionStorage). For address lookup, maps and routes, addresses or
            coordinates are sent to external services (see section 6).
          </li>
          <li>
            <strong>On the server (Supabase):</strong> When you create a dinner, its key details (name, date, times, contact for questions,
            dessert location) are stored. Anyone who has the registration link can see the contact for questions. When teams register,
            the participants’ registration data (names, addresses, email addresses, phone numbers, dietary information) is stored in a
            database at Supabase (see section 5).
          </li>
        </ul>
      </section>

      <section>
        <h2 className={h2}>3. Hosting (Vercel)</h2>
        <p>
          This website is hosted on the infrastructure of <strong>Vercel Inc.</strong> (340 Pine Street,
          Suite 1201, San Francisco, CA 94104, USA). When you visit the website, Vercel processes the following data
          for technical reasons:
        </p>
        <ul className="mt-3 list-disc pl-5 space-y-1 text-sm">
          <li>IP address of the requesting device</li>
          <li>Date and time of access</li>
          <li>Requested URL, HTTP method and status code</li>
          <li>Amount of data transferred</li>
          <li>Browser type and operating system (user agent)</li>
        </ul>
        <p className="mt-3">
          Vercel processes this data to provide and secure the service. The legal basis is Art.&nbsp;6(1)(f) GDPR
          (legitimate interest in secure operation). You can find more information in{' '}
          <Ext href="https://vercel.com/legal/privacy-policy">Vercel’s privacy policy</Ext>.
          As Vercel is based in the USA, data is transferred to a third country.
          Vercel uses standard contractual clauses (SCCs) in accordance with Art.&nbsp;46 GDPR for this.
        </p>
      </section>

      <section>
        <h2 className={h2}>4. No cookies, no tracking, no analytics</h2>
        <p>
          This website uses <strong>no cookies</strong>, no tracking, no analytics tools (such as Google Analytics)
          and no remarketing pixels. Only your work in progress, the list of your dinners, registrations you have started and the
          language you have chosen are kept locally in your browser (see sections 2 and 7).
        </p>
      </section>

      <section>
        <h2 className={h2}>5. Storage of registration data (Supabase)</h2>
        <p>
          When participants fill in the online registration form at <code className="bg-gray-100 px-1 rounded text-sm">/survey/:id</code>,
          the following data is stored in a database at <strong>Supabase Inc.</strong>:
        </p>
        <ul className="mt-3 list-disc pl-5 space-y-1 text-sm">
          <li>Names of the participants</li>
          <li>Email address(es) (up to three per team)</li>
          <li>Phone number(s)</li>
          <li>Home address (street, number, postcode, city, doorbell name)</li>
          <li>Diet and allergies</li>
          <li>Courses you cannot cook</li>
          <li>Free-text notes</li>
        </ul>
        <p className="mt-3">
          The organiser of the event (the holder of the admin link) and the operator of this website have access to all details.
          To run the evening, the organiser passes on addresses and doorbell names to the teams that eat there, and allergies
          to the teams that cook. The data is used solely to plan and run the Running Dinner.
        </p>
        <p className="mt-2">
          Supabase runs its database servers within the EU (Frankfurt, AWS eu-central-1).
          You can find more information in{' '}
          <Ext href="https://supabase.com/privacy">Supabase’s privacy policy</Ext>.
          The legal basis is your consent, which you give explicitly in the form
          (Art.&nbsp;6(1)(a) GDPR, and Art.&nbsp;9(2)(a) GDPR for information on allergies).
          The time of consent is stored. You can withdraw your consent at any time with effect for the future.
        </p>
        <p className="mt-2">
          <strong>Email addresses:</strong> The organiser can use the stored email addresses to contact participants with
          their personal dinner plan. Messages are sent through the organiser’s own email app (mailto link). No emails are sent
          through third-party servers.
        </p>
        <p className="mt-2">
          <strong>Deletion:</strong> The organiser can change or remove individual registrations and can delete the dinner with all its
          registrations on the admin page. Until then, the data remains stored. You can ask for your data to be deleted at any time
          by contacting the organiser or <Mail />.
        </p>
      </section>

      <section>
        <h2 className={h2}>6. External services for addresses, maps and routes</h2>
        <p>When you create or view a dinner plan, your browser sends data directly to these services. Your IP address is transferred as well:</p>
        <ul className="mt-3 list-disc pl-5 space-y-2 text-sm">
          <li><strong>Nominatim</strong> (nominatim.openstreetmap.org, OpenStreetMap Foundation): When the plan is created or updated, the addresses of all teams and of the dessert location are sent to find their coordinates.</li>
          <li><strong>OpenStreetMap maps</strong> (tile.openstreetmap.org): When a map is displayed, the visible section of the map is requested.</li>
          <li><strong>OSRM</strong> (router.project-osrm.org): When you open “Team routes”, the coordinates of each team’s stops are sent.</li>
          <li><strong>BVG timetable service</strong> (v6.bvg.transport.rest, an independently operated gateway to the timetable information): Only if you select “Public transport” there, the coordinates of the stops and the date and time are sent.</li>
        </ul>
        <p className="mt-3">
          Names, phone numbers and email addresses are not sent to these services. You can find information about
          OpenStreetMap in the{' '}
          <Ext href="https://osmfoundation.org/wiki/Privacy_Policy">privacy policy of the OpenStreetMap Foundation</Ext>.
        </p>
        <p className="mt-2">A shared map link contains the coordinates of the host locations, but no names or addresses.</p>
      </section>

      <section>
        <h2 className={h2}>7. Other functions in your browser</h2>
        <p>The following functions process data only locally, no data is transferred:</p>
        <ul className="mt-3 list-disc pl-5 space-y-1 text-sm">
          <li><strong>Calendar invitations (.ics):</strong> Created directly in the browser and saved locally. No data is transferred.</li>
          <li><strong>Language switch (German / English):</strong> On your first visit, the site follows the language of your browser. If you switch the language, the browser remembers your choice in local storage (localStorage). No data is transferred.</li>
          <li><strong>mailto links:</strong> When you click “Email”, your own email app opens. The message is sent directly from your device, not through our servers.</li>
          <li><strong>CSV import and CSV export:</strong> Processed entirely in the browser.</li>
        </ul>
      </section>

      <section>
        <h2 className={h2}>8. Your rights under the GDPR</h2>
        <p>You have the following rights in relation to the controller:</p>
        <ul className="mt-3 list-disc pl-5 space-y-1 text-sm">
          <li><strong>Right of access</strong> (Art.&nbsp;15 GDPR): You can request information about the data stored about you.</li>
          <li><strong>Right to rectification</strong> (Art.&nbsp;16 GDPR): You can request the correction of inaccurate data.</li>
          <li><strong>Right to erasure</strong> (Art.&nbsp;17 GDPR): You can request the deletion of your personal data.</li>
          <li><strong>Right to restriction of processing</strong> (Art.&nbsp;18 GDPR)</li>
          <li><strong>Right to data portability</strong> (Art.&nbsp;20 GDPR)</li>
          <li><strong>Right to object</strong> (Art.&nbsp;21 GDPR)</li>
          <li><strong>Right to lodge a complaint</strong> with a supervisory authority (Art.&nbsp;77 GDPR)</li>
        </ul>
        <p className="mt-3 text-sm">
          If you have questions about your stored data, please contact the organiser of your event or send an email to <Mail />.
        </p>
      </section>

      <section>
        <h2 className={h2}>9. Right to lodge a complaint with the supervisory authority</h2>
        <p>
          You have the right to complain to a data protection supervisory authority about the processing of your personal data.
          The responsible supervisory authority in Berlin is:
        </p>
        <div className="mt-3 p-4 bg-gray-50 rounded-xl text-sm">
          <p className="font-semibold text-gray-900">Berlin Commissioner for Data Protection and Freedom of Information</p>
          <p>Friedrichstr. 219, 10969 Berlin, Germany</p>
          <p>Website: <Ext href="https://www.datenschutz-berlin.de">www.datenschutz-berlin.de</Ext></p>
        </div>
      </section>

      <section>
        <h2 className={h2}>10. Validity and changes</h2>
        <p>
          This privacy policy is currently valid. It may need to be updated as the website develops or because of changes
          in legal or regulatory requirements. The current version is always available at{' '}
          <code className="bg-gray-100 px-1 rounded text-sm">/datenschutz</code>.
        </p>
      </section>
    </>
  )
}
