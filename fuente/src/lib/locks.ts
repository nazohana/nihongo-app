/**
 * Lecciones a las que aún no se ha llegado. En la Ruta se avanza de una en una: la que toca, lo ya hecho y las rutas superadas están abiertas; las demás se pueden desbloquear sueltas con perlas.
 * El test final de cada ruta no se bloquea: se puede ir directamente a él.
 */
import { PRICES } from '../data/shop'
import { topicsOf } from '../data/topics'
import { lessonKey, visibleTopics } from './modules'
import { askBuy } from './pearls'
import { currentTopic, isDone, pointNow, zonesPassed } from './route'
import type { State } from './store'
import { unfinishedOf } from './unfinished'

/** Las lecciones bloqueadas y lo que cuesta cada una: menos si es de la ruta en la que se está */
export function lessonPrices(s: State): Map<string, number> {
  const out = new Map<string, number>(), tried = new Set(s.tests.map((x) => x.scope))
  const n5 = topicsOf('N5'), open = visibleTopics(s, 'N5'), here = currentTopic(s), next = pointNow(s)
  const shut = (topics: typeof n5) => topics.forEach((t) => t.subtopics.forEach(({ id }) => {
    // Lo empezado alguna vez no se cierra, aunque no se aprobara
    if (id !== next?.id && !(id in s.completed) && !tried.has(id) && !(lessonKey(id) in s.pearls) && !unfinishedOf(id)) out.set(id, t === here ? PRICES.lessonHere : PRICES.lesson)
  }))
  // Con el N4 abierto, el N5 ya está superado
  if (!s.unlocked.N4) shut(n5.filter((t, i) => !isDone(s.completed, t.id) && !(open.includes(t) && i < Math.max(zonesPassed(s), here ? n5.indexOf(here) : 0))))
  const openN4 = s.unlocked.N4 ? visibleTopics(s, 'N4') : []
  shut(topicsOf('N4').filter((t) => !openN4.includes(t)))
  return out
}

/** Pregunta si se compra esa lección. `go`: lo que pasa al comprarla */
export const askLesson = ({ id, title, img, price }: { id: string; title: string; img: string; price: number }, go: () => void) => askBuy({
  lesson: true, key: lessonKey(id), price, img, title, thanks: '',
  text: 'Será tuya para siempre y podrás repetirla cuando quieras. El resto de la ruta se abre paso a paso.', go: { label: 'Desbloquear', run: go },
})
