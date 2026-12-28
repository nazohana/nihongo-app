/** La ruta del N5 (views/Route.tsx): los puntos de cada zona, cuál toca y por dónde pasa el camino. Qué zonas están abiertas lo decide lib/modules.ts. */
import type { QuizSpec } from '../components/Quiz'
import { ZONES, type Point, type Zone } from '../data/route'
import { topicsOf } from '../data/topics'
import { appExam, DONE_PCT, hasContent, subTest, topicTest } from './lesson'
import { levelTopics, visibleTopics } from './modules'
import type { State } from './store'
import { isTorii, TORII_PCT, toriiId, toriiTest } from './torii'
import type { Subtopic, Topic } from './types'
import { resume, unfinishedOf } from './unfinished'

export interface Step { /** Con lo que se guarda su nota */ id: string; kind: 'vocab' | 'grammar' | 'test' | 'torii'; name: string; topic: Topic; sub?: Subtopic }

export function stepsOf(topic: Topic, zone: Zone): Step[] {
  let n = 0
  return [
    ...topic.subtopics.filter(hasContent).map((sub): Step => (sub.words
      ? { id: sub.id, kind: 'vocab', name: 'Vocabulario', topic, sub }
      : { id: sub.id, kind: 'grammar', name: zone.steps[n++] ?? sub.title, topic, sub })),
    { id: topic.id, kind: 'test', name: 'Test final', topic },
  ]
}

/** El torii que hay tras una zona, uno cada dos: el test de todo lo estudiado hasta ahí */
export function toriiAfter(topic: Topic): Step | undefined {
  const id = toriiId(topic)
  return id ? { id, kind: 'torii', name: `Torii de ${ZONES.find((z) => z.topic === topic.id)!.name}`, topic } : undefined
}

type Marks = State['completed']
export const isDone = (completed: Marks, id: string) => (completed[id] ?? 0) >= (isTorii(id) ? TORII_PCT : DONE_PCT)
/** El punto que toca en una zona: el primero sin aprobar. Con el test aprobado, la zona está superada aunque quede alguno. */
export const nextIn = (steps: Step[], completed: Marks) => (isDone(completed, steps[steps.length - 1].id) ? undefined : steps.find((s) => !isDone(completed, s.id)))
/** Hasta dónde llega el camino recorrido: el número de puntos seguidos */
export const reached = (steps: Step[], completed: Marks) => { const next = nextIn(steps, completed); return next ? steps.indexOf(next) : steps.length }

/** El torii que hay que cruzar para salir de una zona ya superada. No cierra el paso a quien ya había completado alguna ruta de más allá. */
function toriiDue(s: State, topic: Topic): Step | undefined {
  const torii = toriiAfter(topic), all = topicsOf('N5')
  return torii && isDone(s.completed, topic.id) && !isDone(s.completed, torii.id) && !all.slice(all.indexOf(topic) + 1).some((t) => isDone(s.completed, t.id)) ? torii : undefined
}

const allDone = (s: State) => s.exams.some((e) => e.level === 'N5' && e.mode === 'jlpt' && e.pass)
/** La zona en la que se está: la primera abierta sin superar o sin cruzar su torii. Con el Test JLPT N5 aprobado, ninguna: la ruta está superada entera */
export const currentTopic = (s: State) => (allDone(s) ? undefined : visibleTopics(s, 'N5').find((t) => !isDone(s.completed, t.id) || toriiDue(s, t)))
/** La primera ruta abierta sin superar, haya o no un torii antes */
export const topicToDo = (s: State) => (allDone(s) ? undefined : visibleTopics(s, 'N5').find((t) => !isDone(s.completed, t.id)))
/** La lección que toca */
export function stepNow(s: State): Step | undefined {
  const topic = currentTopic(s)
  return topic && (nextIn(stepsOf(topic, ZONES.find((z) => z.topic === topic.id)!), s.completed) ?? toriiDue(s, topic))
}
/** Su nombre, en una frase */
export const lessonName = ({ name }: Step) => name.replace('…', '')
/** Las zonas a las que ya se ha llegado: las superadas y en la que se está. Con el Test JLPT N5 aprobado, todas */
export function discovered(s: State): number {
  const now = currentTopic(s), open = visibleTopics(s, 'N5')
  return allDone(s) ? topicsOf('N5').length : open.filter((t) => t === now || isDone(s.completed, t.id)).length
}
/** Nivel de experiencia con el que se abre una zona cerrada */
export const opensAt = (s: State, topic: string) => [...levelTopics(s)].find(([, t]) => t.id === topic)?.[0]

/** El test de un punto; si se dejó a medias, sigue por donde iba */
const fresh = ({ id, kind, name, sub, topic }: Step) => (kind === 'torii' ? toriiTest(id, name) : sub ? subTest(sub) : topicTest(topic))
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

/** Lo que se separa de más el test, por su tejado: parte de un tramo */
const TEMPLE = .176
/** Lo que se aparta de sus vecinas la carta que toca, que es mayor */
const BIG = .08
/** Lo que baja además la primera cuando toca: su tejado queda junto al río */
const FIRST = .07
/** `n` puntos por el camino, con el mismo hueco entre carta y carta. `now`: la que toca */
export function spread(line: Point[], n: number, now = -1): Point[] {
  const top = line[0][1], tall = line[line.length - 1][1] - top
  /** Altura de cada uno, en tramos */
  const at = [now === 0 ? BIG + FIRST : 0]
  for (let k = 1; k < n; k++) at.push(at[k - 1] + 1 + (k === n - 1 ? TEMPLE : 0) + (k === now || k - 1 === now ? BIG : 0))
  return at.map((h, k) => {
    const y = k === n - 1 ? top + tall : top + (tall * h) / at[n - 1], i = Math.max(1, line.findIndex((p) => p[1] >= y - .001)), [a, b] = [line[i - 1], line[i]]
    return [a[0] + (b[0] - a[0]) * ((y - a[1]) / (b[1] - a[1] || 1)), y]
  })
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
