import { Link } from 'react-router-dom'

/** Kleine Zeile mit Impressum und Datenschutz für Seiten ohne großen Seitenfuß.
 *  Öffnet in neuem Tab, damit Eingaben nicht verloren gehen. */
export default function LegalLinks({ lang = 'de', className = '' }) {
  return (
    <p className={`text-xs text-gray-500 text-center ${className}`}>
      <Link to="/impressum" target="_blank" className="hover:underline">{lang === 'en' ? 'Legal notice' : 'Impressum'}</Link>
      <span aria-hidden="true" className="mx-2">·</span>
      <Link to="/datenschutz" target="_blank" className="hover:underline">{lang === 'en' ? 'Privacy' : 'Datenschutz'}</Link>
    </p>
  )
}
