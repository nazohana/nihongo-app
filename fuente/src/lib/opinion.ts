/** La encuesta de la dificultad, cuando las últimas respuestas dicen que es demasiado fácil o difícil (surveyDue, en lib/difficulty.ts): tras un test, en una ventana (components/Daijobu.tsx); en los Reels, en un reel (components/HowHard.tsx) */
import { answered, surveyDue } from './difficulty'
import { getState, notifyTestRecorded, update, type State } from './store'

export const DIFFICULTY = [
  { id: 'facil', label: 'Fácil' },
  { id: 'bien', label: 'Bien' },
  { id: 'dificil', label: 'Difícil' },
] as const
/** «Imposible» se podía elegir hasta la v668 */
export type Difficulty = (typeof DIFFICULTY)[number]['id'] | 'imposible'
/** Lo que se dice al contestar */
export const THANKS: Partial<Record<Difficulty, { title: string; text: string }>> = {
  facil: { title: '¡Vamos a subir el nivel!', text: 'Verás respuestas con más trampa y cosas que aún no has estudiado.' },
  bien: { title: '¡Genial, seguimos así!', text: 'Iremos ajustando las preguntas a cómo te vaya.' },
  dificil: { title: 'Hecho, vamos con calma', text: 'Verás respuestas más claras y más de lo que ya conoces.' },
}
/** Lo que se pregunta al acabar «Practicar N5» con buena nota (Rate, en components/AfterTest.tsx) */
export const RATES = [
  { id: 'muy-dificil', label: 'Muy difícil' },
  { id: 'dificil', label: 'Difícil' },
  { id: 'adecuada', label: 'Adecuada' },
  { id: 'facil', label: 'Fácil' },
] as const
export type Rate = (typeof RATES)[number]['id']
/** at: cuándo se preguntó. pct: los aciertos de las últimas 10 respuestas o, hasta la v668, la nota de los tests por los que se preguntó. Sin answer, se cerró sin responder. about: es sobre esa práctica, y no sobre la app. */
export interface Opinion { at: number; pct: number[]; answer?: Difficulty | Rate; about?: 'practica' }

/** La ventana sale solo al acabar un test y ver sus premios, no al abrir la app otro día */
const FRESH_MS = 3600 * 1000
/** Si toca la ventana: lo último que se ha respondido es un test. La prueba de nivel no cuenta: es normal no saber mucho. */
export function surveyAfterTest(s: Pick<State, 'tests' | 'opinions' | 'tune'>, now: number) {
  const last = s.tests.at(-1)
  return last && last.scope !== 'nivel-N5' && last.at >= s.tune.at && now - last.at < FRESH_MS ? surveyDue(s, now) : null
}
/** Ha salido la encuesta: cuenta como preguntada aunque se pase de largo. Devuelve con qué contestarla */
export function openSurvey(): number {
  const at = Date.now(), pct = surveyDue(getState(), at)?.pct
  update((s) => { s.opinions.push({ at, pct: pct === undefined ? [] : [pct] }); s.tune = answered(s.tune) })
  queueMicrotask(notifyTestRecorded)
  return at
}
/** Lo contestado en ella, que sube o baja la dificultad un paso */
export function answerSurvey(at: number, answer: Difficulty) {
  update((s) => { s.opinions = s.opinions.map((o) => (o.at === at ? { ...o, answer } : o)); s.tune = answered(s.tune, answer) })
  queueMicrotask(notifyTestRecorded)
}

export function saveOpinion(pct: number[], answer?: Difficulty | Rate, about?: Opinion['about']) {
  update((s) => { s.opinions.push({ at: Date.now(), pct, ...(answer && { answer }), ...(about && { about }) }) })
  queueMicrotask(notifyTestRecorded) // sincroniza la respuesta
}
