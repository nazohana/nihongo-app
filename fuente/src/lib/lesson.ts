/** La lección que toca: el primer subtema sin aprobar, por orden de temas y solo de los que ya se ven (lib/modules.ts); con los subtemas hechos, el test del tema y, al acabar el N5, la práctica de su examen. */
import { completesOf, groupsOf, KANA_TOPICS, kanaOf, knownAt, ROUTE_TOPICS, routeNo } from '../data/kanaRoute'
import { topicsOf } from '../data/topics'
import type { QuizSpec } from '../components/Quiz'
import { buildKanaLesson } from './engine'
import { toPlain } from './furigana'
import { lessonKey, visibleTopics } from './modules'
import { withLetters } from './letters'
import { buildExam, buildSubsTest } from './mix'
import { testLength } from './pace'
import type { State } from './store'
import { neutral } from './traps'
import type { Subtopic, Topic } from './types'
import { resume, unfinishedOf } from './unfinished'

/** Cuál toca de una lista: el primero sin completar o, con todos completados, el de peor nota */
export const dueOf = <T extends { id: string }>(list: T[], completed: Record<string, number>): T =>
  list.find((x) => (completed[x.id] ?? 0) < DONE_PCT) ?? [...list].sort((a, b) => completed[a.id] - completed[b.id])[0]

/** Con esta nota o más, un tema o un subtema está completado */
export const DONE_PCT = 80
/** Una lección aprobada, o de un tema con el test final aprobado (A o B): entonces vale todo el tema, aunque sus lecciones sigan sin nota. Una de las rutas 1 y 2, también con sus grupos completados en Alfabetos. No se guarda: sale de la nota del test */
export const isLearned = (completed: Record<string, number>, id: string) => (completed[id] ?? 0) >= DONE_PCT || (/^[tk]\d\d[sv]/.test(id) && (completed[id.slice(0, 3)] ?? 0) >= DONE_PCT)
  || (/^k\d\ds/.test(id) && groupsOf(id).every((g) => (completed[g] ?? 0) >= DONE_PCT))
/** En qué orden tocan los temas: se sigue tras el último superado; lo que se haya saltado queda para después */
export function inTurn(list: Topic[], completed: Record<string, number>): Topic[] {
  const at = list.findLastIndex((t) => (completed[t.id] ?? 0) >= DONE_PCT) + 1
  return [...list.slice(at), ...list.slice(0, at)]
}
export const hasContent = (s: Subtopic) => s.items.length > 0 || !!s.words?.length || !!s.kana

/** Las de la Ruta, con alguna letra de su vocabulario */
const lettered = (topic: string, subs: Subtopic[]) => { const acts = buildSubsTest(subs); return topicsOf('N5').some((t) => t.id === topic) ? withLetters(acts, [topic]) : acts }
/** El de una lección de las rutas 1 y 2, el test de uno de sus alfabetos o, con `subs`, el de varias de sus lecciones */
function kanaTest(id: string, title: string, subs?: Subtopic[]): QuizSpec {
  const last = subs?.at(-1)?.id ?? id
  return { title, scope: id, activities: buildKanaLesson(subs?.flatMap((s) => s.kana!) ?? kanaOf(id), knownAt(last), testLength()), completes: subs ? [] : completesOf(id) }
}
export const subTest = (sub: Subtopic): QuizSpec => (sub.kana ? kanaTest(sub.id, `${KANA_TOPICS.find((t) => sub.id.startsWith(t.id))!.title}: ${sub.title[0].toLowerCase()}${sub.title.slice(1)}`) : { title: toPlain(sub.title), scope: sub.id, activities: lettered(sub.id.slice(0, 3), [sub]), completes: [sub.id] })
/** El nombre del test final de una ruta: en las dos primeras, el de su alfabeto; en el N5, con el número de su barra en el mapa. El N4 no tiene Ruta: el de su tema */
export const testName = (topic: Topic) => (topic.level === 'kana' ? `Test de ${topic.title.toLowerCase()}` : topic.level === 'N5' ? `Test ruta ${routeNo(topic)}` : topic.title)
/** El nombre de un test ya guardado. Los que llevan número, con el de ahora: hasta la v696 la primera ruta del N5 era la 1 */
export const savedName = ({ scope, scopeTitle: old }: { scope: string; scopeTitle: string }): string => {
  const topic = /^(Test ruta \d+$|\d+\.\d )/.test(old) && ROUTE_TOPICS.find((t) => t.id === scope.slice(0, 3)), sub = topic && topic.subtopics.find((s) => s.id === scope)
  return sub ? toPlain(sub.title) : topic && topic.id === scope ? testName(topic) : old.replace('Test Real JLPT', 'Test JLPT') // su nombre anterior
}
export const topicTest = (topic: Topic, subs = topic.subtopics.filter(hasContent)): QuizSpec => {
  const whole = subs.length === topic.subtopics.filter(hasContent).length
  if (topic.level === 'kana') return whole ? kanaTest(topic.id, testName(topic)) : kanaTest(topic.id, topic.title, subs)
  return { title: whole ? testName(topic) : topic.title, scope: topic.id, activities: lettered(topic.id, subs), completes: whole ? [topic.id] : [] }
}
/** Práctica gratis de un nivel entero. No desbloquea nada: eso es del Test JLPT. */
export const appExam = (level: 'N5' | 'N4'): QuizSpec => ({ title: `Práctica ${level}`, scope: `exam-${level}`, activities: neutral(() => buildExam(level)), completes: [], exam: level })

/** Cuándo salieron las rutas 1 y 2 */
const KANA_FROM = Date.UTC(2027, 0, 2, 11)
/** El alfabeto de las rutas 1 y 2 en el que se está; nada si ya ha quedado atrás: con el katakana superado o si ya se iba por el N5, con una lección suya aprobada o, desde antes de que salieran las rutas 1 y 2, empezada. Una comprada suelta no cuenta. Así nadie vuelve al principio */
export function kanaNow(s: State): Topic | undefined {
  const own = (id: string) => /^t(0[1-9]|1[0-3])/.test(id) && !(lessonKey(id) in s.pearls)
  if (s.unlocked.N4 || Object.keys(s.completed).some((id) => own(id) && s.completed[id] >= DONE_PCT) || s.tests.some((x) => x.at < KANA_FROM && own(x.scope))) return
  return KANA_TOPICS[KANA_TOPICS.findLastIndex((t) => isLearned(s.completed, t.id)) + 1]
}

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
      const sub = subs.find((x) => !isLearned(completed, x.id))
      return sub ? { title: `${t.title} · ${sub.title.replace(/^[\d.]+\s*/, '')}`, make: () => subTest(sub) } : { title: practise(t), make: () => topicTest(t) }
    }
  }
  const n5 = visibleTopics(s, 'N5'), n4 = visibleTopics(s, 'N4')
  const kana = kanaNow(s), next = pending(kana ? [kana] : inTurn(n5, completed))
  if (next) return next
  if (!unlocked.N4) return { title: 'Practica para el Test JLPT N5', make: () => { const left = unfinishedOf('exam-N5'); return left ? resume(left) : appExam('N5') } }
  // Con todo hecho, el tema con la nota más baja
  const worst = [...n5, ...n4].filter((t) => t.subtopics.some(hasContent)).sort((a, b) => pct(a.id) - pct(b.id))[0]
  return pending(inTurn(n4, completed)) ?? { title: practise(worst), make: () => topicTest(worst) }
}
