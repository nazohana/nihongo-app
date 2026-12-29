/** La ruta del N5 (views/Route.tsx): los puntos de cada zona, cuál toca y por dónde pasa el camino. Qué zonas están abiertas lo decide lib/modules.ts. */
import type { QuizSpec } from '../components/Quiz'
import { FLOOR, fromOf, giftOf, stepOf, TO, ZONES, type Point, type Zone, WIDE } from '../data/route'
import { topicsOf } from '../data/topics'
import { appExam, hasContent, inTurn, isLearned, subTest, topicTest } from './lesson'
import { levelTopics, omamoriPair, visibleTopics } from './modules'
import type { State } from './store'
import { isTorii, TORII_PCT, toriiId, toriiTest, toriiTopics } from './torii'
import type { Subtopic, Topic } from './types'
import { resume, unfinishedOf } from './unfinished'

export interface Step { /** Con lo que se guarda su nota */ id: string; kind: 'vocab' | 'grammar' | 'test' | 'gift' | 'torii'; name: string; topic: Topic; sub?: Subtopic }

export function stepsOf(topic: Topic, zone: Zone): Step[] {
  let n = 0
  return [
    ...topic.subtopics.filter(hasContent).map((sub): Step => (sub.words
      ? { id: sub.id, kind: 'vocab', name: 'Vocabulario', topic, sub }
      : { id: sub.id, kind: 'grammar', name: zone.steps[n++] ?? sub.title, topic, sub })),
    { id: topic.id, kind: 'test', name: 'Test final', topic },
  ]
}

/** El torii de una zona: el test de todo lo estudiado hasta ella */
export function toriiIn(topic: Topic): Step {
  const id = toriiId(topic), n = toriiTopics(id).length
  return { id, kind: 'torii', name: n > 1 ? `Practica los ${n} temas` : 'Practica 1 tema', topic }
}

/** El omamori que hay cada dos zonas, tras el test final de la segunda: un punto más del camino, que hay que abrir para seguir. Su id es con el que se guarda en State.pearls */
export const giftAfter = (topic: Topic): Step | undefined => (omamoriPair(topic) ? { id: `tema/${topic.id}`, kind: 'gift', name: 'Omamori', topic } : undefined)
export const isOpen = (s: State, gift: Step) => gift.id in s.pearls
/** Se puede abrir: el test final de su zona está aprobado y aún no se ha abierto. Vale aunque ya se haya pasado de largo */
export const canOpen = (s: State, gift: Step) => isDone(s.completed, gift.topic.id) && !isOpen(s, gift)

type Marks = State['completed']
export const isDone = (completed: Marks, id: string) => (isTorii(id) ? (completed[id] ?? 0) >= TORII_PCT : isLearned(completed, id))
/** El punto que toca en una zona: el primero sin aprobar. Con el test aprobado, la zona está superada aunque quede alguno. */
export const nextIn = (steps: Step[], completed: Marks) => (isDone(completed, steps[steps.length - 1].id) ? undefined : steps.find((s) => !isDone(completed, s.id)))
/** Hasta dónde llega el camino recorrido: el número de puntos seguidos */
export const reached = (steps: Step[], completed: Marks) => { const next = nextIn(steps, completed); return next ? steps.indexOf(next) : steps.length }

/** Aprobar el Test JLPT N5 da la Ruta por superada entera */
export const allDone = (s: State) => s.exams.some((e) => e.level === 'N5' && e.mode === 'jlpt' && e.pass)
/** La zona en la que se está: la primera abierta sin superar tras la última superada, o una de las saltadas si no queda otra. Con el Test JLPT N5 aprobado, ninguna: la ruta está superada entera */
export const currentTopic = (s: State) => (allDone(s) ? undefined : inTurn(visibleTopics(s, 'N5'), s.completed).find((t) => !isDone(s.completed, t.id)))
/** Hasta qué zona se ha llegado: el número de la última superada, contando desde 1 */
export const zonesPassed = (s: State) => topicsOf('N5').findLastIndex((t) => isDone(s.completed, t.id)) + 1
/** La lección que toca */
export function stepNow(s: State): Step | undefined {
  const topic = currentTopic(s)
  return topic && nextIn(stepsOf(topic, ZONES.find((z) => z.topic === topic.id)!), s.completed)
}
/** Cuántos puestos de la Ruta (lecciones y tests finales) quedan por detrás de donde se está, contando enteras las zonas hasta la última superada */
export function placesDone(s: State): number {
  const zones = topicsOf('N5').map((t) => stepsOf(t, ZONES.find((z) => z.topic === t.id)!)), at = allDone(s) ? zones.length : zonesPassed(s)
  return zones.slice(0, at).reduce((n, l) => n + l.length, zones[at] ? reached(zones[at], s.completed) : 0)
}
/** Lo que toca en el camino: el omamori sin abrir que hay antes de la zona en la que se está o, si no, la lección. No cierra el paso a quien ya había empezado esa zona */
export function pointNow(s: State): Step | undefined {
  const n5 = topicsOf('N5'), here = currentTopic(s), before = allDone(s) ? undefined : n5[zonesPassed(s) - 1]
  const gift = before && giftAfter(before), begun = here && n5.indexOf(here) >= zonesPassed(s) && (Object.keys(s.completed).some((id) => id.startsWith(here.id)) || s.tests.some((x) => x.scope?.startsWith(here.id)))
  return gift && !begun && canOpen(s, gift) ? gift : stepNow(s)
}
/** Su nombre, en una frase */
export const lessonName = ({ name }: Step) => name.replace('…', '')
/** Las zonas a las que ya se ha llegado: las superadas y en la que se está. Con el Test JLPT N5 aprobado, todas */
export function discovered(s: State): number {
  const now = currentTopic(s), open = visibleTopics(s, 'N5')
  return allDone(s) ? topicsOf('N5').length : open.filter((t, i) => t === now || i < zonesPassed(s)).length
}
/** Nivel de experiencia con el que se abre una zona cerrada */
export const opensAt = (s: State, topic: string) => [...levelTopics(s)].find(([, t]) => t.id === topic)?.[0]

/** El test de un punto; si se dejó a medias, sigue por donde iba */
const fresh = ({ id, kind, name, sub, topic }: Step) => (kind === 'torii' ? toriiTest(id, name) : sub ? subTest(sub) : topicTest(topic))
/** No vale para el omamori, que no tiene test */
export const testOf = (step: Step): QuizSpec => { const left = unfinishedOf(step.id); return left ? resume(left) : fresh(step) }
/** Sin nada pendiente: práctica del N5 */
export const practice = (): QuizSpec => { const left = unfinishedOf('exam-N5'); return left ? resume(left) : appExam('N5') }

/** Tramos cortos entre punto y punto */
export const PER = 14
/** Curva suave que pasa por todos los puntos */
export function curve(road: Point[]): Point[] {
  const at = (i: number) => road[Math.max(0, Math.min(road.length - 1, i))]
  const out: Point[] = []
  for (let i = 0; i < road.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let k = 0; k < PER; k++) {
      const t = k / PER
      out.push([0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)) as Point)
    }
  }
  return [...out, road[road.length - 1]]
}

/** El camino de una zona, en el orden en que se recorre: del test de la anterior (o de donde empieza la Ruta) al suyo, que está ya en el puente del mapa de encima, `above` */
export function wayOf(zone: Zone, above: Zone, first: boolean): Point[] {
  const far = curve(above.road).filter(([, y]) => y >= fromOf(above)).map(([x, y]): Point => [x, y - stepOf(above)])
  // La primera llega hasta el borde de su mapa: ahí la sigue el dibujo de abajo del todo
  const line = [...far, ...curve(zone.road), ...(first ? [[WIDE / 2, zone.tall - FLOOR] as Point] : [])].sort((a, b) => b[1] - a[1])
  return line.filter(([, y]) => y <= (first ? zone.tall - FLOOR : fromOf(zone)))
}

/** Lo que se separa de más la primera carta del test de abajo, por su tejado: parte de un tramo. Del omamori, que no lleva, un poco menos */
const TEMPLE = .15
/** Lo que se apartan de la carta que toca, que es mayor, la de abajo y la de encima, que tiene su tejado debajo */
const UNDER = .07, OVER_ROOF = .14
/** Los `n` puntos de una zona, de abajo arriba y con el mismo hueco entre carta y carta. `now`: el que toca; -1, el que hay justo debajo de la zona */
export function spread(line: Point[], zone: Zone, n: number, gift: boolean, now?: number): Point[] {
  const from = gift ? giftOf(zone) : fromOf(zone)
  /** Distancia de cada uno al principio, en tramos */
  const at: number[] = []
  for (let k = 0; k < n; k++) at.push((at[k - 1] ?? (gift ? -.03 : TEMPLE)) + 1 + (k === now ? UNDER : k - 1 === now ? OVER_ROOF : 0))
  return at.map((h) => pointAt(line, from - ((from - TO) * h) / at[n - 1]))
}
/** El punto del camino que está a una altura */
export function pointAt(line: Point[], y: number): Point {
  const at = line.findIndex((p) => p[1] <= y + .001), i = at < 0 ? line.length - 1 : Math.max(1, at), [a, b] = [line[i - 1], line[i]]
  return [a[0] + (b[0] - a[0]) * Math.min(1, (y - a[1]) / (b[1] - a[1] || 1)), y]
}

/** Qué parte de una línea se ha recorrido al llegar a un punto suyo (de 0 a 1) */
export function partOf(line: Point[], to: Point): number {
  let near = 0, at = 0, total = 0, best = Infinity
  line.forEach((p, i) => {
    if (i) total += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1])
    const d = Math.hypot(p[0] - to[0], p[1] - to[1])
    if (d < best) { best = d; near = i; at = total }
  })
  return near ? at / total : 0
}
export const toPath = (line: Point[]) => `M${line.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}`
