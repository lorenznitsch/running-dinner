import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** Neue Seiten oben beginnen lassen. Zurück/Vorwärts und Sprungmarken bleiben dem Browser überlassen. */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const type = useNavigationType()
  useEffect(() => {
    if (type !== 'POP' && !hash) window.scrollTo(0, 0)
  }, [pathname, hash, type])
  return null
}
