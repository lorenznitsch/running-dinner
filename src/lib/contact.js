/** Links, die das eigene WhatsApp oder Mailprogramm mit fertigem Text öffnen */

/** '0151 123', '+49 (0)151 123' oder '0049151123' → '49151123' */
export function whatsAppNumber(raw) {
  const text = String(raw || '').trim()
  let digits = text.replace(/\D/g, '')
  const international = text.startsWith('+') || digits.startsWith('00')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (international) return digits.replace(/^490/, '49')
  if (digits.startsWith('0')) return '49' + digits.slice(1)
  // Tabellenprogramme verschlucken oft die führende Null
  return /^1[567]\d{8,9}$/.test(digits) ? '49' + digits : digits
}

export const teamNumbers = team =>
  [...new Set([team.phone, team.phone2, team.phone3].map(whatsAppNumber).filter(n => n.length >= 7))]

export const whatsAppLink = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`

export function mailLink(team, text, { tr }) {
  const [to, ...cc] = [team.email, team.email2, team.email3].filter(Boolean).map(encodeURIComponent)
  if (!to) return ''
  return `mailto:${to}?subject=${encodeURIComponent(tr('Euer Plan für das Running Dinner', 'Your plan for the Running Dinner'))}${cc.length > 0 ? `&cc=${cc.join(',')}` : ''}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`
}
