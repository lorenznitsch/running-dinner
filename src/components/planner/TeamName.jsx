import DietTag from '../DietTag'
import { useLang } from '../../lib/i18n'

/** Name eines Teams mit den Angaben, die vom Normalfall abweichen */
export default function TeamName({ team, host = false }) {
  const { tr } = useLang()
  return (
    <span className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0 text-sm ${host ? 'font-bold text-gray-900' : 'text-gray-700'}`}>
      <span className="min-w-0 break-words">{team.names}</span>
      {team.groupSize === 3 && <span className="tag">{tr('zu dritt', '3 people')}</span>}
      <DietTag diet={team.diet} />
    </span>
  )
}
