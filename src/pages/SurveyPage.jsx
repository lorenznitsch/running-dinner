import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { saveAs } from 'file-saver'
import { supabase } from '../lib/supabase'
import LegalLinks from '../components/LegalLinks'
import { ChoiceCards, Field, TextField } from '../components/form'
import { inputCls } from '../lib/formStyles'
import { fetchSurvey, toTime } from '../lib/survey'
import { buildCalendar } from '../lib/ics'
import { joinNames } from '../utils/algorithm'
import { ACCENT } from '../lib/theme'

// ── Translations ──────────────────────────────────────────────────────────────
const T = {
  de: {
    loading: 'Lade Anmeldung…',
    notFound: 'Anmeldung nicht gefunden',
    notFoundSub: 'Dieses Dinner gibt es nicht oder es wurde gelöscht. Prüfe, ob der Link vollständig ist.',
    loadError: 'Die Anmeldung konnte nicht geladen werden',
    loadErrorSub: 'Bitte versuche es in ein paar Minuten noch einmal.',
    closed: 'Die Anmeldung ist geschlossen',
    closedSub: 'Für diesen Abend kann man sich nicht mehr anmelden.',
    closedContact: 'Fragen? Melde dich bei:',
    backHome: '← Zur Startseite',
    thankYou: 'Ihr seid dabei!',
    submitted: 'Eure Anmeldung ist angekommen.',
    planNote: 'Vor dem Abend bekommt ihr euren persönlichen Plan: wohin ihr wann geht und was ihr kocht.',
    summary: 'Eure Angaben',
    calendar: 'Termin in den Kalender',
    howLink: 'So läuft der Abend ab',
    changes: 'Etwas ändern oder absagen?',
    changesContact: c => `Melde dich bei: ${c}`,
    changesNoContact: 'Melde dich bei der Person, die euch eingeladen hat.',
    invite: 'Ihr seid eingeladen',
    fallbackTitle: 'Running Dinner',
    from: time => `ab ${time} Uhr`,
    times: 'Vorspeise, Hauptspeise, Nachspeise',
    timesAt: list => `um ${list.join(', ')} Uhr`,
    introText: 'Ihr kocht einen Gang für etwa 6 Personen und seid für die anderen Gänge zu Gast. Eure Anmeldung ist verbindlich.',
    howTitle: 'So läuft der Abend ab',
    requiredNote: 'Felder mit * sind Pflichtfelder.',
    howItems: [
      'Ihr seid zu zweit oder zu dritt ein Team und kocht eine Vorspeise, Hauptspeise oder Nachspeise. Welchen Gang und für wie viele, steht später in eurem Plan.',
      'Pro Gang essen meist 3 Teams gemeinsam.',
      'Nach jedem Gang mischen sich die Teams neu, und ihr zieht an einen anderen Ort weiter.',
    ],
    dessert: {
      shared: 'Zur Nachspeise treffen sich alle an einem Ort.',
      distributed: 'Auch die Nachspeise gibt es in kleinen Runden bei einem der Teams.',
      open: 'Die Nachspeise gibt es an einem gemeinsamen Ort für alle oder wieder in kleinen Runden. Auch das steht in eurem Plan.',
    },
    names: 'Eure Namen',
    namesPlaceholder: 'z.B. Tim & Anna',
    groupSizeLabel: 'Wie viele seid ihr?',
    groupSize2: 'Zu zweit',
    groupSize3: 'Zu dritt',
    name3: 'Name der 3. Person',
    email: 'E-Mail-Adresse',
    phone: 'Handynummer',
    contactHint: 'Hierhin kommt euer Plan.',
    addContacts: '+ Kontakt für weitere Person hinzufügen',
    person: n => `${n}. Person`,
    diet: 'Was esst ihr?',
    dietHint: 'Esst ihr unterschiedlich? Wählt die strengste Variante. Isst eine Person vegan und die andere Fleisch, passt „Vegan“.',
    dietOptions: [
      { val: 'omnivor', label: 'Alles' },
      { val: 'vegetarisch', label: 'Vegetarisch' },
      { val: 'vegan', label: 'Vegan' },
    ],
    allergies: 'Allergien oder Unverträglichkeiten',
    allergiesPlaceholder: 'z.B. Laktose, Nüsse, Gluten',
    cannotCook: 'Gibt es einen Gang, den ihr nicht kochen könnt?',
    cannotCookHint: 'Zum Beispiel, weil ihr keinen Backofen habt. Wir versuchen, das zu berücksichtigen.',
    courses: [
      { val: 'starter', label: 'Vorspeise' },
      { val: 'main', label: 'Hauptspeise' },
      { val: 'dessert', label: 'Nachspeise' },
    ],
    addr1Title: 'Wo kocht ihr?',
    addr1Sub: 'An dieser Adresse empfangt ihr eure Gäste.',
    addr2Title: 'Zweite mögliche Adresse',
    addAddress: '+ Zweite mögliche Adresse hinzufügen',
    remove: 'Entfernen',
    street: 'Straße', streetPlaceholder: 'Musterstraße',
    nr: 'Nr.', plz: 'PLZ', city: 'Ort',
    doorbell: 'Klingelschild', doorbellPlaceholder: 'z.B. Müller / Schmidt',
    notes: 'Noch etwas mitteilen?',
    optional: '(optional)',
    errorRequired: 'Bitte fülle alle Pflichtfelder aus.',
    errorPhone: 'Bitte gib eine gültige Handynummer ein.',
    errorZip: 'Bitte gib eine gültige Postleitzahl ein.',
    errorCourses: 'Mindestens einen Gang müsst ihr kochen können.',
    errorSave: 'Eure Anmeldung konnte nicht gespeichert werden. Eure Eingaben sind noch da. Bitte versucht es gleich noch einmal.',
    consentTitle: 'Einwilligung',
    consent: 'Ich willige ein, dass unsere Angaben, auch zu Ernährung und Allergien, zur Planung dieses Running Dinners gespeichert und genutzt werden. Die anderen Personen in meinem Team sind damit einverstanden.',
    consentDetails: 'Alle Angaben sehen die Organisierenden und der Betreiber dieser Website. Teams, die ihr besucht oder die euch besuchen, können eure Adresse und euer Klingelschild erfahren. Wer für euch kocht, erfährt eure Allergien. Ihr könnt die Einwilligung jederzeit bei den Organisierenden widerrufen.',
    errorConsent: 'Bitte stimme der Nutzung eurer Angaben zu. Ohne Einwilligung ist keine Anmeldung möglich.',
    submitBtn: 'Verbindlich anmelden',
    submitting: 'Wird gespeichert…',
    privacy: 'Datenschutz',
  },
  en: {
    loading: 'Loading registration…',
    notFound: 'Registration not found',
    notFoundSub: 'This dinner does not exist or has been deleted. Please check that the link is complete.',
    loadError: 'The registration could not be loaded',
    loadErrorSub: 'Please try again in a few minutes.',
    closed: 'Registration is closed',
    closedSub: 'You can no longer register for this evening.',
    closedContact: 'Questions? Contact:',
    backHome: '← Back to home',
    thankYou: 'You’re in!',
    submitted: 'We have received your registration.',
    planNote: 'Before the evening you will get your personal plan: where to go, when, and what to cook.',
    summary: 'Your details',
    calendar: 'Add to calendar',
    howLink: 'How the evening works (German)',
    changes: 'Need to change something or cancel?',
    changesContact: c => `Contact: ${c}`,
    changesNoContact: 'Contact the person who invited you.',
    invite: 'You are invited',
    fallbackTitle: 'Running Dinner',
    from: time => `from ${time}`,
    times: 'Starter, main course, dessert',
    timesAt: list => `at ${list.join(', ')}`,
    introText: 'You cook one course for about 6 people and are a guest for the other courses. Your registration is binding.',
    howTitle: 'How the evening works',
    requiredNote: 'Fields marked with * are required.',
    howItems: [
      'You form a team of two or three and cook a starter, main course or dessert. Your plan will tell you which course and for how many.',
      'Usually 3 teams eat together per course.',
      'After each course the teams are reshuffled and you move on to another place.',
    ],
    dessert: {
      shared: 'Everyone meets at one place for dessert.',
      distributed: 'Dessert is also served in small groups at one of the teams’ homes.',
      open: 'Dessert is either at one shared place for everyone or in small groups again. Your plan will tell you.',
    },
    names: 'Your names',
    namesPlaceholder: 'e.g. Tim & Anna',
    groupSizeLabel: 'How many are you?',
    groupSize2: 'Two',
    groupSize3: 'Three',
    name3: 'Name of 3rd person',
    email: 'Email address',
    phone: 'Mobile number',
    contactHint: 'This is where your plan will be sent.',
    addContacts: '+ Add contact for another person',
    person: n => (n === 2 ? '2nd person' : '3rd person'),
    diet: 'What do you eat?',
    dietHint: 'Different diets? Choose the strictest one. If one of you is vegan and the other eats meat, choose “Vegan”.',
    dietOptions: [
      { val: 'omnivor', label: 'Everything' },
      { val: 'vegetarisch', label: 'Vegetarian' },
      { val: 'vegan', label: 'Vegan' },
    ],
    allergies: 'Allergies or intolerances',
    allergiesPlaceholder: 'e.g. lactose, nuts, gluten',
    cannotCook: 'Is there a course you cannot cook?',
    cannotCookHint: 'For example because you have no oven. We will try to take this into account.',
    courses: [
      { val: 'starter', label: 'Starter' },
      { val: 'main', label: 'Main' },
      { val: 'dessert', label: 'Dessert' },
    ],
    addr1Title: 'Where will you cook?',
    addr1Sub: 'You will welcome your guests at this address.',
    addr2Title: 'Second possible address',
    addAddress: '+ Add a second possible address',
    remove: 'Remove',
    street: 'Street', streetPlaceholder: 'Example Street',
    nr: 'No.', plz: 'Postcode', city: 'City',
    doorbell: 'Doorbell name', doorbellPlaceholder: 'e.g. Smith / Jones',
    notes: 'Anything else to add?',
    optional: '(optional)',
    errorRequired: 'Please fill in all required fields.',
    errorPhone: 'Please enter a valid mobile number.',
    errorZip: 'Please enter a valid postcode.',
    errorCourses: 'You need to be able to cook at least one course.',
    errorSave: 'Your registration could not be saved. Your entries are still here. Please try again in a moment.',
    consentTitle: 'Consent',
    consent: 'I consent to our details, including diet and allergies, being stored and used to plan this Running Dinner. The other people in my team agree to this.',
    consentDetails: 'The organisers and the operator of this website can see all details. Teams you visit, or who visit you, may learn your address and doorbell name. Whoever cooks for you will learn about your allergies. You can withdraw your consent at any time by contacting the organisers.',
    errorConsent: 'Please agree to the use of your details. You cannot register without consent.',
    submitBtn: 'Register (binding)',
    submitting: 'Saving…',
    privacy: 'Privacy policy',
  },
}

const EMPTY = {
  names: '', groupSize: 2, name3: '',
  email1: '', phone1: '', email2: '', phone2: '', email3: '', phone3: '',
  diet: '', allergies: '', cannotCook: [],
  a1street: '', a1housenumber: '', a1zip: '', a1city: '', a1doorbell: '',
  a2street: '', a2housenumber: '', a2zip: '', a2city: '', a2doorbell: '',
  notes: '', consent: false, moreContacts: false, moreAddress: false,
}

// ── Eingaben merken: nur in diesem Tab und nur bis zum Absenden ───────────────
const draftKey = surveyId => `running-dinner-form-${surveyId}`
function loadForm(surveyId) {
  try { return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(draftKey(surveyId))), consent: false } } catch { return EMPTY }
}

function AddressBlock({ prefix, form, set, required, t }) {
  const field = (key) => ({ small: true, required, value: form[prefix + key], onChange: v => set(prefix + key, v) })
  return (
    <div className="space-y-3 bg-gray-50 rounded-xl p-4 border border-gray-100">
      <div className="grid grid-cols-[2fr_1fr] gap-3">
        <TextField label={t.street} placeholder={t.streetPlaceholder} {...field('street')} />
        <TextField label={t.nr} placeholder="12" {...field('housenumber')} />
      </div>
      <div className="grid grid-cols-[1fr_2fr] gap-3">
        <TextField label={t.plz} placeholder="10115" inputMode="numeric" autoComplete={required ? 'postal-code' : 'off'} {...field('zip')} />
        <TextField label={t.city} placeholder="Berlin" {...field('city')} />
      </div>
      <TextField label={t.doorbell} placeholder={t.doorbellPlaceholder} {...field('doorbell')} />
    </div>
  )
}

function Message({ title, text, children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <h1 className="text-2xl font-display text-gray-900 mb-3">{title}</h1>
        <p className="text-gray-500 mb-6">{text}</p>
        {children}
      </div>
    </div>
  )
}

const linkBtn = 'text-sm font-semibold text-accent underline min-h-10'

// ── Main component ────────────────────────────────────────────────────────────
export default function SurveyPage() {
  const { surveyId } = useParams()
  const [survey, setSurvey] = useState(null)
  const [status, setStatus] = useState('loading') // loading | missing | error | closed | open | submitted
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lang, setLang] = useState('de')
  const t = T[lang]

  const [form, setForm] = useState(() => loadForm(surveyId))
  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  useEffect(() => {
    fetchSurvey(surveyId)
      .then(data => { setSurvey(data); setStatus(!data ? 'missing' : data.is_open ? 'open' : 'closed') })
      .catch(err => { console.error(err); setStatus('error') })
  }, [surveyId])

  useEffect(() => {
    try {
      if (status === 'submitted') sessionStorage.removeItem(draftKey(surveyId))
      else if (status === 'open') sessionStorage.setItem(draftKey(surveyId), JSON.stringify(form))
    } catch { /* Speicher gesperrt: dann eben ohne */ }
  }, [form, status, surveyId])

  const trio = form.groupSize === 3
  const address = prefix => {
    const [street, nr, zip, city] = ['street', 'housenumber', 'zip', 'city'].map(k => form[prefix + k].trim())
    return street && nr ? `${street} ${nr}, ${zip} ${city}`.trim() : ''
  }

  const findError = () => {
    const required = ['names', 'email1', 'phone1', 'diet', 'a1street', 'a1housenumber', 'a1zip', 'a1city', 'a1doorbell', ...(trio ? ['name3'] : [])]
    if (required.some(key => !form[key].trim())) return t.errorRequired
    const isPhone = v => /^[+\d\s()/.-]+$/.test(v) && v.replace(/\D/g, '').length >= 7
    const phones = [form.phone1, form.moreContacts && form.phone2, form.moreContacts && trio && form.phone3]
    if (phones.some(v => v && v.trim() && !isPhone(v.trim()))) return t.errorPhone
    const zips = [form.a1zip, form.moreAddress && form.a2zip]
    if (zips.some(v => v && v.trim() && !/^\d{4,5}$/.test(v.trim()))) return t.errorZip
    if (form.cannotCook.length === 3) return t.errorCourses
    if (!form.consent) return t.errorConsent
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const problem = findError()
    setError(problem)
    if (problem) return
    setLoading(true)

    const val = (key, when = true) => (when && form[key].trim()) || null
    const second = form.moreAddress
    const more = form.moreContacts
    const response = {
      survey_id: surveyId,
      names: val('names'), group_size: form.groupSize,
      name3: val('name3', trio), phone3: val('phone3', trio && more), email3: val('email3', trio && more),
      email: val('email1'), email2: val('email2', more),
      phone: val('phone1'), phone1: val('phone1'), phone2: val('phone2', more),
      diet: form.diet, allergies: val('allergies'),
      address: address('a1'), doorbell: val('a1doorbell'),
      street1: val('a1street'), housenumber1: val('a1housenumber'), zip1: val('a1zip'), city1: val('a1city'), doorbell1: val('a1doorbell'),
      address2: (second && address('a2')) || null,
      street2: val('a2street', second), housenumber2: val('a2housenumber', second), zip2: val('a2zip', second), city2: val('a2city', second), doorbell2: val('a2doorbell', second),
      notes: val('notes'),
      consent_at: new Date().toISOString(),
      ...(form.cannotCook.length > 0 && { cannot_cook: form.cannotCook.join(',') }),
    }
    try {
      let { error: dbError } = await supabase.from('responses').insert(response)
      if (dbError?.code === 'PGRST204' && response.cannot_cook) {
        // Migration 006 fehlt noch: Angabe als Hinweis mitschicken, damit sie nicht verloren geht
        const { cannot_cook, ...rest } = response
        const names = T.de.courses.filter(c => cannot_cook.includes(c.val)).map(c => c.label).join(', ')
        rest.notes = [rest.notes, `Kann nicht kochen: ${names}`].filter(Boolean).join(' · ')
        ;({ error: dbError } = await supabase.from('responses').insert(rest))
      }
      if (dbError) {
        // Inzwischen geschlossen? Dann das sagen statt „noch einmal versuchen“.
        const now = await fetchSurvey(surveyId).catch(() => survey)
        if (!now?.is_open) { setSurvey(now); setStatus(now ? 'closed' : 'missing'); return }
        throw new Error(dbError.message)
      }
      setStatus('submitted')
      window.scrollTo(0, 0)
    } catch (err) {
      console.error(err)
      setError(t.errorSave)
    } finally {
      setLoading(false)
    }
  }

  // ── Termin ────────────────────────────────────────────────────────────────
  const title = survey?.event_name || t.fallbackTitle
  const date = survey?.event_date && new Date(`${survey.event_date}T12:00:00`)
    .toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const times = [survey?.time_starter, survey?.time_main, survey?.time_dessert].map(toTime)
  const when = (
    <>
      <p className="text-lg text-gray-700">{[date, times[0] && !times[1] && t.from(times[0])].filter(Boolean).join(', ')}</p>
      {times.every(Boolean) && <p className="text-gray-500">{t.times} {t.timesAt(times)}</p>}
    </>
  )

  const downloadCalendar = () => {
    const [start, , dessert] = times
    const minutes = time => { const [h, m] = time.split(':').map(Number); return h * 60 + m }
    const length = dessert && minutes(dessert) > minutes(start) ? minutes(dessert) - minutes(start) + 120 : 300
    saveAs(new Blob([buildCalendar([{ summary: title, date: survey.event_date, time: start, minutes: length, description: t.planNote }])],
      { type: 'text/calendar;charset=utf-8' }), 'running-dinner.ics')
  }

  // ── States ────────────────────────────────────────────────────────────────
  const home = <Link to="/" className="text-sm font-semibold text-accent">{t.backHome}</Link>
  if (status === 'loading') return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400">{t.loading}</div>
  if (status === 'missing') return <Message title={t.notFound} text={t.notFoundSub}>{home}</Message>
  if (status === 'error') return <Message title={t.loadError} text={t.loadErrorSub}>{home}</Message>
  if (status === 'closed') {
    return (
      <Message title={t.closed} text={`${title}${date ? `, ${date}` : ''}. ${t.closedSub}`}>
        {survey.contact && <p className="notice">{t.closedContact} {survey.contact}</p>}
      </Message>
    )
  }

  if (status === 'submitted') {
    const dietLabel = t.dietOptions.find(o => o.val === form.diet)?.label
    const rows = [
      [t.names, joinNames(form.names, trio ? form.name3 : '')],
      [t.addr1Title, `${address('a1')}, ${t.doorbell}: ${form.a1doorbell}`],
      form.moreAddress && address('a2') && [t.addr2Title, address('a2')],
      [t.diet, dietLabel],
      form.allergies.trim() && [t.allergies, form.allergies],
      form.cannotCook.length > 0 && [t.cannotCook, t.courses.filter(c => form.cannotCook.includes(c.val)).map(c => c.label).join(', ')],
      [t.phone, form.phone1],
      [t.email, form.email1],
      form.notes.trim() && [t.notes, form.notes],
    ].filter(Boolean)
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-10">
        <main className="max-w-lg mx-auto">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-display text-gray-900 mb-3">{t.thankYou}</h1>
            <p className="text-gray-600">{t.submitted}</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-display text-gray-900 mb-1 break-words">{title}</h2>
              {when}
              <p className="text-gray-700 mt-3">{t.planNote}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                {survey.event_date && times[0] && <button onClick={downloadCalendar} className="btn btn-sm btn-primary">{t.calendar}</button>}
                <Link to="/fuer-gaeste" className="btn btn-sm btn-secondary">{t.howLink}</Link>
              </div>
            </div>
            <div className="notice">
              <p className="font-semibold">{t.changes}</p>
              <p className="break-words">{survey.contact ? t.changesContact(survey.contact) : t.changesNoContact}</p>
            </div>
            <div>
              <h2 className="text-lg font-display text-gray-900 mb-3">{t.summary}</h2>
              <dl className="space-y-3 text-sm">
                {rows.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-gray-500">{label}</dt>
                    <dd className="text-gray-900 break-words">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </main>
        <LegalLinks lang={lang} className="pt-8" />
      </div>
    )
  }

  // ── Form ──────────────────────────────────────────────────────────────────
  const field = key => ({ value: form[key], onChange: v => set(key, v) })

  return (
    <div className="min-h-screen bg-gray-50" lang={lang}>
      {/* Header: der Abend selbst steht im Mittelpunkt */}
      <div className="pt-10 px-4 text-center">
        <p className="text-gray-500 mb-2">{t.invite}</p>
        <h1 className="font-display text-3xl sm:text-4xl text-gray-900 max-w-lg mx-auto break-words mb-3">{title}</h1>
        {when}
      </div>

      {/* Language toggle */}
      <div className="max-w-lg mx-auto px-4 pt-5 flex justify-center gap-2">
        {['de', 'en'].map(l => (
          <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={`btn btn-sm ${lang === l ? 'btn-primary' : 'btn-secondary'}`}>
            {l === 'de' ? 'Deutsch' : 'English'}
          </button>
        ))}
      </div>

      <div className="max-w-lg mx-auto px-4 py-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-8">
          <div className="mb-8">
            <p className="text-gray-700 leading-relaxed">{t.introText}</p>
            <details className="mt-3">
              <summary className="text-sm font-semibold text-accent underline">{t.howTitle}</summary>
              <ul className="mt-3 space-y-2 text-sm text-gray-700 leading-relaxed list-disc pl-5">
                {[...t.howItems, t.dessert[survey.dessert_mode] || t.dessert.open].map(item => <li key={item}>{item}</li>)}
              </ul>
            </details>
            <p className="text-sm text-gray-500 mt-3">{t.requiredNote}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <TextField label={t.names} required placeholder={t.namesPlaceholder} {...field('names')} />

            <ChoiceCards legend={t.groupSizeLabel} required name="groupSize" {...field('groupSize')}
              options={[{ val: 2, label: t.groupSize2 }, { val: 3, label: t.groupSize3 }]} />
            {trio && <TextField label={t.name3} required {...field('name3')} />}

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField label={t.phone} required type="tel" autoComplete="tel" placeholder="0151 12345678" {...field('phone1')} />
                <TextField label={t.email} required type="email" autoComplete="email" {...field('email1')} />
              </div>
              <p className="text-sm text-gray-500 !mt-2">{t.contactHint}</p>
              {form.moreContacts
                ? (trio ? [2, 3] : [2]).map(n => (
                  <div key={n} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextField label={`${t.phone} ${t.person(n)}`} hint={t.optional} type="tel" autoComplete="off" {...field(`phone${n}`)} />
                    <TextField label={`${t.email} ${t.person(n)}`} hint={t.optional} type="email" autoComplete="off" {...field(`email${n}`)} />
                  </div>
                ))
                : <button type="button" onClick={() => set('moreContacts', true)} className={`${linkBtn} !mt-0`}>{t.addContacts}</button>}
            </div>

            <div>
              <h2 className="text-sm font-semibold text-gray-700">{t.addr1Title}</h2>
              <p className="text-sm text-gray-500 mb-3">{t.addr1Sub}</p>
              <AddressBlock prefix="a1" form={form} set={set} required t={t} />
              {form.moreAddress ? (
                <div className="mt-5">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-sm font-semibold text-gray-700">{t.addr2Title} <span className="text-gray-400 font-normal">{t.optional}</span></h2>
                    <button type="button" onClick={() => set('moreAddress', false)} className={linkBtn}>{t.remove}</button>
                  </div>
                  <AddressBlock prefix="a2" form={form} set={set} required={false} t={t} />
                </div>
              ) : <button type="button" onClick={() => set('moreAddress', true)} className={`${linkBtn} mt-2`}>{t.addAddress}</button>}
            </div>

            <ChoiceCards legend={t.diet} required name="diet" options={t.dietOptions} {...field('diet')}>
              <p className="text-sm text-gray-500 mb-3">{t.dietHint}</p>
            </ChoiceCards>

            <TextField label={t.allergies} hint={t.optional} placeholder={t.allergiesPlaceholder} {...field('allergies')} />

            <ChoiceCards legend={t.cannotCook} hint={t.optional} name="cannotCook" multiple options={t.courses} {...field('cannotCook')}>
              <p className="text-sm text-gray-500 mb-3">{t.cannotCookHint}</p>
            </ChoiceCards>

            <Field label={t.notes} hint={t.optional}>
              <textarea rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} className={inputCls} />
            </Field>

            {/* Einwilligung */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">{t.consentTitle} <span className="text-red-700">*</span></p>
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={form.consent} onChange={e => set('consent', e.target.checked)}
                  className="mt-0.5 w-5 h-5 flex-shrink-0" style={{ accentColor: ACCENT }} />
                <span className="text-sm text-gray-700 leading-relaxed">{t.consent}</span>
              </label>
              <p className="text-xs text-gray-500 leading-relaxed mt-3">
                {t.consentDetails}{' '}
                <Link to="/datenschutz" target="_blank" className="underline">{t.privacy}</Link>
              </p>
            </div>

            {error && <div role="alert" className="notice notice-error">{error}</div>}
            <button type="submit" disabled={loading} className="btn btn-primary w-full">{loading ? t.submitting : t.submitBtn}</button>
          </form>
        </div>
      </div>
      <LegalLinks lang={lang} className="pb-8 px-4" />
    </div>
  )
}
