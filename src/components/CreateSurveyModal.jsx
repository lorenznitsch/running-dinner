import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { nanoid } from 'nanoid'
import { supabase } from '../lib/supabase'
import { dinnerToRow, emptyDinner, isMissingInDb } from '../lib/survey'
import { adminPath, rememberDinner } from '../lib/myDinners'
import DinnerFields from './DinnerFields'
import Dialog from './Dialog'
import { useLang } from '../lib/i18n'

export default function CreateSurveyModal({ onClose }) {
  const { tr } = useLang()
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyDinner)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null) // [deutsch, englisch]
  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))
  const today = new Date().toLocaleDateString('sv-SE') // YYYY-MM-DD in Ortszeit

  const handleCreate = async (e) => {
    e.preventDefault()
    if (form.date < today) { setError(['Das Datum liegt in der Vergangenheit.', 'The date is in the past.']); return }
    setLoading(true)
    setError(null)
    try {
      const id = nanoid(8)
      const token = nanoid(32)
      const row = { id, admin_token: token, ...dinnerToRow(form) }
      let { error: dbError } = await supabase.from('surveys').insert(row)
      if (isMissingInDb(dbError)) {
        // Migration 006 fehlt noch: ohne die neuen Angaben anlegen
        const { event_name, event_date, time_starter } = row
        ;({ error: dbError } = await supabase.from('surveys').insert({ id, admin_token: token, event_name, event_date, time_starter }))
      }
      if (dbError) throw new Error(dbError.message)
      rememberDinner({ id, token, name: form.name.trim(), date: form.date })
      navigate(adminPath(id, token), { state: { created: true } })
    } catch (err) {
      console.error(err)
      setError(['Dein Dinner konnte nicht angelegt werden. Bitte versuche es in ein paar Minuten noch einmal.', 'Your dinner could not be created. Please try again in a few minutes.'])
      setLoading(false)
    }
  }

  return (
    <Dialog title={tr('Dinner anlegen', 'Create dinner')} onClose={onClose} closeOnBackdrop={false}>
      <form onSubmit={handleCreate}>
        <p className="text-gray-500 mb-5">{tr('Danach bekommst du einen Link, über den sich deine Gäste anmelden. Alles lässt sich später ändern.', 'You will then get a link your guests can use to register. You can change everything later.')}</p>
        <DinnerFields form={form} set={set} minDate={today} />
        {error && <div role="alert" className="notice notice-error mt-5">{tr(...error)}</div>}
        <button type="submit" disabled={loading} className="btn btn-primary w-full mt-6">
          {loading ? tr('Wird angelegt…', 'Creating…') : tr('Dinner anlegen', 'Create dinner')}
        </button>
      </form>
    </Dialog>
  )
}
