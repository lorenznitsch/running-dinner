/** Eigene Dinner in diesem Browser, damit der Verwaltungslink nicht verloren geht */
const KEY = 'running-dinner-own'

export function loadDinners() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(list) ? list.filter(d => d?.id && d?.token) : []
  } catch { return [] }
}

function store(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* Speicher gesperrt: dann ohne Liste */ }
  return list
}

export const rememberDinner = ({ id, token, name, date }) =>
  store([{ id, token, name: name || '', date: date || '' }, ...loadDinners().filter(d => d.id !== id)])

export const forgetDinner = id => store(loadDinners().filter(d => d.id !== id))

export const adminPath = (id, token) => `/admin/${id}?token=${token}`
