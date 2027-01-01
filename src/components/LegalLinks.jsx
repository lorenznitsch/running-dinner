import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'

/** Kleine Zeile mit Impressum und Datenschutz für Seiten ohne großen Seitenfuß.
 *  Öffnet in neuem Tab, damit Eingaben nicht verloren gehen. */
export default function LegalLinks({ className = '' }) {
  const { tr } = useLang()
  return (
    <p className={`text-xs text-gray-500 text-center ${className}`}>
      <Link to="/impressum" target="_blank" className="hover:underline">{tr('Impressum', 'Legal notice')}</Link>
      <span aria-hidden="true" className="mx-2">·</span>
      <Link to="/datenschutz" target="_blank" className="hover:underline">{tr('Datenschutz', 'Privacy')}</Link>
    </p>
  )
}
