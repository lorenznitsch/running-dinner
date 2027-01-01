/** Ernährung als Etikett. „Omnivor“ ist der Normalfall und bleibt ohne Etikett. */
export default function DietTag({ diet }) {
  if (!diet || diet === 'omnivor') return null
  return <span className="tag flex-shrink-0" style={diet === 'vegan' ? { backgroundColor: '#DFEADB', color: '#1C5540' } : undefined}>{diet}</span>
}
