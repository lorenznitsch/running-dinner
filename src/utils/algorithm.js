import { COURSE_NAMES } from '../lib/i18n'

/**
 * Parse CSV text into array of team objects.
 * Tries to auto-detect columns by common German/English header names.
 */
export function parseCSV(text) {
  const clean = String(text || '').replace(/^\uFEFF/, '')
  const firstLine = clean.slice(0, clean.search(/\r?\n|$/))
  const count = (ch) => firstLine.split(ch).length
  const delimiter = count(';') > count(',') ? ';' : ','

  const [headerRow, ...rows] = parseCsvRows(clean, delimiter)
  if (!headerRow || rows.length === 0) throw new Error('empty') // Text dazu in CsvImport
  const headers = headerRow.map(h => h.toLowerCase())

  const findCol = (candidates, exclude = null) => {
    for (const c of candidates) {
      const idx = headers.findIndex(h => h.includes(c) && !(exclude && exclude.test(h)))
      if (idx !== -1) return idx
    }
    return -1
  }

  const mail = /mail/
  const second = /(\b|gast |person )[23]\b|zweite|dritte|second|third/
  const cols = {
    name1: findCol(['name 1', 'name1', 'vorname 1', 'person 1', 'teilnehmer 1'], /mail|telefon|handy|nummer/),
    name2: findCol(['name 2', 'name2', 'vorname 2', 'person 2', 'teilnehmer 2'], /mail|telefon|handy|nummer/),
    name3: findCol(['name gast 3', 'name 3', 'name3', 'person 3', 'teilnehmer 3'], /mail|telefon|handy|nummer/),
    names: findCol(['namen', 'names', 'teilnehmer', 'name'], /mail|klingel|doorbell|telefon|phone|handy|event/),
    diet: findCol(['ernährung', 'ernahrung', 'diet', 'kost', 'vegan', 'vegetarisch']),
    allergies: findCol(['allergi', 'unverträglich', 'intoleran', 'unvertraglich']),
    // "E-Mail-Adresse" ist keine Wohnadresse
    address: findCol(['adresse', 'address', 'straße', 'strasse', 'wohnort'], /mail|adresse 2|address 2|second|zweite/),
    address2: findCol(['adresse 2', 'address 2', 'second address', 'zweite adresse'], mail),
    doorbell: findCol(['klingel', 'doorbell', 'türschild', 'turschild'], second),
    phone: findCol(['telefon', 'phone', 'handy', 'nummer', 'mobile', 'whatsapp'], /haus|(\b|gast |person )[23]\b/),
    phone2: findCol(['telefon 2', 'phone 2', 'phone2', 'handynummer gast 2', 'handynummer 2']),
    phone3: findCol(['handynummer gast 3', 'telefon 3', 'phone 3', 'phone3']),
    email: findCol(['mail'], second),
    email2: findCol(['e-mail 2', 'email 2', 'email2', 'e-mail2', 'e-mail gast 2', 'zweite mail', 'second email']),
    email3: findCol(['e-mail gast 3', 'e-mail 3', 'email 3', 'email3']),
    groupSize: findCol(['group_size', 'group size', 'gruppengröße', 'gruppengroesse', 'personenzahl', 'personen', 'team size', 'people']),
    cannotCook: findCol(['nicht kochen', 'cannot cook', 'can\'t cook', 'can’t cook']),
    notes: findCol(['hinweis', 'notes', 'anmerkung', 'mitteilen', 'comment']),
  }

  const teams = rows.map((row, index) => {
    const get = (col) => (cols[col] !== -1 ? row[cols[col]] || '' : '')
    const id = index + 1

    const base = cols.name1 !== -1 && cols.name2 !== -1
      ? [get('name1'), get('name2')].filter(Boolean).join(' & ')
      : get('names') || (cols.names === -1 ? row[0] : '')
    const names = joinNames(base || `Team ${id}`, get('name3'))

    // Gruppengröße: aus eigener Spalte, sonst aus der Anzahl der Namen
    const size = parseInt(get('groupSize'), 10)
    const nameCount = names.split(/[&,+]/).filter(p => p.trim()).length
    const groupSize = size >= 2 ? size : nameCount >= 3 ? 3 : 2

    return {
      id, names, groupSize,
      diet: normalizeDiet(get('diet')),
      allergies: get('allergies'),
      address: get('address'), address2: get('address2'), doorbell: get('doorbell'),
      phone: get('phone'), phone2: get('phone2'), phone3: get('phone3'),
      email: get('email'), email2: get('email2'), email3: get('email3'),
      notes: get('notes'),
      cannotCook: parseCourses(get('cannotCook')),
    }
  })

  return teams
}

/** 'starter,main', 'Starter, Main course' oder 'Vorspeise, Hauptspeise' → ['starter', 'main'] */
export function parseCourses(raw) {
  const s = String(raw || '').toLowerCase()
  return Object.keys(COURSE_NAMES.de).filter(c => s.includes(c) || s.includes(COURSE_NAMES.de[c].toLowerCase()))
}

/** Hängt die 3. Person an, falls sie nicht schon in den Namen steht. */
export function joinNames(names, name3) {
  const base = String(names || '').trim()
  const third = String(name3 || '').trim()
  if (!third || base.toLowerCase().includes(third.toLowerCase())) return base
  return `${base} & ${third}`
}

/** CSV in Zeilen und Felder zerlegen; Felder in Anführungszeichen dürfen Zeilenumbrüche enthalten. */
function parseCsvRows(text, delimiter) {
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false
  const endRow = () => {
    row.push(field.trim())
    if (row.some(Boolean)) rows.push(row)
    row = []
    field = ''
  }
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (ch === '"') inQuotes = false
      else field += ch
    } else if (ch === '"' && !field.trim()) { inQuotes = true; field = '' }
    else if (ch === delimiter) { row.push(field.trim()); field = '' }
    else if (ch === '\n') endRow()
    else if (ch !== '\r') field += ch
  }
  endRow()
  return rows
}

function normalizeDiet(raw) {
  const s = String(raw || '').toLowerCase().trim()
  if (s.includes('vegan')) return 'vegan'
  if (s.includes('vegetar')) return 'vegetarisch'
  return 'omnivor'
}

export function getRequiredDiet(tischTeams) {
  const diets = tischTeams.map(t => normalizeDiet(t.diet))
  if (diets.includes('vegan')) return 'vegan'
  if (diets.includes('vegetarisch')) return 'vegetarisch'
  return 'omnivor'
}

/** Persönliche Nachricht an ein Team. Die Sprache kommt als Eintrag aus I18N und kann von der Seite abweichen. */
export function buildMessage(team, plan, config, { tr, course, courseInText, diet }) {
  const { date, timeStarter, timeMain, timeDessert, dessertAddress, dessertDoorbell, contacts, whatsappLink, dessertMode, extraInfo } = config

  const starterGroup = team.groups.starter
  const mainGroup    = team.groups.main
  const dessertGroup = team.groups.dessert

  const getAddress  = (group) => group ? (group.host.address || group.host.names) : 'TBD'
  const getDoorbell = (group) => group ? (group.host.doorbell || group.host.names) : ''

  const cookingCourse = team.hostCourse
  const cookLabel     = courseInText(cookingCourse)

  // Dessert location depends on mode
  const isDistributed = dessertMode === 'distributed'

  // Ohne Klingelschild den Zusatz ganz weglassen
  const place = (address, doorbell) => `${tr('bei', 'at')} ${doorbell ? `${address}, ${tr('Klingeln bei', 'doorbell')}: ${doorbell}` : address}`
  const dessertWhere = isDistributed
    ? (g) => where(g)
    : () => dessertAddress ? `${place(dessertAddress, dessertDoorbell)} ${tr('(alle zusammen)', '(all together)')}` : tr('alle zusammen, der Ort folgt', 'all together, location to follow')
  const isHost = (group) => group?.host.id === team.id
  const where = (group) => isHost(group)
    ? tr('bei euch zu Hause. Ihr seid Gastgeber, die anderen kommen zu euch.', 'at your home. You are the hosts, the others will come to you.')
    : place(getAddress(group), getDoorbell(group))

  // Determine required diet from all teams at the cooking table
  let cookingGroup = null
  if (cookingCourse === 'starter') cookingGroup = starterGroup
  else if (cookingCourse === 'main') cookingGroup = mainGroup
  else if (cookingCourse === 'dessert' && isDistributed) cookingGroup = dessertGroup

  let requiredDiet = 'omnivor'
  let allergiesAtTable = []
  let personCount = 6

  if (cookingGroup) {
    const tischTeams = [cookingGroup.host, ...cookingGroup.guests]
    requiredDiet = getRequiredDiet(tischTeams)
    allergiesAtTable = tischTeams.filter(t => t.allergies && t.allergies.trim() && t.id !== team.id).map(t => t.allergies.trim())
    personCount = tischTeams.reduce((s, t) => s + (t.groupSize || 2), 0)
  } else if (cookingCourse === 'dessert' && !isDistributed) {
    // Shared dessert — all teams
    requiredDiet = getRequiredDiet(plan.teams)
    allergiesAtTable = plan.teams.filter(t => t.allergies && t.allergies.trim() && t.id !== team.id).map(t => t.allergies.trim())
    // Die Nachspeise-Teams teilen sich die Menge: 24 Personen, 4 Teams → je 6 Personen
    const totalPersons = plan.teams.reduce((s, t) => s + (t.groupSize || 2), 0)
    const dessertTeams = plan.teams.filter(t => t.hostCourse === 'dessert').length || 1
    personCount = Math.ceil(totalPersons / dessertTeams)
  }

  const dietAdj = requiredDiet === 'omnivor' ? '' : tr(`${requiredDiet}e `, `${diet(requiredDiet)} `)
  const allergies = [...new Set(allergiesAtTable)].join(', ')
  const allergyNote = allergies && tr(` – bitte ohne ${allergies} (Allergie/Unverträglichkeit eines Gastes)`, ` – without ${allergies} (a guest’s allergy/intolerance) –`)

  const cookingLine = `👩‍🍳 ${tr(
    `Bitte bereitet eine ${dietAdj}${cookLabel}${allergyNote} für ca. ${personCount} Personen vor.`,
    `Please prepare a ${dietAdj}${cookLabel}${allergyNote} for about ${personCount} people.`)}`

  // Bei gemeinsamer Nachspeise kochen die Teams zu Hause und bringen sie mit
  const bringLine = cookingCourse === 'dessert' && !isDistributed
    ? `\n🚲 ${tr(`Bringt sie um ${timeDessert} Uhr mit zum gemeinsamen Nachspeise-Ort.`, `Bring it along to the shared dessert location at ${timeDessert}.`)}`
    : ''

  const groupLine = whatsappLink
    ? `\n${tr('Hier könnt ihr der WhatsApp-Gruppe für das Running Dinner beitreten', 'Join the WhatsApp group for the Running Dinner here')}: ${whatsappLink}`
    : ''

  const at = time => tr(`${time} Uhr`, time)

  return `Hi ${team.names} 👋
${tr(`Hier kommt euer persönlicher Plan für das Running Dinner am ${date}`, `Here is your personal plan for the Running Dinner on ${date}`)} 🍽️

🥗 ${course('starter')}: ${at(timeStarter)} ${where(starterGroup)}
🍝 ${course('main')}: ${at(timeMain)} ${where(mainGroup)}
🍰 ${course('dessert')}: ${at(timeDessert)} ${dessertWhere(dessertGroup)}

⏱️ ${tr('Bitte plant für den Ortswechsel ca. 20–30 Minuten ein.', 'Please allow about 20–30 minutes to get from one place to the next.')}

${cookingLine}${bringLine}${extraInfo?.trim() ? `\n\n${extraInfo.trim()}` : ''}

${tr('Leitet die Infos bitte an alle in eurem Team weiter.', 'Please pass this on to everyone in your team.')}
${contacts?.trim() ? `${tr('Falls etwas schiefläuft, meldet euch bei', 'If anything goes wrong, contact')}:\n${contacts.trim()}` : tr('Falls etwas schiefläuft, meldet euch beim Organisationsteam.', 'If anything goes wrong, contact the organisers.')}
${groupLine}
${tr('Wir freuen uns auf euch!', 'We look forward to seeing you!')} 🎉`
}
