import { Document, HeadingLevel, Packer, PageBreak, Paragraph, TextRun } from 'docx'
import { saveAs } from 'file-saver'
import JSZip from 'jszip'
import { mailLink, teamNumbers, whatsAppLink } from '../../lib/contact'
import { inputCls } from '../../lib/formStyles'
import { buildTeamCalendar } from '../../lib/ics'
import { ACCENT, COURSE } from '../../lib/theme'
import { buildMessage } from '../../utils/algorithm'
import CopyButton from '../CopyButton'
import { Field, TextField } from '../form'
import PlanExport from './PlanExport'

const fileName = team => team.names.replace(/[^a-zA-Z0-9äöüÄÖÜß]+/g, '_').slice(0, 30)

async function saveWord(messages) {
  const children = messages.flatMap(({ team, text }, i) => [
    new Paragraph({ text: team.names, heading: HeadingLevel.HEADING_1 }),
    ...text.split('\n').map(line => new Paragraph({ children: [new TextRun(line)] })),
    ...(i < messages.length - 1 ? [new Paragraph({ children: [new PageBreak()] })] : []),
  ])
  saveAs(await Packer.toBlob(new Document({ sections: [{ children }] })), 'running-dinner-nachrichten.docx')
}

async function saveCalendars(messages, config) {
  const zip = new JSZip()
  for (const { team, text } of messages) zip.file(`${fileName(team)}_${team.id}.ics`, buildTeamCalendar(team, config, text))
  saveAs(await zip.generateAsync({ type: 'blob' }), 'running-dinner-kalender.zip')
}

function MessageItem({ team, text, config, sentText, onSent }) {
  const numbers = teamNumbers(team)
  const mail = mailLink(team, text)
  const changed = sentText !== undefined && sentText !== text
  const done = sentText === text
  return (
    <li className="py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 break-words">{team.names}</p>
          <p className="text-sm text-gray-500">kocht {COURSE[team.hostCourse].name}</p>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700 min-h-10 flex-shrink-0 cursor-pointer">
          <input type="checkbox" checked={done} onChange={e => onSent(e.target.checked ? text : undefined)} className="w-5 h-5" style={{ accentColor: ACCENT }}
            aria-label={`Nachricht an ${team.names} verschickt`} />
          verschickt
        </label>
      </div>
      {changed && <p className="notice notice-warn mt-2">Der Plan oder die Nachricht hat sich seit dem Verschicken geändert. Schicke sie noch einmal.</p>}
      <div className="flex flex-wrap gap-2 mt-2">
        {numbers.map((number, i) => (
          <a key={number} href={whatsAppLink(number, text)} target="_blank" rel="noopener noreferrer" className={`btn btn-sm ${done ? 'btn-secondary' : 'btn-primary'}`}>
            {numbers.length === 1 ? 'WhatsApp' : `WhatsApp ${i + 1}`}
          </a>
        ))}
        {mail && <a href={mail} className="btn btn-sm btn-secondary">Mail</a>}
        <CopyButton text={text} />
      </div>
      <details className="mt-1">
        <summary className="text-sm text-gray-500 underline py-2">Nachricht ansehen</summary>
        <p className="notice whitespace-pre-wrap break-words">{text}</p>
        <button onClick={() => saveAs(new Blob([buildTeamCalendar(team, config, text)], { type: 'text/calendar;charset=utf-8' }), `running-dinner-${fileName(team)}.ics`)}
          className="text-sm font-semibold text-accent underline min-h-10">Kalenderdatei für dieses Team</button>
      </details>
    </li>
  )
}

export default function SendStep({ plan, config, set, sent, setSent, onBack }) {
  const date = config.date && new Date(`${config.date}T12:00:00`).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })
  const messages = plan.teams.map(team => ({ team, text: buildMessage(team, plan, { ...config, date }) }))
  const sentCount = messages.filter(({ team, text }) => sent[team.id] === text).length
  const phones = [...new Set(messages.flatMap(({ team }) => teamNumbers(team)))].map(n => `+${n}`)

  return (
    <div>
      <h1 className="text-2xl font-display text-gray-900 mb-2">Pläne verschicken</h1>
      <p className="text-gray-600 mb-6">Jedes Team bekommt seine eigene Nachricht. Ein Klick öffnet WhatsApp oder dein Mailprogramm mit dem fertigen Text, abschicken musst du selbst.</p>

      <details className="border border-gray-200 rounded-xl mb-6" open={Boolean(config.extraInfo || config.whatsappLink)}>
        <summary className="px-4 py-3 font-semibold text-gray-700">Nachricht ergänzen (optional)</summary>
        <div className="px-4 pb-4 space-y-4">
          <Field label="Zusatz für alle Teams">
            <textarea rows={2} value={config.extraInfo} onChange={e => set('extraInfo', e.target.value)}
              placeholder="z.B. Bringt zur Nachspeise gerne euer Lieblingsgetränk mit!" className={inputCls} />
          </Field>
          <TextField label="Einladungslink zu einer WhatsApp-Gruppe" type="url" placeholder="https://chat.whatsapp.com/..."
            value={config.whatsappLink} onChange={v => set('whatsappLink', v)} />
        </div>
      </details>

      <p className="font-semibold text-gray-900" role="status">{sentCount} von {messages.length} verschickt</p>
      <ul className="divide-y divide-gray-100">
        {messages.map(({ team, text }) => (
          <MessageItem key={team.id} team={team} text={text} config={config} sentText={sent[team.id]}
            onSent={value => setSent(s => ({ ...s, [team.id]: value }))} />
        ))}
      </ul>

      <details className="border border-gray-200 rounded-xl mt-4">
        <summary className="px-4 py-3 font-semibold text-gray-700">Weitere Optionen</summary>
        <div className="px-4 pb-4 space-y-5 text-sm text-gray-600">
          <div>
            <p className="mb-2">Alles auf einmal herunterladen. Die Kalenderdateien kannst du als Anhang mitschicken.</p>
            <div className="flex flex-wrap gap-2">
              <PlanExport plan={plan} config={config} />
              <button onClick={() => saveWord(messages)} className="btn btn-sm btn-secondary">Nachrichten als Word</button>
              <button onClick={() => saveCalendars(messages, config)} className="btn btn-sm btn-secondary">Kalenderdateien (ZIP)</button>
            </div>
          </div>
          {phones.length > 0 && (
            <div>
              <p className="mb-2">Alle {phones.length} Handynummern, zum Beispiel für eine WhatsApp-Gruppe:</p>
              <CopyButton text={phones.join('\n')} label="Nummern kopieren" />
            </div>
          )}
        </div>
      </details>

      <button onClick={onBack} className="btn btn-secondary mt-8 w-full">← Zurück zum Plan</button>
    </div>
  )
}
