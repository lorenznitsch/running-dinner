import { Link } from 'react-router-dom'

const linkCls = 'hover:text-gray-900 transition-colors'

/** Großer Seitenfuß für Startseite, Gästeseite, Datenschutz und Impressum */
export default function Footer({ className = '' }) {
  return (
    <footer className={`bg-gray-100 text-gray-600 py-8 px-4 ${className}`}>
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <span className="font-display text-gray-900">Running Dinner Generator</span>
        <div className="flex gap-x-6 gap-y-3 text-sm flex-wrap justify-center">
          <Link to="/fuer-gaeste" className={linkCls}>Für Gäste</Link>
          <Link to="/impressum" className={linkCls}>Impressum</Link>
          <Link to="/datenschutz" className={linkCls}>Datenschutz</Link>
          <a href="https://github.com/lorenznitsch/running-dinner" target="_blank" rel="noopener noreferrer" className={linkCls}>GitHub</a>
          <a href="mailto:lorenz_nitsch@hotmail.de" className={linkCls}>Kontakt</a>
        </div>
      </div>
    </footer>
  )
}
