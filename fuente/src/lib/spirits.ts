/**
 * Cuidado de los espíritus. El estado es uno para todos: el hambre, la comida guardada y el ánimo pasan a quien se elija de foto, así que cambiar ni cura ni empeora. Con una leyenda de foto, que no come, los días sin practicar no dan hambre.
 * En cuanto se practica, se le pasa toda el hambre; con más días seguidos mejora: contento, muy contento (GOOD_STREAK) y entusiasmado (GREAT_STREAK). Cada día seguido sin practicar se come una ración guardada; si no hay, pasa un día de hambre más y pone peor cara.
 * Un mal examen lo deja tocado solo ese día, o hasta que coma. Cada ración quita un día de hambre. Dársela también lo pone muy contento ese día, aunque no se practique. Nunca se muere ni se pierde: solo cambia de ánimo.
 * Nada de esto se guarda aparte: sale de los días, los exámenes y State.pearls, así que se sincroniza solo. Claves:
 *   espiritu/<at>/<id de foto>   desde cuándo acompaña ese espíritu («gato», el de la app); la primera es también desde cuándo hay que cuidarlos; siempre 0 perlas
 *   compra/comida/<id>/<at>      comida comprada (FOODS)
 */
import { useMemo } from 'react'
import { BADGE_WEEKS } from '../data/badges'
import { FOODS } from '../data/shop'
import { AVATAR_ART, YOKAI, type Mood, type SpiritArt, type SpiritKind } from '../data/spirits'
import { addDays } from './badges'
import { doneOf, type Done } from './pearls'
import { getState, notifyTestRecorded, spiritKey, SPIRIT_KEY, streakDays, studyDay, update, useStore, type State } from './store'
import { useToday } from './today'

export interface Spirit { kind: SpiritKind; art?: SpiritArt }
/** Qué espíritu es una foto. Las leyendas y los dibujos que ya no se ganan no lo son: están siempre en reposo. */
export function spiritOf(photo = ''): Spirit | undefined {
  if (!photo) return { kind: 'kami', art: 'neko' } // el gato
  const [group, id] = photo.split('/')
  if (group === 'tienda' || group === 'nivel') return { kind: YOKAI.has(id) ? 'yokai' : 'kami', art: AVATAR_ART[id] }
  if (id !== '8') return
  const week = BADGE_WEEKS.filter((w) => w.id <= group).pop()
  return week && { kind: week.kind, art: week.art }
}
export const kindName = (kind: SpiritKind) => (kind === 'kami' ? 'Kami' : 'Yokai')
/** Hambre que puede acumular, en días: así siempre se puede recuperar en poco tiempo */
export const HUNGER_MAX = 10
/** Un examen con menos aciertos que estos lo deja triste */
export const BAD_EXAM = 50

/** Días seguidos con los que pasa de contento a muy contento */
export const GOOD_STREAK = 3
/** Días seguidos con los que se entusiasma */
export const GREAT_STREAK = 7
/** Con tantas rachas cortadas en los últimos días, no se fía */
const BREAKS = { times: 3, days: 21 }
/** Veces que se ha cortado la racha hace poco */
function recentBreaks({ days, saved }: Done, today: string) {
  const all = new Set(days)
  let n = 0, alive = false
  for (let d = addDays(today, -BREAKS.days); d < today; d = addDays(d, 1)) {
    if (all.has(d)) alive = true
    else if (alive && !saved.has(d)) { n++; alive = false }
  }
  return n
}
/** Su ánimo: primero cuenta el hambre y el mal examen de hoy, y después si se practica y cómo va la racha */
function moodOf({ hunger, exam, fed, studied, streak, breaks }: { hunger: number; exam: boolean; /** Se le ha dado de comer hoy */ fed: boolean; /** Se ha practicado hoy */ studied: boolean; streak: number; breaks: number }): Mood {
  if (hunger) return hunger >= 7 ? 'desmayado' : hunger >= 4 ? 'enfermo' : exam ? 'tocado' : hunger >= 2 ? 'triste' : 'hambre'
  if (studied && streak >= GREAT_STREAK) return 'flipando'
  if (studied && streak < GOOD_STREAK && !fed) return 'contento'
  return studied || fed ? 'feliz' : breaks >= BREAKS.times ? 'receloso' : 'contento'
}

export const FOOD = 'compra/comida/'
export const foodKey = (id: string, at = Date.now()) => `${FOOD}${id}/${at}`

type Source = Pick<State, 'days' | 'exams' | 'pearls' | 'photo'>
export interface Care extends Spirit { mood: Mood; /** Días de hambre */ hunger: number; /** Raciones guardadas: una por día */ stock: number; /** Días seguidos */ streak: number; /** Se ha practicado hoy */ studied: boolean }

/** El estado que comparten todos los espíritus, sea quien sea el que acompaña */
function stateOf(s: Source, today: string): Omit<Care, keyof Spirit> {
  const photo = s.photo || ''
  const practiced = new Set(s.days)
  const day = (at: number) => studyDay(new Date(at))
  const log = Object.keys(s.pearls).filter((k) => k.startsWith(SPIRIT_KEY)).map((k) => { const [, at, ...id] = k.split('/'); return { at: +at, id: id.join('/').replace(/^gato$/, '') } }).sort((a, b) => a.at - b.at)
  let hunger = 0, stock = 0, fed = false, exam = false
  if (log.length) {
    const first = day(log[0].at)
    const with_ = (at: number) => log.filter((l) => l.at <= at).pop()?.id ?? log[0].id
    const foods = Object.keys(s.pearls).filter((k) => k.startsWith(FOOD)).map((k) => { const [id, at] = k.slice(FOOD.length).split('/'); return { food: FOODS.some((f) => f.id === id), at: +at, day: day(+at) } }).filter((f) => f.food).sort((a, b) => a.at - b.at)
    const bad = s.exams.filter((e) => e.pct < BAD_EXAM && e.at >= log[0].at).map((e) => ({ at: e.at, day: day(e.at) }))
    const add = (n: number) => { hunger = Math.min(HUNGER_MAX, Math.max(0, hunger + n)) }
    for (let d = first; d <= today; d = addDays(d, 1)) {
      // Si ese día le acompañó alguno que come, aunque luego pasara a una leyenda, el día cuenta
      const who = [log.filter((l) => day(l.at) < d).pop()?.id, ...log.filter((l) => day(l.at) === d).map((l) => l.id), ...(d === today ? [photo] : [])]
      const eats = who.some((id) => id !== undefined && spiritOf(id))
      // Practicar cura todo, también con una leyenda de foto. Al acabar ese día se olvida además el mal examen.
      if (practiced.has(d) || practiced.has(addDays(d, -1))) hunger = 0
      const events = [...bad.filter((b) => b.day === d).map((b) => ({ ...b, food: false })), ...foods.filter((f) => f.day === d)].sort((a, b) => a.at - b.at)
      fed = exam = false
      for (const { at, food } of events) {
        if (!spiritOf(with_(at))) continue
        if (!food) { hunger = Math.max(1, hunger); exam = true }
        else { stock++; fed = true }
      }
      if (!eats) continue
      // El de hoy todavía no ha terminado: hay tiempo de practicar
      if (d < today && d > first && !practiced.has(d)) add(1)
      const eaten = Math.min(stock, hunger)
      stock -= eaten; add(-eaten)
    }
  }
  const studied = practiced.has(today), done = doneOf(s), streak = streakDays(done.days, done.saved, new Date(`${today}T12:00`))
  return { hunger, stock, streak, studied, mood: moodOf({ hunger, exam, fed, studied, streak, breaks: recentBreaks(done, today) }) }
}

/** Cómo está el espíritu que se lleva. Sin valor si no come (una leyenda). */
export function careOf(s: Source, today = studyDay()): Care | undefined {
  const me = spiritOf(s.photo)
  return me && { ...me, ...stateOf(s, today) }
}
function useSource() {
  const today = useToday()
  const days = useStore((s) => s.days), exams = useStore((s) => s.exams), pearls = useStore((s) => s.pearls), photo = useStore((s) => s.photo)
  return useMemo(() => ({ s: { days, exams, pearls, photo }, today }), [days, exams, pearls, photo, today])
}
export function useCare() {
  const { s, today } = useSource()
  return useMemo(() => careOf(s, today), [s, today])
}
/** El ánimo común, para enseñar con él a cualquier espíritu que se tenga; también con una leyenda de foto */
export function useMood() {
  const { s, today } = useSource()
  return useMemo(() => stateOf(s, today).mood, [s, today])
}

/** Empieza a contar desde el primer día de estudio: nadie estrena esto con un espíritu hambriento */
export function startCare() {
  const s = getState()
  const last = Object.keys(s.pearls).filter((k) => k.startsWith(SPIRIT_KEY)).sort((a, b) => +a.split('/')[1] - +b.split('/')[1]).pop()
  // También si llevaba una leyenda regalada, que ya no está: desde ahora le acompaña el gato
  if (!s.days.length || (last && (s.photo || !last.includes('/leyenda/regalo-')))) return
  update((x) => { x.pearls[spiritKey(x.photo)] = 0 })
  queueMicrotask(notifyTestRecorded)
}

/** Cómo quedaría al darle esa comida */
export const careAfter = (s: Source, id: string, today = studyDay()) => careOf({ ...s, pearls: { ...s.pearls, [foodKey(id)]: 0 } }, today)
export const foodImg = (id: string) => `./spirits/comida/${id}.webp`

