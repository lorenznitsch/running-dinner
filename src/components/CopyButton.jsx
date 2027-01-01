import { useState } from 'react'
import { useLang } from '../lib/i18n'

export default function CopyButton({ text, label, className = 'btn btn-sm btn-secondary' }) {
  const { tr } = useLang()
  const [state, setState] = useState('') // '' | 'ok' | 'error'
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState('ok') } catch { setState('error') }
    setTimeout(() => setState(''), 2500)
  }
  return (
    <button type="button" onClick={copy} className={className} style={state === 'ok' ? { borderColor: '#23694F', color: '#23694F', backgroundColor: '#EDF3EA' } : undefined}>
      <span aria-live="polite">{state === 'ok' ? tr('Kopiert', 'Copied') : state === 'error' ? tr('Bitte von Hand kopieren', 'Please copy by hand') : label || tr('Kopieren', 'Copy')}</span>
    </button>
  )
}
