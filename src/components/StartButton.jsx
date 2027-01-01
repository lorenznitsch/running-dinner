import { useState } from 'react'
import { Link } from 'react-router-dom'
import CreateSurveyModal from './CreateSurveyModal'

const optionCls = 'block w-full text-left p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors'

/** „Jetzt starten“: erst fragen, woher die Anmeldungen kommen */
export default function StartButton() {
  const [view, setView] = useState(null) // null | 'choice' | 'survey'
  const close = () => setView(null)

  return (
    <>
      <button
        onClick={() => setView('choice')}
        className="btn btn-sm btn-primary"
      >
        Jetzt starten
      </button>

      {view === 'choice' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 h-dvh"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={e => e.target === e.currentTarget && close()}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="start-title" className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 id="start-title" className="text-lg font-display text-gray-900 mb-4">Wie möchtest du starten?</h2>
            <div className="space-y-3">
              <button onClick={() => setView('survey')} className={optionCls}>
                <span className="block font-semibold text-gray-900">Umfrage erstellen</span>
                <span className="block text-sm text-gray-500 mt-1">Du hast noch keine Anmeldungen. Deine Gäste melden sich über einen Link an.</span>
              </button>
              <Link to="/tool" className={optionCls}>
                <span className="block font-semibold text-gray-900">CSV importieren</span>
                <span className="block text-sm text-gray-500 mt-1">Du hast schon Anmeldungen, zum Beispiel aus Google Forms.</span>
              </Link>
            </div>
            <button onClick={close} className="btn btn-sm btn-secondary mt-5 w-full">
              Abbrechen
            </button>
          </div>
        </div>
      )}
      {view === 'survey' && <CreateSurveyModal onClose={close} />}
    </>
  )
}
