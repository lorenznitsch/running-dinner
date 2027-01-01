import { useState } from 'react'
import Dialog from './Dialog'
import { ChoiceCards, TextField } from './form'
import { deleteResponse, formatAddress, updateResponse } from '../lib/survey'
import { COURSE_NAMES, joinNames, parseCourses } from '../utils/algorithm'

const toForm = r => ({
  names: r.names || '', group_size: r.group_size || 2, name3: r.name3 || '',
  address: formatAddress(r, 1) || r.address || '', doorbell: r.doorbell1 || r.doorbell || '',
  address2: formatAddress(r, 2) || r.address2 || '', doorbell2: r.doorbell2 || '',
  email: r.email || '', email2: r.email2 || '', email3: r.email3 || '',
  phone: r.phone1 || r.phone || '', phone2: r.phone2 || '', phone3: r.phone3 || '',
  diet: r.diet || 'omnivor', allergies: r.allergies || '', notes: r.notes || '',
  cannotCook: parseCourses(r.cannot_cook),
})

/** Nur geänderte Felder speichern. Die Adresse steht danach als ein Text, ohne einzelne Straßenfelder. */
function toRow(form, before) {
  const row = {}
  const changed = key => form[key] !== before[key]
  for (const key of ['names', 'email', 'email2', 'diet', 'allergies', 'notes', 'phone2', 'doorbell2']) {
    if (changed(key)) row[key] = form[key].trim() || null
  }
  if (changed('group_size')) row.group_size = form.group_size
  for (const key of ['name3', 'email3', 'phone3']) {
    const value = form.group_size === 3 ? form[key].trim() : ''
    if (value !== before[key]) row[key] = value || null
  }
  if (changed('phone')) row.phone = row.phone1 = form.phone.trim() || null
  if (changed('doorbell')) row.doorbell = row.doorbell1 = form.doorbell.trim() || null
  if (changed('address')) Object.assign(row, { address: form.address.trim(), street1: null, housenumber1: null, zip1: null, city1: null })
  if (changed('address2')) Object.assign(row, { address2: form.address2.trim() || null, street2: null, housenumber2: null, zip2: null, city2: null })
  if (form.cannotCook.join() !== before.cannotCook.join()) row.cannot_cook = form.cannotCook.join(',') || null
  return row
}

export default function ResponseEditor({ response, adminToken, onClose, onSaved }) {
  const [before] = useState(() => toForm(response))
  const [form, setForm] = useState(before)
  const [removing, setRemoving] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const field = key => ({ value: form[key], onChange: v => setForm(f => ({ ...f, [key]: v })) })

  const run = async (action) => {
    setBusy(true)
    setError('')
    try {
      await action()
      onSaved()
    } catch (err) {
      console.error(err)
      setError('Das hat nicht geklappt, es wurde nichts geändert. Bitte versuche es später noch einmal.')
      setBusy(false)
    }
  }
  const save = (e) => {
    e.preventDefault()
    const row = toRow(form, before)
    if (Object.keys(row).length === 0) { onClose(); return }
    run(() => updateResponse(response.id, adminToken, row))
  }
  const name = joinNames(response.names, response.group_size === 3 ? response.name3 : '')

  return (
    <Dialog title={name} onClose={onClose} closeOnBackdrop={false}>
      {removing ? (
        <div role="alertdialog" aria-label="Anmeldung entfernen">
          <p className="text-gray-700 mb-4">Die Anmeldung von {name} wird endgültig gelöscht. Gib dem Team selbst Bescheid, es bekommt keine Nachricht.</p>
          {error && <div role="alert" className="notice notice-error mb-4">{error}</div>}
          <div className="flex gap-3">
            <button onClick={() => setRemoving(false)} disabled={busy} className="btn btn-secondary flex-1">Abbrechen</button>
            <button onClick={() => run(() => deleteResponse(response.id, adminToken))} disabled={busy} className="btn btn-danger flex-1">{busy ? 'Wird entfernt…' : 'Entfernen'}</button>
          </div>
        </div>
      ) : (
        <form onSubmit={save} className="space-y-4">
          <TextField label="Namen" required {...field('names')} />
          <ChoiceCards legend="Personen" name="edit-size" options={[{ val: 2, label: '2' }, { val: 3, label: '3' }]} {...field('group_size')} />
          {form.group_size === 3 && <TextField label="Name 3. Person" {...field('name3')} />}
          <TextField label="Adresse" required placeholder="Musterstraße 12, 10115 Berlin" {...field('address')} />
          <TextField label="Klingelschild" {...field('doorbell')} />
          {(before.address2 || form.address2) && <>
            <TextField label="Zweite Adresse" {...field('address2')} />
            <TextField label="Klingelschild zweite Adresse" {...field('doorbell2')} />
          </>}
          <ChoiceCards legend="Ernährung" name="edit-diet" {...field('diet')}
            options={[{ val: 'omnivor', label: 'Alles' }, { val: 'vegetarisch', label: 'Vegetarisch' }, { val: 'vegan', label: 'Vegan' }]} />
          <TextField label="Allergien" {...field('allergies')} />
          <ChoiceCards legend="Kann nicht kochen" name="edit-courses" multiple {...field('cannotCook')}
            options={Object.entries(COURSE_NAMES).map(([val, label]) => ({ val, label }))} />
          <TextField label="Hinweis" {...field('notes')} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField label="Telefon" type="tel" {...field('phone')} />
            <TextField label="E-Mail" type="email" {...field('email')} />
            <TextField label="Telefon 2. Person" type="tel" {...field('phone2')} />
            <TextField label="E-Mail 2. Person" type="email" {...field('email2')} />
            {form.group_size === 3 && <>
              <TextField label="Telefon 3. Person" type="tel" {...field('phone3')} />
              <TextField label="E-Mail 3. Person" type="email" {...field('email3')} />
            </>}
          </div>
          {error && <div role="alert" className="notice notice-error">{error}</div>}
          <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? 'Wird gespeichert…' : 'Speichern'}</button>
          <button type="button" onClick={() => setRemoving(true)} disabled={busy} className="btn btn-sm w-full text-red-700 underline">Anmeldung entfernen</button>
        </form>
      )}
    </Dialog>
  )
}
