/**
 * Cuidado del espíritu que se lleva de foto. Los demás están en reposo: ni comen ni pasan hambre.
 * Practicar lo alimenta ese día. Un día sin practicar se come una ración guardada; si no hay, pasa un día de hambre. Un mal examen también lo deja con un día de hambre.
 * Se le quita un día de hambre con cada día de práctica y con cada ración; el yakiniku se lo quita todo. Nunca se muere ni se pierde: solo cambia de ánimo.
 * Nada de esto se guarda aparte: sale de los días, los exámenes y State.pearls, así que se sincroniza solo. Claves:
 *   espiritu/<at>/<id de foto>   desde cuándo acompaña ese espíritu («gato», el de la app); la primera es también desde cuándo hay que cuidarlos; siempre 0 perlas
 *   compra/comida/<id>/<at>      comida comprada (FOODS)
 */
import { useMemo } from 'react'
import { BADGE_WEEKS } from '../data/badges'
import { FOODS, type Food } from '../data/shop'
import { AVATAR_ART, moodImg, YOKAI, type Mood, type SpiritArt, type SpiritKind } from '../data/spirits'
import { addDays } from './badges'
import { getState, notifyTestRecorded, spiritKey, SPIRIT_KEY, studyDay, update, useStore, type State } from './store'
import { useToday } from './today'

export interface Spirit { kind: SpiritKind; art?: SpiritArt }
/** Qué espíritu es una foto. Las leyendas y los dibujos que ya no se ganan no lo son: están siempre en reposo. */
export function spiritOf(photo = ''): Spirit | undefined {
  if (!photo) return { kind: 'kami' } // el gato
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
/** Días que dura muy contento tras el yakiniku, sin pasar hambre */
export const FEAST_DAYS = 3

const FOOD = 'compra/comida/'
export const foodKey = (id: string, at = Date.now()) => `${FOOD}${id}/${at}`
/** La que come ese espíritu, de la más barata a la más cara */
export const foodsFor = (kind: SpiritKind): Food[] => FOODS.filter((f) => !f.kind || f.kind === kind)

type Source = Pick<State, 'days' | 'exams' | 'pearls' | 'photo'>
export interface Care extends Spirit { mood: Mood; /** Días de hambre */ hunger: number; /** Raciones guardadas de su comida, en días */ stock: number; /** Está triste por un examen de hoy */ exam: boolean }

/** Cómo está el espíritu que se lleva. Sin valor si está en reposo (una leyenda). */
export function careOf(s: Source, today = studyDay()): Care | undefined {
  const photo = s.photo || ''
  const me = spiritOf(photo)
  if (!me) return
  const studied = new Set(s.days)
  const day = (at: number) => studyDay(new Date(at))
  const log = Object.keys(s.pearls).filter((k) => k.startsWith(SPIRIT_KEY)).map((k) => { const [, at, ...id] = k.split('/'); return { at: +at, id: id.join('/').replace(/^gato$/, '') } }).sort((a, b) => a.at - b.at)
  const hunger = new Map<string, number>()
  const stock = { kami: 0, yokai: 0 }
  let feast = '', exam = false
  if (log.length) {
    const first = day(log[0].at)
    const with_ = (at: number) => log.filter((l) => l.at <= at).pop()?.id ?? log[0].id
    const foods = Object.keys(s.pearls).filter((k) => k.startsWith(FOOD)).map((k) => { const [id, at] = k.slice(FOOD.length).split('/'); return { food: FOODS.find((f) => f.id === id), at: +at, day: day(+at) } }).sort((a, b) => a.at - b.at)
    const bad = s.exams.filter((e) => e.pct < BAD_EXAM && e.at >= log[0].at).map((e) => ({ at: e.at, day: day(e.at) }))
    const add = (id: string, n: number) => hunger.set(id, Math.min(HUNGER_MAX, Math.max(0, (hunger.get(id) ?? 0) + n)))
    for (let d = first; d <= today; d = addDays(d, 1)) {
      const who = d === today ? photo : log.filter((l) => day(l.at) <= d).pop()!.id
      const kind = spiritOf(who)?.kind
      if (kind && studied.has(d)) add(who, -1)
      const events = [...bad.filter((b) => b.day === d).map((b) => ({ ...b, food: undefined })), ...foods.filter((f) => f.day === d)].sort((a, b) => a.at - b.at)
      exam = false
      for (const { at, food } of events) {
        const id = with_(at)
        if (!spiritOf(id)) continue
        if (!food) { add(id, 1); exam ||= id === photo }
        else if (food.kind) stock[food.kind] += food.days
        else { hunger.set(id, 0); if (id === photo) feast = addDays(d, FEAST_DAYS - 1) }
      }
      if (!kind) continue
      // El de hoy todavía no ha terminado: hay tiempo de practicar
      if (d < today && d > first && !studied.has(d) && !(who === photo && d <= feast)) add(who, 1)
      const eaten = Math.min(stock[kind], hunger.get(who) ?? 0)
      if (eaten) { stock[kind] -= eaten; add(who, -eaten) }
    }
  }
  const left = hunger.get(photo) ?? 0
  return { ...me, hunger: left, stock: stock[me.kind], exam: exam && left > 0, mood: left ? 'triste' : studied.has(today) || feast >= today ? 'feliz' : 'contento' }
}
export function useCare() {
  const today = useToday()
  const days = useStore((s) => s.days), exams = useStore((s) => s.exams), pearls = useStore((s) => s.pearls), photo = useStore((s) => s.photo)
  return useMemo(() => careOf({ days, exams, pearls, photo }, today), [days, exams, pearls, photo, today])
}

/** Empieza a contar desde el primer día de estudio: nadie estrena esto con un espíritu hambriento */
export function startCare() {
  const s = getState()
  if (!s.days.length || Object.keys(s.pearls).some((k) => k.startsWith(SPIRIT_KEY))) return
  update((x) => { x.pearls[spiritKey(x.photo)] = 0 })
  queueMicrotask(notifyTestRecorded)
}

/** Cómo quedaría al darle esa comida */
export const careAfter = (s: Source, id: string, today = studyDay()) => careOf({ ...s, pearls: { ...s.pearls, [foodKey(id)]: 0 } }, today)
export const foodImg = (id: string) => `./spirits/comida/${id}.webp`

/** Su cara con ese ánimo, si tiene dibujos propios */
export const faceImg = (photo: string | undefined, mood: Mood) => { const art = spiritOf(photo)?.art; return art && moodImg(art, mood) }
