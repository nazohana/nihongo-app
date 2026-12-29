/** Ánimos y pregunta por la dificultad de la app, tras varios tests seguidos con mala nota (components/Daijobu.tsx) */
import { notifyTestRecorded, update, type State } from './store'

export const DIFFICULTY = [
  { id: 'imposible', label: 'Imposible' },
  { id: 'dificil', label: 'Dificilíííísimo' },
  { id: 'bien', label: 'Bien' },
  { id: 'facil', label: 'Fácil' },
] as const
export type Difficulty = (typeof DIFFICULTY)[number]['id']
/** Lo que se pregunta al acabar «Practicar N5» con buena nota (Rate, en components/AfterTest.tsx) */
export const RATES = [
  { id: 'muy-dificil', label: 'Muy difícil' },
  { id: 'dificil', label: 'Difícil' },
  { id: 'adecuada', label: 'Adecuada' },
  { id: 'facil', label: 'Fácil' },
] as const
export type Rate = (typeof RATES)[number]['id']
/** at: cuándo se preguntó. pct: la nota de los tests por los que se preguntó. Sin answer, se cerró sin responder. about: es sobre esa práctica, y no sobre la app. */
export interface Opinion { at: number; pct: number[]; answer?: Difficulty | Rate; about?: 'practica' }

/** Tests seguidos por debajo de LOW % para preguntar, y lo que se espera hasta volver a hacerlo */
const WEAK = 2, LOW = 50, AGAIN_MS = 7 * 24 * 3600 * 1000
/** Solo al acabar un test y ver sus premios, no al abrir la app otro día */
const FRESH_MS = 3600 * 1000

/** La nota de los últimos tests si toca preguntar. La prueba de nivel no cuenta: es normal no saber mucho. */
export function weakTests(s: Pick<State, 'tests' | 'opinions'>, now: number): number[] | null {
  const asked = s.opinions.filter((o) => !o.about).at(-1)?.at ?? 0
  const last = s.tests.filter((t) => t.scope !== 'nivel-N5' && t.at > asked).slice(-WEAK)
  if (last.length < WEAK || now - asked < AGAIN_MS || now - s.tests.at(-1)!.at > FRESH_MS) return null
  return last.every((t) => (t.correct / t.total) * 100 < LOW) ? last.map((t) => Math.round((t.correct / t.total) * 100)) : null
}

export function saveOpinion(pct: number[], answer?: Difficulty | Rate, about?: Opinion['about']) {
  update((s) => { s.opinions.push({ at: Date.now(), pct, ...(answer && { answer }), ...(about && { about }) }) })
  queueMicrotask(notifyTestRecorded) // sincroniza la respuesta
}
