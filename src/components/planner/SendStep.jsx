import { Document, HeadingLevel, Packer, PageBreak, Paragraph, TextRun } from 'docx'
import { saveAs } from 'file-saver'
import JSZip from 'jszip'
import { mailLink, teamNumbers, whatsAppLink } from '../../lib/contact'
import { inputCls } from '../../lib/formStyles'
import { buildTeamCalendar } from '../../lib/ics'
import { ACCENT } from '../../lib/theme'
import { buildMessage } from '../../utils/algorithm'
import CopyButton from '../CopyButton'
import { ChoiceCards, Field, TextField } from '../form'
import PlanExport from './PlanExport'
import { I18N, useLang } from '../../lib/i18n'

const fileName = team => team.names.replace(/[^a-zA-Z0-9äöüÄÖÜß]+/g, '_').slice(0, 30)

async function saveWord(messages, { tr }) {
  const children = messages.flatMap(({ team, text }, i) => [
    new Paragraph({ text: team.names, heading: HeadingLevel.HEADING_1 }),
    ...text.split('\n').map(line => new Paragraph({ children: [new TextRun(line)] })),
    ...(i < messages.length - 1 ? [new Paragraph({ children: [new PageBreak()] })] : []),
  ])
  saveAs(await Packer.toBlob(new Document({ sections: [{ children }] })), tr('running-dinner-nachrichten.docx', 'running-dinner-messages.docx'))
}

async function saveCalendars(messages, config, messageI18n, { tr }) {
  const zip = new JSZip()
  for (const { team, text } of messages) zip.file(`${fileName(team)}_${team.id}.ics`, buildTeamCalendar(team, config, text, messageI18n))
  saveAs(await zip.generateAsync({ type: 'blob' }), tr('running-dinner-kalender.zip', 'running-dinner-calendar.zip'))
}

function MessageItem({ team, text, config, messageI18n, sentText, onSent }) {
  const { tr, courseInText } = useLang()
  const numbers = teamNumbers(team)
  const mail = mailLink(team, text, messageI18n)
  const changed = sentText !== undefined && sentText !== text
  const done = sentText === text
  return (
    <li className="py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 break-words">{team.names}</p>
          <p className="text-sm text-gray-500">{tr('kocht', 'cooks the')} {courseInText(team.hostCourse)}</p>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700 min-h-10 flex-shrink-0 cursor-pointer">
          <input type="checkbox" checked={done} onChange={e => onSent(e.target.checked ? text : undefined)} className="w-5 h-5" style={{ accentColor: ACCENT }}
            aria-label={tr(`Nachricht an ${team.names} verschickt`, `Message to ${team.names} sent`)} />
          {tr('verschickt', 'sent')}
        </label>
      </div>
      {changed && <p className="notice notice-warn mt-2">{tr('Der Plan oder die Nachricht hat sich seit dem Verschicken geändert. Schicke sie noch einmal.', 'The plan or the message has changed since you sent it. Please send it again.')}</p>}
      <div className="flex flex-wrap gap-2 mt-2">
        {numbers.map((number, i) => (
          <a key={number} href={whatsAppLink(number, text)} target="_blank" rel="noopener noreferrer" className={`btn btn-sm ${done ? 'btn-secondary' : 'btn-primary'}`}>
            {numbers.length === 1 ? 'WhatsApp' : `WhatsApp ${i + 1}`}
          </a>
        ))}
        {mail && <a href={mail} className="btn btn-sm btn-secondary">{tr('Mail', 'Email')}</a>}
        <CopyButton text={text} />
      </div>
      <details className="mt-1">
        <summary className="text-sm text-gray-500 underline py-2">{tr('Nachricht ansehen', 'View message')}</summary>
        <p className="notice whitespace-pre-wrap break-words">{text}</p>
        <button onClick={() => saveAs(new Blob([buildTeamCalendar(team, config, text, messageI18n)], { type: 'text/calendar;charset=utf-8' }), `running-dinner-${fileName(team)}.ics`)}
          className="text-sm font-semibold text-accent underline min-h-10">{tr('Kalenderdatei für dieses Team', 'Calendar file for this team')}</button>
      </details>
    </li>
  )
}

export default function SendStep({ plan, config, set, sent, setSent, onBack }) {
  const i18n = useLang()
  const { tr } = i18n
  // Die Nachrichten starten in der Sprache der Seite und lassen sich getrennt davon umstellen
  const messageLang = config.messageLang || i18n.lang
  const messageI18n = I18N[messageLang]
  const date = config.date && new Date(`${config.date}T12:00:00`).toLocaleDateString(messageI18n.locale, { day: 'numeric', month: 'long', year: 'numeric' })
  const messages = plan.teams.map(team => ({ team, text: buildMessage(team, plan, { ...config, date }, messageI18n) }))
  const sentCount = messages.filter(({ team, text }) => sent[team.id] === text).length
  const phones = [...new Set(messages.flatMap(({ team }) => teamNumbers(team)))].map(n => `+${n}`)

  return (
    <div>
      <h1 className="text-2xl font-display text-gray-900 mb-2">{tr('Pläne verschicken', 'Send the plans')}</h1>
      <p className="text-gray-600 mb-6">{tr('Jedes Team bekommt seine eigene Nachricht. Ein Klick öffnet WhatsApp oder dein Mailprogramm mit dem fertigen Text, abschicken musst du selbst.', 'Each team gets its own message. One click opens WhatsApp or your email app with the finished text, you just have to press send.')}</p>

      <div className="mb-6">
        <ChoiceCards legend={tr('Sprache der Nachrichten', 'Language of the messages')} name="messageLang" value={messageLang} onChange={v => set('messageLang', v)}
          options={[{ val: 'de', label: 'Deutsch' }, { val: 'en', label: 'English' }]} />
      </div>

      <details className="border border-gray-200 rounded-xl mb-6" open={Boolean(config.extraInfo || config.whatsappLink)}>
        <summary className="px-4 py-3 font-semibold text-gray-700">{tr('Nachricht ergänzen (optional)', 'Add to the message (optional)')}</summary>
        <div className="px-4 pb-4 space-y-4">
          <Field label={tr('Zusatz für alle Teams', 'Extra text for all teams')}>
            <textarea rows={2} value={config.extraInfo} onChange={e => set('extraInfo', e.target.value)}
              placeholder={tr('z.B. Bringt zur Nachspeise gerne euer Lieblingsgetränk mit!', 'e.g. Feel free to bring your favourite drink for dessert!')} className={inputCls} />
          </Field>
          <TextField label={tr('Einladungslink zu einer WhatsApp-Gruppe', 'Invite link to a WhatsApp group')} type="url" placeholder="https://chat.whatsapp.com/..."
            value={config.whatsappLink} onChange={v => set('whatsappLink', v)} />
        </div>
      </details>

      <p className="font-semibold text-gray-900" role="status">{tr(`${sentCount} von ${messages.length} verschickt`, `${sentCount} of ${messages.length} sent`)}</p>
      <ul className="divide-y divide-gray-100">
        {messages.map(({ team, text }) => (
          <MessageItem key={team.id} team={team} text={text} config={config} messageI18n={messageI18n} sentText={sent[team.id]}
            onSent={value => {
              // Ab jetzt ändert der Umschalter der Seite die Nachrichten nicht mehr
              if (!config.messageLang) set('messageLang', messageLang)
              setSent(s => ({ ...s, [team.id]: value }))
            }} />
        ))}
      </ul>

      <details className="border border-gray-200 rounded-xl mt-4">
        <summary className="px-4 py-3 font-semibold text-gray-700">{tr('Weitere Optionen', 'More options')}</summary>
        <div className="px-4 pb-4 space-y-5 text-sm text-gray-600">
          <div>
            <p className="mb-2">{tr('Alles auf einmal herunterladen. Die Kalenderdateien kannst du als Anhang mitschicken.', 'Download everything at once. You can attach the calendar files to your messages.')}</p>
            <div className="flex flex-wrap gap-2">
              <PlanExport plan={plan} config={config} />
              <button onClick={() => saveWord(messages, i18n)} className="btn btn-sm btn-secondary">{tr('Nachrichten als Word', 'Messages as Word')}</button>
              <button onClick={() => saveCalendars(messages, config, messageI18n, i18n)} className="btn btn-sm btn-secondary">{tr('Kalenderdateien (ZIP)', 'Calendar files (ZIP)')}</button>
            </div>
          </div>
          {phones.length > 0 && (
            <div>
              <p className="mb-2">{tr(`Alle ${phones.length} Handynummern, zum Beispiel für eine WhatsApp-Gruppe:`, `All ${phones.length} phone numbers, for example for a WhatsApp group:`)}</p>
              <CopyButton text={phones.join('\n')} label={tr('Nummern kopieren', 'Copy numbers')} />
            </div>
          )}
        </div>
      </details>

      <button onClick={onBack} className="btn btn-secondary mt-8 w-full">{tr('← Zurück zum Plan', '← Back to plan')}</button>
    </div>
  )
}
