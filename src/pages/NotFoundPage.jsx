import { Link } from 'react-router-dom'
import LanguageSwitch from '../components/LanguageSwitch'
import LegalLinks from '../components/LegalLinks'
import { useLang } from '../lib/i18n'

export default function NotFoundPage() {
  const { tr } = useLang()
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <h1 className="text-2xl font-display text-gray-900 mb-3">{tr('Seite nicht gefunden', 'Page not found')}</h1>
        <p className="text-gray-500 mb-6">{tr('Diese Adresse gibt es nicht. Prüfe, ob der Link vollständig ist.', 'This address does not exist. Please check that the link is complete.')}</p>
        <Link to="/" className="text-sm font-semibold underline text-accent">{tr('Zur Startseite', 'Go to home page')}</Link>
        <div className="mt-8"><LanguageSwitch /></div>
        <LegalLinks className="mt-10" />
      </div>
    </div>
  )
}
