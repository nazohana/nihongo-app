/** «En ruta», en los Reels: solo preguntas de la carta de la Ruta que toca. Lo respondido se apunta en el test de esa carta (lib/cardProgress.ts), así que en la Ruta sigue por donde se dejó aquí, y al revés. */
import { ZONES } from '../data/route'
import { kanaOf } from '../data/kanaRoute'
import { topicsOf } from '../data/topics'
import { TOPIC_WORDS } from '../data/vocab'
import { cardLeft, cardNow, cardRefs, inCard } from './cardProgress'
import { DRILLS, drills, makeDrill } from './drills'
import { Asked, SUB_BY_ITEM } from './engine'
import { gameSub } from './games'
import { letterName } from './letters'
import type { Pill } from './pill'
import { toPill } from './pillTests'
import { conjTargets } from './practice'
import { allDone, nextIn, pointNow, stepNow, stepsOf, testOf, zonesPassed, type Step } from './route'
import { refKey, type State } from './store'
import { stepTheories, type Theory } from './theory'
import { hardness } from './traps'
import type { Activity } from './types'

export type ReelsMode = 'ruta' | 'libre'
const KEY = 'nihongo-reels-modo'
/** La pestaña de los Reels que se dejó abierta en este dispositivo; la primera vez, «En ruta» */
export const reelsMode = (): ReelsMode => { try { return localStorage.getItem(KEY) === 'libre' ? 'libre' : 'ruta' } catch { return 'ruta' } }
export const saveReelsMode = (mode: ReelsMode) => { try { localStorage.setItem(KEY, mode) } catch { /* sin espacio: se abre en «En ruta» */ } }
/** Ya se ha explicado, en este dispositivo, qué son sus dos pestañas */
const TIP = 'nihongo-reels-globo'
export const tipSeen = () => { try { return !!localStorage.getItem(TIP) } catch { return true } }
export const saveTip = () => { try { localStorage.setItem(TIP, '1') } catch { /* no sale */ } }

export const zoneName = ({ topic }: Pick<Step, 'topic'>) => ZONES.find((z) => z.topic === topic.id)!.name
/** Encima del título: la zona y qué parte es, «Nikkō · Vocabulario» */
const sectionOf = ({ topic, kind }: Step) => `${zoneName({ topic })} · ${{ vocab: 'Vocabulario', grammar: 'Gramática', kana: topic.title, test: 'Test final', gift: '', torii: '' }[kind]}`
const keyOf = (p: Pill) => [p.chat?.refs[0].id, p.title, p.prompt, p.speak, p.images?.join(), p.game?.label].join('|')

/** Da la siguiente. `after`: una ficha de teoría de la carta que no esté en `used`, con las preguntas que van detrás y practican lo que explica */
export type CardPills = (() => Pill | undefined) & { after: (used: Theory[]) => { note: Theory; pills: Pill[] } | undefined }
/** Tests que se preparan como mucho para encontrar una pregunta que no haya salido */
const TRIES = 6
/** Va dando preguntas de una carta: primero las que quedan en su test y, como al pasar de largo hacen falta más, otras iguales. Las que no caben en un reel (escribir, ordenar, conversaciones…) se quedan para la Ruta, o las sustituye la que se responde aquí. `anew`: ha cambiado la dificultad, así que las que quedaban en el test no valen y se hacen otras */
export function cardPills(step: Step, anew = false): CardPills {
  const script = sectionOf(step), seen = new Set<string>()
  let queue: Pill[] = []
  /** Las que ya se han dado, para no volver a sus frases detrás de una ficha */
  const given: Activity[] = []
  const pillOf = (a: Activity) => { const letter = letterName(a); return toPill(a, letter ? script.replace(/[^·]*$/, ` ${letter}`) : script) }
  const add = (list: Activity[]) => {
    for (const a of list) {
      const p = pillOf(a), key = p && keyOf(p)
      if (!p || seen.has(key!)) continue
      seen.add(key!)
      queue.push(p)
    }
  }
  if (!anew) add(cardLeft(step))
  const next = () => {
    for (let i = 0; !queue.length && i < TRIES; i++) {
      // Ya han salido todas: vuelven a empezar
      if (i === TRIES - 2) seen.clear()
      add(testOf(step).activities)
    }
    const p = queue.shift()
    if (p?.act) given.push(p.act)
    return p
  }
  /** Primero las que ya esperaban en el test; las demás se hacen */
  const after: CardPills['after'] = (used) => {
    for (const note of stepTheories(step.id, used)) {
      const pills = queue.filter((p) => p.act && drills(note, p.act, step.id)).slice(0, DRILLS), asked = new Asked()
      for (const a of [...cardLeft(step), ...given]) asked.add(a)
      while (pills.length < DRILLS) {
        const a = makeDrill(note, step.id, asked, false, (x) => { const p = pillOf(x); return !!p && !seen.has(keyOf(p)) })
        if (!a) break
        pills.push(pillOf(a)!)
      }
      if (pills.length < DRILLS) continue
      queue = queue.filter((p) => !pills.includes(p))
      for (const p of pills) { seen.add(keyOf(p)); given.push(p.act!) }
      return { note, pills }
    }
  }
  return Object.assign(next, { after })
}

/** Qué parte de los reels de «Libre» prueban la Ruta, en cada paso de dificultad */
const TRIAL = [0, 1 / 4, 2 / 5]
/** Cuando parece fácil (lib/difficulty.ts), «Libre» saca también preguntas de lo que aún no se ha estudiado: la carta que toca y, al completarla, la siguiente, aunque su zona siga cerrada por nivel. Se apuntan en su test, así que se completa y se avanza como en «En ruta». Con `always`, sin sortear si toca */
export function trialStep(s: State, always = false): Step | undefined {
  const share = TRIAL[hardness()] ?? 0
  if (!share || allDone(s) || (!always && Math.random() >= share)) return
  const topic = topicsOf('N5')[zonesPassed(s)]
  const step = stepNow(s) ?? (topic && nextIn(stepsOf(topic, ZONES.find((z) => z.topic === topic.id)!), s.completed))
  // Respondida entera, falta ver su resultado: eso se hace en «En ruta»
  const { done, total } = step ? cardNow(step) : { done: 0, total: 0 }
  return done < total ? step : undefined
}

/** ¿Esta pregunta es de lo que se practica en esa carta? De una lección, sus frases y formas; de cualquiera, las palabras de su tema, que salen en todos sus tests */
function isOf(step: Step, a: Activity): boolean {
  const { topic, sub } = step, subs = (sub ? [sub] : topic.subtopics).map((s) => s.id)
  const words = new Set(TOPIC_WORDS[topic.id]?.map((w) => w.id)), left = cardRefs(step)
  return a.refs.some((r) => left.has(refKey(r))
    || (r.src === 'kana' && subs.some((id) => kanaOf(id).includes(r.id)))
    || (r.src === 'vocab' && words.has(r.id))
    || (r.src === 'grammar' && subs.includes(SUB_BY_ITEM.get(r.id)?.id ?? ''))
    || (r.src === 'conj' && subs.some((id) => conjTargets(id).some((t) => t.form === r.form)))
    || (r.src === 'scene' && subs.includes(gameSub(r.id) ?? '')))
}
/** La carta que toca, si lo respondido en «Libre» es de ella: se le apunta igual que en «En ruta». Una pregunta que ya tiene respondida no cuenta otra vez */
export function cardFor(s: State, pill: Pill): Step | undefined {
  const a = pill.act ?? pill.from, step = a && pointNow(s)
  if (!step || step.kind === 'gift' || !isOf(step, a) || inCard(step, a)) return
  const { done, total } = cardNow(step)
  return done < total ? step : undefined
}
