/** La lección que toca: el primer subtema sin aprobar, por orden de temas y solo de los que ya se ven (lib/modules.ts); con los subtemas hechos, el test del tema y, al acabar el N5, la práctica de su examen. */
import { topicsOf } from '../data/topics'
import type { QuizSpec } from '../components/Quiz'
import { toPlain } from './furigana'
import { visibleTopics } from './modules'
import { withLetters } from './letters'
import { buildExam, buildSubsTest } from './mix'
import type { State } from './store'
import { neutral } from './traps'
import type { Subtopic, Topic } from './types'
import { resume, unfinishedOf } from './unfinished'

/** Cuál toca de una lista: el primero sin completar o, con todos completados, el de peor nota */
export const dueOf = <T extends { id: string }>(list: T[], completed: Record<string, number>): T =>
  list.find((x) => (completed[x.id] ?? 0) < DONE_PCT) ?? [...list].sort((a, b) => completed[a.id] - completed[b.id])[0]

/** Con esta nota o más, un tema o un subtema está completado */
export const DONE_PCT = 80
/** Una lección aprobada, o de un tema con el test final aprobado (A o B): entonces vale todo el tema, aunque sus lecciones sigan sin nota. No se guarda: sale de la nota del test */
export const isLearned = (completed: Record<string, number>, id: string) => (completed[id] ?? 0) >= DONE_PCT || (/^t\d\d[sv]/.test(id) && (completed[id.slice(0, 3)] ?? 0) >= DONE_PCT)
/** En qué orden tocan los temas: se sigue tras el último superado; lo que se haya saltado queda para después */
export function inTurn(list: Topic[], completed: Record<string, number>): Topic[] {
  const at = list.findLastIndex((t) => (completed[t.id] ?? 0) >= DONE_PCT) + 1
  return [...list.slice(at), ...list.slice(0, at)]
}
export const hasContent = (s: Subtopic) => s.items.length > 0 || !!s.words?.length

/** Las de la Ruta, con alguna letra de su vocabulario */
const lettered = (topic: string, subs: Subtopic[]) => { const acts = buildSubsTest(subs); return topicsOf('N5').some((t) => t.id === topic) ? withLetters(acts, [topic]) : acts }
export const subTest = (sub: Subtopic): QuizSpec => ({ title: toPlain(sub.title), scope: sub.id, activities: lettered(sub.id.slice(0, 3), [sub]), completes: [sub.id] })
/** El nombre del test final de una ruta del N5, con el número de su barra en el mapa. El N4 no tiene Ruta: el de su tema */
export const testName = (topic: Topic) => (topic.level === 'N5' ? `Test ruta ${topicsOf('N5').findIndex((t) => t.id === topic.id) + 1}` : topic.title)
export const topicTest = (topic: Topic, subs = topic.subtopics.filter(hasContent)): QuizSpec => {
  const whole = subs.length === topic.subtopics.filter(hasContent).length
  return { title: whole ? testName(topic) : topic.title, scope: topic.id, activities: lettered(topic.id, subs), completes: whole ? [topic.id] : [] }
}
/** Práctica gratis de un nivel entero. No desbloquea nada: eso es del Test JLPT. */
export const appExam = (level: 'N5' | 'N4'): QuizSpec => ({ title: `Práctica ${level}`, scope: `exam-${level}`, activities: neutral(() => buildExam(level)), completes: [], exam: level })

/** Las actividades solo se preparan al empezar (make) */
export interface Lesson { title: string; make: () => QuizSpec }
const practise = (t: Topic) => (t.level === 'N5' ? testName(t) : `Practica la ruta «${t.title}»`)
export function nextLesson(s: State): Lesson {
  const { completed, unlocked } = s
  const pct = (id: string) => completed[id] ?? 0
  const pending = (list: Topic[]): Lesson | undefined => {
    for (const t of list) {
      const subs = t.subtopics.filter(hasContent)
      if (!subs.length || pct(t.id) >= DONE_PCT) continue
      const sub = subs.find((x) => pct(x.id) < DONE_PCT)
      return sub ? { title: `${t.title} · ${sub.title.replace(/^[\d.]+\s*/, '')}`, make: () => subTest(sub) } : { title: practise(t), make: () => topicTest(t) }
    }
  }
  const n5 = visibleTopics(s, 'N5'), n4 = visibleTopics(s, 'N4')
  const next = pending(inTurn(n5, completed))
  if (next) return next
  if (!unlocked.N4) return { title: 'Practica para el Test JLPT N5', make: () => { const left = unfinishedOf('exam-N5'); return left ? resume(left) : appExam('N5') } }
  // Con todo hecho, el tema con la nota más baja
  const worst = [...n5, ...n4].filter((t) => t.subtopics.some(hasContent)).sort((a, b) => pct(a.id) - pct(b.id))[0]
  return pending(inTurn(n4, completed)) ?? { title: practise(worst), make: () => topicTest(worst) }
}
