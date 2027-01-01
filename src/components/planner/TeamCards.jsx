import { COURSE } from '../../lib/theme'
import TeamName from './TeamName'
import { useLang } from '../../lib/i18n'

/** Der Plan aus Sicht der Teams, für schmale Bildschirme */
export default function TeamCards({ plan, onSwap }) {
  const { tr, course: courseName } = useLang()
  return (
    <ul className="divide-y divide-gray-100">
      {plan.teams.map(team => (
        <li key={team.id} className="py-3">
          <TeamName team={team} host />
          {team.allergies && <p className="text-xs text-amber-800">{tr('Allergie', 'Allergy')}: {team.allergies}</p>}
          <dl className="mt-1 text-sm">
            {['starter', 'main', 'dessert'].map(course => {
              const host = team.groups[course]?.host
              const cooks = team.hostCourse === course
              return (
                <div key={course} className="flex items-center gap-3 min-h-10">
                  <dt className="w-24 flex-shrink-0 font-semibold" style={{ color: COURSE[course].color }}>{courseName(course)}</dt>
                  <dd className="flex-1 min-w-0 break-words text-gray-700">
                    {cooks ? <strong>{host ? tr('kocht zu Hause', 'cooks at home') : tr('bringt die Nachspeise mit', 'brings dessert')}</strong> : host ? `${tr('bei', 'at')} ${host.names}` : tr('alle zusammen', 'all together')}
                  </dd>
                  {(cooks || host) && (
                    <button onClick={() => onSwap({ team, course: cooks ? null : course })} aria-label={`${tr('Tauschen', 'Swap')}, ${team.names}: ${courseName(course)}`}
                      className="text-xs font-semibold text-gray-500 underline px-2 min-h-10">{tr('Tauschen', 'Swap')}</button>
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
