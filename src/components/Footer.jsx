import { Link } from 'react-router-dom'

const linkCls = 'hover:text-white transition-colors'

/** Großer Seitenfuß für Startseite, Gästeseite, Datenschutz und Impressum */
export default function Footer({ className = '' }) {
  return (
    <footer className={`bg-gray-900 text-gray-400 py-12 px-4 ${className}`}>
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 font-bold text-white">
          <span>🍽️</span>
          <span>Running Dinner Generator</span>
        </div>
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
