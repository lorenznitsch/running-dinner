/** Kalenderdateien (.ics) */
const pad = n => String(n).padStart(2, '0')
const esc = s => String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')

/** '2027-02-20' + '18:00' (+ Minuten) → '20270220T180000' */
function stamp(date, time, plusMinutes = 0) {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  const t = new Date(y, m - 1, d, hh, mm + plusMinutes)
  return `${t.getFullYear()}${pad(t.getMonth() + 1)}${pad(t.getDate())}T${pad(t.getHours())}${pad(t.getMinutes())}00`
}

/** @param {Array<{summary, date, time, minutes, location?, description?}>} events */
export function buildCalendar(events) {
  const now = new Date().toISOString().replace(/[-:]|\.\d+/g, '')
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Running Dinner Generator//DE', 'CALSCALE:GREGORIAN',
    ...events.filter(e => e.date && e.time).flatMap(e => [
      'BEGIN:VEVENT',
      `UID:${Math.random().toString(36).slice(2)}@running-dinner`,
      `DTSTAMP:${now}`,
      `DTSTART:${stamp(e.date, e.time)}`,
      `DTEND:${stamp(e.date, e.time, e.minutes)}`,
      `SUMMARY:${esc(e.summary)}`,
      `LOCATION:${esc(e.location)}`,
      `DESCRIPTION:${esc(e.description)}`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ].join('\r\n')
}

/** Die drei Gänge eines Teams */
export function buildTeamCalendar(team, config, description) {
  const shared = config.dessertMode !== 'distributed'
  const event = (course, label, time, minutes) => {
    const host = team.groups[course]?.host
    const own = host?.id === team.id
    return {
      summary: `Running Dinner: ${label} ${own ? 'bei euch zu Hause' : host ? `bei ${host.names}` : 'alle zusammen'}`,
      location: host ? host.address : config.dessertAddress,
      date: config.date, time, minutes, description,
    }
  }
  return buildCalendar([
    event('starter', 'Vorspeise', config.timeStarter, 90),
    event('main', 'Hauptspeise', config.timeMain, 90),
    event(shared ? 'shared' : 'dessert', 'Nachspeise', config.timeDessert, 120),
  ])
}
