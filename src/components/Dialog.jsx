import { useEffect, useId, useRef } from 'react'
import { useLang } from '../lib/i18n'

/** Dialog mit Titel. Esc und „Schließen“ schließen ihn; ein Klick daneben nur, wenn nichts verloren geht. */
export default function Dialog({ title, onClose, closeOnBackdrop = true, children }) {
  const { tr } = useLang()
  const ref = useRef(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby={titleId}
      onCancel={e => { e.preventDefault(); onClose() }}
      onClick={e => closeOnBackdrop && e.target === e.currentTarget && onClose()}
      className="m-auto w-[calc(100%-2rem)] max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white text-gray-900 shadow-2xl backdrop:bg-black/50">
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h2 id={titleId} className="text-xl font-display min-w-0 break-words">{title}</h2>
          <button type="button" onClick={onClose} className="text-sm font-semibold text-gray-500 hover:text-gray-900 underline min-h-8 flex-shrink-0">{tr('Schließen', 'Close')}</button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
