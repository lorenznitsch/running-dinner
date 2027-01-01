import { COURSE } from '../../lib/theme'
import TeamName from './TeamName'

/** Der Plan aus Sicht der Teams, für schmale Bildschirme */
export default function TeamCards({ plan, onSwap }) {
  return (
    <ul className="divide-y divide-gray-100">
      {plan.teams.map(team => (
        <li key={team.id} className="py-3">
          <TeamName team={team} host />
          {team.allergies && <p className="text-xs text-amber-800">Allergie: {team.allergies}</p>}
          <dl className="mt-1 text-sm">
            {['starter', 'main', 'dessert'].map(course => {
              const host = team.groups[course]?.host
              const cooks = team.hostCourse === course
              return (
                <div key={course} className="flex items-center gap-3 min-h-10">
                  <dt className="w-24 flex-shrink-0 font-semibold" style={{ color: COURSE[course].color }}>{COURSE[course].name}</dt>
                  <dd className="flex-1 min-w-0 break-words text-gray-700">
                    {cooks ? <strong>{host ? 'kocht zu Hause' : 'bringt die Nachspeise mit'}</strong> : host ? `bei ${host.names}` : 'alle zusammen'}
                  </dd>
                  {(cooks || host) && (
                    <button onClick={() => onSwap({ team, course: cooks ? null : course })} aria-label={`Tauschen, ${team.names}: ${COURSE[course].name}`}
                      className="text-xs font-semibold text-gray-500 underline px-2 min-h-10">Tauschen</button>
                  )}
                </div>
              )
            })}
          </dl>
        </li>
      ))}
    </ul>
  )
}
