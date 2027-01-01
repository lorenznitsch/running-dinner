import { useState } from 'react'

export default function CopyButton({ text, label = 'Kopieren', className = 'btn btn-sm btn-secondary' }) {
  const [state, setState] = useState('') // '' | 'ok' | 'error'
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState('ok') } catch { setState('error') }
    setTimeout(() => setState(''), 2500)
  }
  return (
    <button type="button" onClick={copy} className={className} style={state === 'ok' ? { borderColor: '#23694F', color: '#23694F', backgroundColor: '#EDF3EA' } : undefined}>
      <span aria-live="polite">{state === 'ok' ? 'Kopiert' : state === 'error' ? 'Bitte von Hand kopieren' : label}</span>
    </button>
  )
}
