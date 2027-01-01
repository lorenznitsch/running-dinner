import { Link } from 'react-router-dom'

/** Teller als Logo, verlinkt zur Startseite */
export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-xl text-gray-900">
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="text-accent" stroke="currentColor" aria-hidden="true">
        <circle cx="13" cy="13" r="12" fill="#fff" strokeWidth="1.6" />
        <circle cx="13" cy="13" r="7" strokeWidth="1.2" />
      </svg>
      <span>Running Dinner</span>
    </Link>
  )
}
