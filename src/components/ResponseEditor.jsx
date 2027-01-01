import { useState } from 'react'
import Dialog from './Dialog'
import { ChoiceCards, TextField } from './form'
import { deleteResponse, formatAddress, updateResponse } from '../lib/survey'
import { joinNames, parseCourses } from '../utils/algorithm'
import { useLang } from '../lib/i18n'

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
  const { tr, course } = useLang()
  const [before] = useState(() => toForm(response))
  const [form, setForm] = useState(before)
  const [removing, setRemoving] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const field = key => ({ value: form[key], onChange: v => setForm(f => ({ ...f, [key]: v })) })

  const run = async (action) => {
    setBusy(true)
    setError(false)
    try {
      await action()
      onSaved()
    } catch (err) {
      console.error(err)
      setError(true)
      setBusy(false)
    }
  }
  const save = (e) => {
    e.preventDefault()
    const row = toRow(form, before)
    if (Object.keys(row).length === 0) { onClose(); return }
    run(() => updateResponse(response.id, adminToken, row))
  }
  const errorText = tr('Das hat nicht geklappt, es wurde nichts geändert. Bitte versuche es später noch einmal.', 'That did not work and nothing was changed. Please try again later.')
  const name = joinNames(response.names, response.group_size === 3 ? response.name3 : '')

  return (
    <Dialog title={name} onClose={onClose} closeOnBackdrop={false}>
      {removing ? (
        <div role="alertdialog" aria-label={tr('Anmeldung entfernen', 'Remove registration')}>
          <p className="text-gray-700 mb-4">{tr(`Die Anmeldung von ${name} wird endgültig gelöscht. Gib dem Team selbst Bescheid, es bekommt keine Nachricht.`, `The registration of ${name} will be permanently deleted. Please tell the team yourself, they will not be notified.`)}</p>
          {error && <div role="alert" className="notice notice-error mb-4">{errorText}</div>}
          <div className="flex gap-3">
            <button onClick={() => setRemoving(false)} disabled={busy} className="btn btn-secondary flex-1">{tr('Abbrechen', 'Cancel')}</button>
            <button onClick={() => run(() => deleteResponse(response.id, adminToken))} disabled={busy} className="btn btn-danger flex-1">{busy ? tr('Wird entfernt…', 'Removing…') : tr('Entfernen', 'Remove')}</button>
          </div>
        </div>
      ) : (
        <form onSubmit={save} className="space-y-4">
          <TextField label={tr('Namen', 'Names')} required {...field('names')} />
          <ChoiceCards legend={tr('Personen', 'People')} name="edit-size" options={[{ val: 2, label: '2' }, { val: 3, label: '3' }]} {...field('group_size')} />
          {form.group_size === 3 && <TextField label={tr('Name 3. Person', 'Name of 3rd person')} {...field('name3')} />}
          <TextField label={tr('Adresse', 'Address')} required placeholder="Musterstraße 12, 10115 Berlin" {...field('address')} />
          <TextField label={tr('Klingelschild', 'Doorbell name')} {...field('doorbell')} />
          {(before.address2 || form.address2) && <>
            <TextField label={tr('Zweite Adresse', 'Second address')} {...field('address2')} />
            <TextField label={tr('Klingelschild zweite Adresse', 'Doorbell name for second address')} {...field('doorbell2')} />
          </>}
          <ChoiceCards legend={tr('Ernährung', 'Diet')} name="edit-diet" {...field('diet')}
            options={[{ val: 'omnivor', label: tr('Alles', 'Everything') }, { val: 'vegetarisch', label: tr('Vegetarisch', 'Vegetarian') }, { val: 'vegan', label: 'Vegan' }]} />
          <TextField label={tr('Allergien', 'Allergies')} {...field('allergies')} />
          <ChoiceCards legend={tr('Kann nicht kochen', 'Cannot cook')} name="edit-courses" multiple {...field('cannotCook')}
            options={['starter', 'main', 'dessert'].map(val => ({ val, label: course(val) }))} />
          <TextField label={tr('Hinweis', 'Note')} {...field('notes')} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField label={tr('Telefon', 'Phone')} type="tel" {...field('phone')} />
            <TextField label={tr('E-Mail', 'Email')} type="email" {...field('email')} />
            <TextField label={tr('Telefon 2. Person', 'Phone 2nd person')} type="tel" {...field('phone2')} />
            <TextField label={tr('E-Mail 2. Person', 'Email 2nd person')} type="email" {...field('email2')} />
            {form.group_size === 3 && <>
              <TextField label={tr('Telefon 3. Person', 'Phone 3rd person')} type="tel" {...field('phone3')} />
              <TextField label={tr('E-Mail 3. Person', 'Email 3rd person')} type="email" {...field('email3')} />
            </>}
          </div>
          {error && <div role="alert" className="notice notice-error">{errorText}</div>}
          <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? tr('Wird gespeichert…', 'Saving…') : tr('Speichern', 'Save')}</button>
          <button type="button" onClick={() => setRemoving(true)} disabled={busy} className="btn btn-sm w-full text-red-700 underline">{tr('Anmeldung entfernen', 'Remove registration')}</button>
        </form>
      )}
    </Dialog>
  )
}
