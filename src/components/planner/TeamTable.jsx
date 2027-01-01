import { COURSE } from '../../lib/theme'
import TeamName from './TeamName'
import { useLang } from '../../lib/i18n'

/** Der Plan aus Sicht der Teams. Mit onSwap sind Gastgeber und Koch-Gang anklickbar. */
export default function TeamTable({ plan, onSwap }) {
  const { tr, course: courseName } = useLang()
  const courses = plan.dessertMode === 'distributed' ? ['starter', 'main', 'dessert'] : ['starter', 'main']
  const action = (label, aria, swap) => (onSwap
    ? <button onClick={() => onSwap(swap)} aria-label={aria} className="text-left underline decoration-gray-300 underline-offset-4 hover:text-accent min-h-10">{label}</button>
    : label)
  return (
    <table className="w-full text-sm text-gray-700">
      <thead>
        <tr className="text-left text-gray-500 border-b border-gray-200">
          <th className="py-2 pr-4 font-semibold">Team</th>
          <th className="py-2 pr-4 font-semibold">{tr('Kocht', 'Cooks')}</th>
          {courses.map(c => <th key={c} className="py-2 pr-4 font-semibold whitespace-nowrap">{courseName(c)} {tr('bei', 'at')}</th>)}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {plan.teams.map(team => (
          <tr key={team.id}>
            <td className="py-2 pr-4 min-w-40">
              <TeamName team={team} host />
              {team.allergies && <span className="block text-xs text-amber-800">{tr('Allergie', 'Allergy')}: {team.allergies}</span>}
            </td>
            <td className="py-2 pr-4">{action(courseName(team.hostCourse), tr(`${team.names} einen anderen Gang kochen lassen`, `Let ${team.names} cook a different course`), { team, course: null })}</td>
            {courses.map(course => {
              const host = team.groups[course]?.host
              return (
                <td key={course} className="py-2 pr-4 min-w-32">
                  {!host ? '' : host.id === team.id
                    ? <strong style={{ color: COURSE[course].color }}>{tr('zu Hause', 'at home')}</strong>
                    : action(host.names, tr(`${team.names}: ${courseName(course)} bei ${host.names} tauschen`, `${team.names}: swap ${courseName(course)} at ${host.names}`), { team, course })}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
