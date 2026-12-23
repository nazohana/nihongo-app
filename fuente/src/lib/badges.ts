import { BADGE_MONTHS, BADGE_WEEKS, LEGACY_END, LEGACY_MONTH, LEGACY_NAMES, LEGEND_NAME, ZODIAC } from '../data/badges'
import { LEGENDS_GIFT } from './gifts'
import { studyDay } from './store'

/**
 * Todos los badges salen de los días cumplidos (estudiados o comprados con perlas: useDone en lib/pearls.ts), así que no se guardan aparte. Su id (también el de la foto de perfil):
 *   2026-12-21/3      tercer badge de la semana que empieza ese lunes; el 8 es el diamante, por estudiar los 7 días
 *   platino/2027-01   mes entero sin fallar un día
 *   leyenda/2034-05-01  cada 365 días seguidos; la fecha es el día en que se completan y su año da el animal del marco
 *   leyenda/regalo-tigre  leyenda regalada (lib/gifts.ts): no cuenta como ganada
 *   2026-12/3         los primeros, de cuando se ganaban por mes
 */
export type Tier = 'madera' | 'bronce' | 'plata' | 'oro' | 'diamante' | 'platino' | 'leyenda'
export const RANK: Tier[] = ['madera', 'bronce', 'plata', 'oro', 'diamante', 'platino', 'leyenda']

/** Marco de cada badge de la semana: material y relieve (public/badges/madera-6.webp…) */
const WEEK_RINGS: [Tier, number][] = [['madera', 6], ['madera', 7], ['bronce', 5], ['bronce', 6], ['plata', 5], ['plata', 6], ['oro', 6], ['diamante', 6]]
export const DIAMOND = 8
export const LEGEND_DAYS = 365

/* ---------- fechas (al mediodía, para que no falle el cambio de hora) ---------- */
const toDate = (day: string) => new Date(day + 'T12:00')
const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (day: string, n: number) => { const d = toDate(day); d.setDate(d.getDate() + n); return key(d) }

/** Lunes de la semana de ese día */
export const weekOf = (day = studyDay()) => addDays(day, -((toDate(day).getDay() + 6) % 7))
export const monthOf = (day = studyDay()) => day.slice(0, 7)
export const daysInMonth = (month: string) => { const [y, m] = month.split('-').map(Number); return new Date(y, m, 0).getDate() }
export const monthName = (month: string) => toDate(month + '-01').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
export const dayName = (day: string) => toDate(day).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })
export function weekName(week: string) {
  const end = addDays(week, 6)
  const from = toDate(week).toLocaleDateString('es-ES', week.slice(0, 7) === end.slice(0, 7) ? { day: 'numeric' } : { day: 'numeric', month: 'long' })
  return `Del ${from} al ${dayName(end)}`
}

/* ---------- lo ganado ---------- */
/** Días estudiados de la semana, en orden: el badge n se gana en el n-ésimo, sean seguidos o no. */
export function weekDays(days: string[], week: string) {
  const end = addDays(week, 6)
  return [...new Set(days)].filter((d) => d >= week && d <= end).sort()
}
export const monthDays = (days: string[], month: string) => [...new Set(days)].filter((d) => d.startsWith(month + '-')).sort()
/** Badges ganados de la semana: 8 si se estudiaron los 7 días */
export const weekCount = (days: string[], week: string) => { const n = weekDays(days, week).length; return n === 7 ? DIAMOND : n }

/** Semanas que se enseñan: las que tienen días de estudio y la actual, de la más reciente a la más antigua. */
export function badgeWeeks(days: string[]) {
  const now = weekOf()
  return [...new Set([now, ...days.map(weekOf)])].filter((w) => w <= now).sort().reverse()
}

export interface Award { id: string; tier: Tier; day: string; /** Leyenda: días seguidos que se llevaban */ run?: number }

/** Badges especiales ganados (diamantes, platinos y leyendas), por orden de fecha; el mismo día, del menor al mayor. */
export function awards(days: string[], saved: ReadonlySet<string> = new Set()): Award[] {
  const all = [...new Set(days)].sort()
  const out: Award[] = []
  for (const w of new Set(all.map(weekOf))) if (weekDays(all, w).length === 7) out.push({ id: `${w}/${DIAMOND}`, tier: 'diamante', day: addDays(w, 6) })
  for (const m of new Set(all.map(monthOf))) {
    const d = monthDays(all, m)
    if (d.length === daysInMonth(m)) out.push({ id: `platino/${m}`, tier: 'platino', day: d[d.length - 1] })
  }
  // Los días del salvador de racha no cuentan, pero la leyenda sigue viva
  const follows = (a: string, b: string) => { let d = addDays(a, 1); while (d < b && saved.has(d)) d = addDays(d, 1); return d === b }
  let run = 0
  all.forEach((d, i) => {
    run = i && follows(all[i - 1], d) ? run + 1 : 1
    if (run % LEGEND_DAYS === 0) out.push({ id: `leyenda/${d}`, tier: 'leyenda', day: d, run })
  })
  return out.sort((a, b) => a.day.localeCompare(b.day) || RANK.indexOf(a.tier) - RANK.indexOf(b.tier))
}

/** Los primeros badges, ganados por mes antes del cambio */
export const legacyBadges = (days: string[]) =>
  monthDays(days, LEGACY_MONTH).filter((d) => d <= LEGACY_END).slice(0, LEGACY_NAMES.length).map((day, i) => ({ id: `${LEGACY_MONTH}/${i + 1}`, day }))

/**
 * Badge que da el marco a la foto de perfil: el mejor del mes en curso. El platino se gana el último día del mes,
 * así que se luce durante todo el siguiente; el de leyenda, para siempre.
 */
export function bestBadge(days: string[], saved?: ReadonlySet<string>): string {
  const month = monthOf(), prev = monthOf(addDays(month + '-01', -1))
  const special = awards(days, saved)
  const legend = special.filter((a) => a.tier === 'leyenda').pop()
  if (legend) return legend.id
  const plat = special.filter((a) => a.tier === 'platino' && (a.id.endsWith(month) || a.id.endsWith(prev))).pop()
  if (plat) return plat.id
  let best = 1, week = weekOf()
  for (const w of badgeWeeks(days)) {
    const d = weekDays(days, w)
    if (!d.length || monthOf(d[d.length - 1]) !== month) continue
    const n = weekCount(days, w)
    if (n > best) { best = n; week = w }
  }
  return `${week}/${best}`
}

/** Las leyendas de regalo, una por animal del zodiaco */
export const giftLegends = (gifts: string[]) => (gifts.includes(LEGENDS_GIFT) ? ZODIAC.map((z) => `leyenda/regalo-${z.file}`) : [])

/* ---------- dibujos y nombres ---------- */
/** Lo que toca en esa fecha o, si aún no se ha añadido, lo último que hubo antes. */
const setFor = <T extends { id: string }>(sets: T[], id: string) => sets.filter((s) => s.id <= id).pop() ?? sets[0]
const split = (s: string) => { const [jp, es] = s.split('|'); return { jp, es } }

/** Animal del año; en Japón cambia el 1 de enero. */
export const zodiacOf = (day: string) => ZODIAC[(((+day.slice(0, 4) - 2020) % 12) + 12) % 12]

export function weekTheme(week: string) {
  const set = setFor(BADGE_WEEKS, week)
  return { ...split(set.theme), promo: set.promo }
}

export interface BadgeInfo { id: string; tier: Tier; ring: string; img: string; jp: string; es: string; /** Qué badge es: «badge 3 de 7» */ label: string }

export function badgeInfo(id: string): BadgeInfo | undefined {
  const [group, x] = id.split('/')
  if (group === 'platino') {
    const set = setFor(BADGE_MONTHS, x)
    return { id, tier: 'platino', ring: './badges/platino.webp', img: `./badges/platino/${set.id}.webp`, ...split(set.name), label: monthName(x) }
  }
  if (group === 'leyenda') {
    const gift = ZODIAC.find((a) => x === `regalo-${a.file}`)
    const z = gift ?? zodiacOf(x)
    return { id, tier: 'leyenda', ring: `./badges/leyenda/${z.file}.webp`, img: './badges/leyenda.webp', ...split(LEGEND_NAME), label: gift ? z.es : `${z.es} (${x.slice(0, 4)})` }
  }
  const n = +x
  if (group === LEGACY_MONTH && LEGACY_NAMES[n - 1]) {
    return { id, tier: 'madera', ring: `./badges/madera-${n}.webp`, img: `./badges/${group}/0${n}.webp`, ...split(LEGACY_NAMES[n - 1]), label: `badge ${n}` }
  }
  if (!/^\d{4}-\d\d-\d\d$/.test(group) || !WEEK_RINGS[n - 1]) return
  const set = setFor(BADGE_WEEKS, group)
  const [tier, level] = WEEK_RINGS[n - 1]
  return { id, tier, ring: `./badges/${tier}-${level}.webp`, img: `./badges/${set.id}/${n}.webp`, ...split(set.names[n - 1]), label: n === DIAMOND ? 'semana perfecta' : `badge ${n} de 7` }
}
