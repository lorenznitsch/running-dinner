import { COURSE } from '../lib/theme'

const COURSES = [
  { ...COURSE.starter, text: 'Ihr seid zu Gast bei Team\u00a0B.', plates: ['Ihr', 'B', 'C'] },
  { ...COURSE.main, text: 'Ihr kocht, zwei neue Teams kommen.', plates: ['Ihr', 'D', 'G'] },
  { ...COURSE.dessert, text: 'Meist treffen sich alle an einem Ort.', plates: ['Ihr', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'] },
]

/** Runder Tisch von oben, pro Team ein Teller. Der eigene Teller ist ausgefüllt. */
function Table({ course }) {
  const n = course.plates.length
  const big = n > 3
  const plate = big ? 17 : 24
  const distance = big ? 66 : 50
  return (
    <svg viewBox="0 0 200 200" className="w-36 sm:w-44 flex-shrink-0 sm:mx-auto" role="img" aria-label={`${course.name}: ${n} Teams an einem Tisch`}>
      <circle cx="100" cy="100" r="94" fill={course.tint} stroke={course.color} strokeWidth="1.5" />
      {course.plates.map((name, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n
        const x = 100 + distance * Math.cos(angle)
        const y = 100 + distance * Math.sin(angle)
        const own = name === 'Ihr'
        return (
          <g key={name}>
            <circle cx={x} cy={y} r={plate} fill={own ? course.color : '#fff'} stroke={course.color} strokeWidth="1.5" />
            {!big && <circle cx={x} cy={y} r={plate - 5} fill="none" stroke={own ? '#fff' : course.color} opacity="0.5" />}
            <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="600" fill={own ? '#fff' : '#2E2620'}>{name}</text>
          </g>
        )
      })}
    </svg>
  )
}

/** Drei Gänge als gedeckte Tische: zeigt auf einen Blick, wie ein Running Dinner abläuft */
export default function CourseTables() {
  return (
    <ol className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      {COURSES.map(c => (
        <li key={c.name} className="flex sm:block items-center gap-5 sm:text-center">
          <Table course={c} />
          <div>
            <h3 className="font-display text-xl sm:mt-3" style={{ color: c.color }}>{c.name}</h3>
            <p className="text-gray-500 mt-1">{c.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
