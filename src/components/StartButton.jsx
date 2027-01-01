import { useState } from 'react'
import CreateSurveyModal from './CreateSurveyModal'
import { useLang } from '../lib/i18n'

/** Öffnet „Dinner anlegen“ */
export default function StartButton({ className = 'btn btn-sm btn-primary', children }) {
  const { tr } = useLang()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)} className={className}>{children || tr('Dinner anlegen', 'Create dinner')}</button>
      {open && <CreateSurveyModal onClose={() => setOpen(false)} />}
    </>
  )
}
