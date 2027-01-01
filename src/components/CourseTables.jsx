import { COURSE } from '../lib/theme'
import { useLang } from '../lib/i18n'

const COURSES = [
  { id: 'starter', text: ['Ihr seid zu Gast bei Team\u00a0B.', 'You are guests of team\u00a0B.'], others: ['B', 'C'] },
  { id: 'main', text: ['Ihr kocht, zwei neue Teams kommen.', 'You cook, and two new teams come over.'], others: ['D', 'G'] },
  { id: 'dessert', text: ['Meist treffen sich alle an einem Ort.', 'Usually everyone meets in one place.'], others: ['B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'] },
]

/** Runder Tisch von oben, pro Team ein Teller. Der eigene Teller ist ausgefüllt. */
function Table({ course, name, others }) {
  const { tr } = useLang()
  const plates = [tr('Ihr', 'You'), ...others]
  const n = plates.length
  const big = n > 3
  const plate = big ? 17 : 24
  const distance = big ? 66 : 50
  return (
    <svg viewBox="0 0 200 200" className="w-36 sm:w-44 flex-shrink-0 sm:mx-auto" role="img" aria-label={`${name}: ${tr(`${n} Teams an einem Tisch`, `${n} teams at one table`)}`}>
      <circle cx="100" cy="100" r="94" fill={course.tint} stroke={course.color} strokeWidth="1.5" />
      {plates.map((plateName, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n
        const x = 100 + distance * Math.cos(angle)
        const y = 100 + distance * Math.sin(angle)
        const own = i === 0
        return (
          <g key={plateName}>
            <circle cx={x} cy={y} r={plate} fill={own ? course.color : '#fff'} stroke={course.color} strokeWidth="1.5" />
            {!big && <circle cx={x} cy={y} r={plate - 5} fill="none" stroke={own ? '#fff' : course.color} opacity="0.5" />}
            <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="600" fill={own ? '#fff' : '#2E2620'}>{plateName}</text>
          </g>
        )
      })}
    </svg>
  )
}

/** Drei Gänge als gedeckte Tische: zeigt auf einen Blick, wie ein Running Dinner abläuft */
export default function CourseTables() {
  const { tr, course } = useLang()
  return (
    <ol className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      {COURSES.map(c => (
        <li key={c.id} className="flex sm:block items-center gap-5 sm:text-center">
          <Table course={COURSE[c.id]} name={course(c.id)} others={c.others} />
          <div>
            <h3 className="font-display text-xl sm:mt-3" style={{ color: COURSE[c.id].color }}>{course(c.id)}</h3>
            <p className="text-gray-500 mt-1">{tr(...c.text)}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
