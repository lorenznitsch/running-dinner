import { Link } from 'react-router-dom'
import LegalLinks from '../components/LegalLinks'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Seite nicht gefunden</h1>
        <p className="text-gray-500 mb-6">Diese Adresse gibt es nicht. Prüfe, ob der Link vollständig ist.</p>
        <Link to="/" className="text-sm font-semibold underline" style={{ color: '#1D9E75' }}>Zur Startseite</Link>
        <LegalLinks className="mt-10" />
      </div>
    </div>
  )
}
