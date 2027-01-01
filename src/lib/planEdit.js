/** Änderungen von Hand am fertigen Plan. Alle Funktionen geben einen neuen Plan zurück. */
import { packPlan, unpackPlan } from './draft'
import { canCook } from './dinnerAlgorithm'

const exchange = (a, b) => id => (id === a ? b : id === b ? a : id)

/** Tauscht zwei Gäste desselben Gangs zwischen ihren Tischen. */
export function swapGuests(plan, course, a, b) {
  const packed = packPlan(plan)
  packed.tables[course] = packed.tables[course].map(table => table.map(exchange(a, b)))
  return unpackPlan(packed, plan.teams)
}

/** Zwei Teams tauschen komplett: Koch-Gang und alle Tische. Der Rest des Plans bleibt, wie er ist. */
export function swapTeams(plan, a, b) {
  const packed = packPlan(plan)
  const swap = exchange(a, b)
  for (const course of Object.keys(packed.tables)) {
    packed.tables[course] = packed.tables[course].map(table => table.map(swap))
  }
  const courses = packed.hostCourses
  packed.hostCourses = { ...courses, [a]: courses[b], [b]: courses[a] }
  return unpackPlan(packed, plan.teams)
}

/** Aktuelle Angaben (Name, Adresse, Telefon …) in den bestehenden Plan übernehmen. */
export function updateTeams(plan, teams) {
  return unpackPlan(packPlan(plan), teams)
}

/** Teams, die einen Gang kochen sollen, den sie ausgeschlossen haben */
export const cookConflicts = plan => plan.teams.filter(t => !canCook(t, t.hostCourse))
