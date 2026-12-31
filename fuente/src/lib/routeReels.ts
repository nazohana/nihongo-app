/** «En ruta», en los Reels: solo preguntas de la carta de la Ruta que toca. Lo respondido se apunta en el test de esa carta (lib/cardProgress.ts), así que en la Ruta sigue por donde se dejó aquí, y al revés. */
import { topicsOf } from '../data/topics'
import { cardLeft } from './cardProgress'
import type { Pill } from './pill'
import { toPill } from './pillTests'
import { testOf, type Step } from './route'
import type { Activity } from './types'

export type ReelsMode = 'ruta' | 'libre'
const KEY = 'nihongo-reels-modo'
/** La pestaña de los Reels que se dejó abierta. En este dispositivo */
export const reelsMode = (): ReelsMode => { try { return localStorage.getItem(KEY) === 'ruta' ? 'ruta' : 'libre' } catch { return 'libre' } }
export const saveReelsMode = (mode: ReelsMode) => { try { localStorage.setItem(KEY, mode) } catch { /* sin espacio: se abre en Libre */ } }

const sectionOf = ({ topic, kind }: Step) => `Ruta ${topicsOf('N5').findIndex((t) => t.id === topic.id) + 1} · ${{ vocab: 'Vocabulario', grammar: 'Gramática', test: 'Test final', gift: '', torii: '' }[kind]}`
const keyOf = (p: Pill) => [p.title, p.prompt, p.speak, p.images?.join(), p.game?.label].join('|')

/** Tests que se preparan como mucho para encontrar una pregunta que no haya salido */
const TRIES = 6
/** Va dando preguntas de una carta: primero las que quedan en su test y, como al pasar de largo hacen falta más, otras iguales. Las que no caben en un reel (escribir, ordenar, conversaciones…) se quedan para la Ruta, o las sustituye la que se responde aquí. */
export function cardPills(step: Step): () => Pill | undefined {
  const script = sectionOf(step), seen = new Set<string>()
  let queue: Pill[] = []
  const add = (list: Activity[]) => {
    for (const a of list) {
      const p = toPill(a, script), key = p && keyOf(p)
      if (!p || seen.has(key!)) continue
      seen.add(key!)
      queue.push(p)
    }
  }
  add(cardLeft(step))
  return () => {
    for (let i = 0; !queue.length && i < TRIES; i++) {
      // Ya han salido todas: vuelven a empezar
      if (i === TRIES - 2) seen.clear()
      add(testOf(step).activities)
    }
    return queue.shift()
  }
}
