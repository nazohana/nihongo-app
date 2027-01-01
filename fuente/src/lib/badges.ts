import { BADGE_MONTHS, BADGE_WEEKS, LEGACY_MONTH, LEGACY_NAMES, ZODIAC } from '../data/badges'
import { moodImg, type SpiritArt } from '../data/spirits'
import type { OmamoriColor } from './pearls'
import { studyDay } from './store'

/**
 * Badges: el de cada semana, por juntar las piezas de su piedra (lib/pearls.ts: piecesOf y weekBadges). Y los marcos de la foto: el del ranking y el de cada año.
 * Salen de lo guardado, así que no se guardan aparte. Su id (también el de la foto de perfil):
 *   2026-12-21/8          el de la semana que empieza ese lunes
 * Ya no se ganan, pero pueden seguir puestos de foto o comprados como avatar: 2026-12-21/1 a 7, 2026-12/3 y platino/2027-01.
 */
export type Tier = 'madera' | 'bronce' | 'oro' | 'diamante' | 'platino'

/** Marco de la foto de perfil según el puesto final (place) en el ranking del mes anterior. Solo hay premio para los tres primeros; el resto lleva el de bronce, que se llama básico. omamori: de qué color es el que se da con él. xp: la experiencia que se suma al recogerlo */
export const FRAMES: { tier: Tier; place?: number; omamori?: OmamoriColor; xp?: number; ring: string }[] = [
  { tier: 'bronce', ring: './badges/bronce-6.webp' },
  { tier: 'oro', place: 3, omamori: 'azul', xp: 150, ring: './badges/oro-6.webp' },
  { tier: 'diamante', place: 2, omamori: 'verde', xp: 300, ring: './badges/diamante-6.webp' },
  { tier: 'platino', place: 1, omamori: 'oro', xp: 500, ring: './badges/platino.webp' },
]
/** «marco de oro», pero «marco básico» */
export const frameName = (tier: Tier) => (tier === 'bronce' ? 'marco básico' : `marco de ${tier}`)
export const frameFor = (place?: number) => FRAMES.find((f) => place && f.place === place) ?? FRAMES[0]

/** Piezas de la piedra de cada semana: una por día de estudio */
export const PIECES = 4
/** Las semanas de antes del 21 de diciembre de 2026 eran de 5: así no cambia lo que ya se ganó o no */
export const piecesIn = (week: string) => (week < '2026-12-21' ? 5 : PIECES)
/** Número del dibujo del badge dentro de su semana (los otros siete son de cuando se ganaba uno al día) */
const ART = 8
export const weekBadge = (week: string) => `${week}/${ART}`

/** Días practicados, seguidos o no, que pide el marco de un año */
export const YEAR_DAYS = 60
/** Un marco puesto en la foto. Los de un año llevan su animal y tienen el hueco más pequeño que los del ranking */
export interface Frame { tier: Tier; ring: string; year?: string; hole?: number }
/** El de ese año (AAAA), en ese metal: lo crea scripts/marcos_anuales.py */
export const yearFrame = (year: string, tier: Tier = 'bronce'): Frame => ({ tier, year, hole: .52, ring: `./badges/anual/${zodiacOf(year).file}-${tier}.webp` })
/** «marco del año del caballo, de oro»; en bronce, sin decir el metal */
export const frameText = ({ tier, year }: Frame) => (year ? `marco del ${zodiacOf(year).es}${tier === 'bronce' ? '' : `, de ${tier}`}` : frameName(tier))

/* ---------- fechas (al mediodía, para que no falle el cambio de hora) ---------- */
const toDate = (day: string) => new Date(day + 'T12:00')
const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (day: string, n: number) => { const d = toDate(day); d.setDate(d.getDate() + n); return key(d) }

/** Lunes de la semana de ese día */
export const weekOf = (day = studyDay()) => addDays(day, -((toDate(day).getDay() + 6) % 7))
/** Mes anterior o siguiente (AAAA-MM) */
export const addMonths = (month: string, n: number) => { const d = toDate(month + '-01'); d.setMonth(d.getMonth() + n); return key(d).slice(0, 7) }
export const monthName = (month: string) => toDate(month + '-01').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
/** «diciembre» */
export const monthWord = (month: string) => toDate(month + '-01').toLocaleDateString('es-ES', { month: 'long' })
export const dayName = (day: string) => toDate(day).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })
export function weekName(week: string) {
  const end = addDays(week, 6)
  const from = toDate(week).toLocaleDateString('es-ES', week.slice(0, 7) === end.slice(0, 7) ? { day: 'numeric' } : { day: 'numeric', month: 'long' })
  return `Del ${from} al ${dayName(end)}`
}

/* ---------- lo ganado ---------- */
/** Días de la semana que están en la lista, en orden */
export function weekDays(days: string[], week: string) {
  const end = addDays(week, 6)
  return [...new Set(days)].filter((d) => d >= week && d <= end).sort()
}
type Done = { days: string[]; saved: ReadonlySet<string> }
/** Racha más larga entre dos fechas. Los días protegidos no suman, pero tampoco la cortan. */
function longest({ days, saved }: Done, first: string, last: string) {
  const set = new Set(days)
  const best = { n: 0, from: '', to: '' }
  let n = 0, from = ''
  for (let d = first; d <= last; d = addDays(d, 1)) {
    if (set.has(d)) {
      if (!n) from = d
      if (++n > best.n) Object.assign(best, { n, from, to: d })
    } else if (!saved.has(d)) n = 0
  }
  return best
}
/** La más larga dentro de un año (AAAA) o de un mes (AAAA-MM) */
export const bestStreak = (done: Done, period: string) => (period.length === 4 ? longest(done, `${period}-01-01`, `${period}-12-31`) : longest(done, `${period}-01`, `${period}-31`))
/** La más larga de siempre */
export const longestStreak = (done: Done) => { const d = [...done.days].sort(); return d.length ? longest(done, d[0], d[d.length - 1]).n : 0 }
/** Adherencia: qué parte de los últimos `span` días se ha estudiado, o de los que hay desde el primero si son menos. El de hoy solo cuenta cuando ya se ha estudiado. */
export const ADHERENCE_DAYS = 30
export function adherence(studied: string[], today: string, span = ADHERENCE_DAYS) {
  const set = new Set(studied)
  const first = [...set].sort()[0]
  let done = 0, total = 0
  for (let d = set.has(today) ? today : addDays(today, -1); first && d >= first && total < span; d = addDays(d, -1)) { total++; if (set.has(d)) done++ }
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 }
}
export const yearStreak = (done: Done, year: string) => bestStreak(done, year)
/** Días practicados en un año */
export const daysIn = (days: string[], year: string) => new Set(days.filter((d) => d.startsWith(`${year}-`))).size
/** Años ya terminados de los que se tiene el marco, del más reciente al más antiguo */
export const yearFrames = (days: string[], today = studyDay()) =>
  [...new Set(days.map((d) => d.slice(0, 4)))].sort().reverse().filter((y) => y < today.slice(0, 4) && daysIn(days, y) >= YEAR_DAYS)

/* ---------- dibujos y nombres ---------- */
/** Lo que toca en esa fecha o, si aún no se ha añadido, lo último que hubo antes. */
const setFor = <T extends { id: string }>(sets: T[], id: string) => sets.filter((s) => s.id <= id).pop() ?? sets[0]
const split = (s: string) => { const [jp, es] = s.split('|'); return { jp, es } }

/** Animal del año; en Japón cambia el 1 de enero. */
export const zodiacOf = (day: string) => ZODIAC[(((+day.slice(0, 4) - 2020) % 12) + 12) % 12]

/** Semana cuyo dibujo llevan los omamoris: una ya pasada, para no descubrir a quién guarda la piedra de esta */
export const omamoriWeek = (week: string) => { const all = BADGE_WEEKS.filter((w) => w.omamori); return (all.filter((w) => w.id < week).pop() ?? all[0]).id }

export function weekTheme(week: string) {
  const set = setFor(BADGE_WEEKS, week)
  return { ...split(set.theme), promo: set.promo, stone: set.stone, art: set.art, kind: set.kind, glow: set.glow }
}

export interface BadgeInfo { id: string; tier: Tier; /** Sin marco en los de la semana */ ring?: string; img: string; jp: string; es: string; /** Con dibujos propios */ art?: SpiritArt; /** De cuándo es */ label: string }

export function badgeInfo(id: string): BadgeInfo | undefined {
  const [group, x] = id.split('/')
  if (group === 'platino') {
    const set = setFor(BADGE_MONTHS, x)
    return { id, tier: 'platino', ring: './badges/platino.webp', img: `./badges/platino/${set.id}.webp`, ...split(set.name), label: monthName(x) }
  }
  const n = +x
  if (group === LEGACY_MONTH && LEGACY_NAMES[n - 1]) {
    return { id, tier: 'madera', img: `./badges/${group}/0${n}.webp`, ...split(LEGACY_NAMES[n - 1]), label: `espíritu ${n}` }
  }
  if (!/^\d{4}-\d\d-\d\d$/.test(group)) return
  const set = setFor(BADGE_WEEKS, group)
  if (!set.names[n]) return
  const art = n === ART ? set.art : undefined
  return { id, tier: 'diamante', img: art ? moodImg(art) : `./badges/${set.id}/${n}.webp`, art, ...split(set.names[n]), label: `semana ${weekName(group).toLowerCase()}` }
}
