import { COURSE } from '../../lib/theme'
import TeamName from './TeamName'

/** Der Plan aus Sicht der Teams. Mit onSwap sind Gastgeber und Koch-Gang anklickbar. */
export default function TeamTable({ plan, onSwap }) {
  const courses = plan.dessertMode === 'distributed' ? ['starter', 'main', 'dessert'] : ['starter', 'main']
  const action = (label, aria, swap) => (onSwap
    ? <button onClick={() => onSwap(swap)} aria-label={aria} className="text-left underline decoration-gray-300 underline-offset-4 hover:text-accent min-h-10">{label}</button>
    : label)
  return (
    <table className="w-full text-sm text-gray-700">
      <thead>
        <tr className="text-left text-gray-500 border-b border-gray-200">
          <th className="py-2 pr-4 font-semibold">Team</th>
          <th className="py-2 pr-4 font-semibold">Kocht</th>
          {courses.map(c => <th key={c} className="py-2 pr-4 font-semibold whitespace-nowrap">{COURSE[c].name} bei</th>)}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {plan.teams.map(team => (
          <tr key={team.id}>
            <td className="py-2 pr-4 min-w-40">
              <TeamName team={team} host />
              {team.allergies && <span className="block text-xs text-amber-800">Allergie: {team.allergies}</span>}
            </td>
            <td className="py-2 pr-4">{action(COURSE[team.hostCourse].name, `${team.names} einen anderen Gang kochen lassen`, { team, course: null })}</td>
            {courses.map(course => {
              const host = team.groups[course]?.host
              return (
                <td key={course} className="py-2 pr-4 min-w-32">
                  {!host ? '' : host.id === team.id
                    ? <strong style={{ color: COURSE[course].color }}>zu Hause</strong>
                    : action(host.names, `${team.names}: ${COURSE[course].name} bei ${host.names} tauschen`, { team, course })}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
