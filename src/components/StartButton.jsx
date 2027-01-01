import { useState } from 'react'
import CreateSurveyModal from './CreateSurveyModal'

/** Öffnet „Dinner anlegen“ */
export default function StartButton({ className = 'btn btn-sm btn-primary', children = 'Dinner anlegen' }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)} className={className}>{children}</button>
      {open && <CreateSurveyModal onClose={() => setOpen(false)} />}
    </>
  )
}
