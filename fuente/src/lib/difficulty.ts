/**
 * La dificultad de cada persona, de MIN a MAX; 0, la normal. Sale de sus últimas LAST respuestas, en los tests y en los Reels:
 * 1. Si falla la mitad o acierta casi todas, se le pregunta qué le parece (encuesta: components/HowHard.tsx en los Reels y Daijobu.tsx tras un test), como mucho una vez cada ASK_MS.
 * 2. Lo que conteste la sube o la baja un paso. Hasta que se pueda volver a preguntar, cada LAST respuestas con uno de esos dos resultados la mueven solas, sin decir nada.
 * Qué cambia con ella: las respuestas falsas (lib/traps.ts), los módulos de los que salen los Reels (known, en pillTests.ts) y, al subir, las cartas de la Ruta que se prueban en «Libre» (trialStep, en routeReels.ts).
 * No cuentan ni cambian: el Test JLPT, las prácticas de nivel, la prueba de nivel y los duelos. Las preguntas de historia de los Reels tampoco cuentan.
 */
import type { State } from './store'

export const MIN = -2, MAX = 2
const LAST = 10
/** Aciertos de las LAST con los que parece fácil, y con los que parece difícil */
const EASY = 9, HARD = 5
export const ASK_MS = 4 * 24 * 3600 * 1000

/** `last`: las últimas respuestas, de la más antigua a la más nueva: 1, acierto; 0, fallo. Se vacía al cambiar de paso o al preguntar. `at`: cuándo cambió algo */
export interface Tune { at: number; last: string; step: number }
export const NORMAL: Tune = { at: 0, last: '', step: 0 }

const hits = (last: string) => last.split('1').length - 1
/** Lo que dicen las últimas respuestas; nulo si faltan o no dicen nada */
const patternOf = (last: string) => (last.length < LAST ? null : hits(last) >= EASY ? 'facil' : hits(last) <= HARD ? 'dificil' : null)
const move = (step: number, by: number) => Math.max(MIN, Math.min(MAX, step + by))
const BY = { facil: 1, dificil: -1 } as const

type Source = Pick<State, 'tune' | 'opinions'>
const canAsk = ({ opinions }: Pick<State, 'opinions'>, now: number) => now - (opinions.filter((o) => !o.about).at(-1)?.at ?? 0) >= ASK_MS
/** Si toca preguntar: por qué, y el % de aciertos de las últimas */
export function surveyDue(s: Source, now = Date.now()): { why: 'facil' | 'dificil'; pct: number } | null {
  const why = patternOf(s.tune.last)
  return why && canAsk(s, now) ? { why, pct: (hits(s.tune.last) / LAST) * 100 } : null
}
/** Apunta una respuesta y, si ya se ha preguntado hace poco, ajusta sola */
export function addHit(s: Source, ok: boolean, now = Date.now()): Tune {
  const last = (s.tune.last + (ok ? 1 : 0)).slice(-LAST), why = patternOf(last)
  return why && !canAsk(s, now) ? { at: now, last: '', step: move(s.tune.step, BY[why]) } : { ...s.tune, at: now, last }
}
/** Un fallo que no debía contar (components/Report.tsx): pasa a acierto o se quita */
export function dropMiss({ tune }: Pick<State, 'tune'>, ok: boolean): Tune {
  const i = tune.last.lastIndexOf('0')
  return i < 0 ? tune : { ...tune, last: tune.last.slice(0, i) + (ok ? '1' : '') + tune.last.slice(i + 1) }
}
/** Con lo contestado en la encuesta; cualquier otra cosa, o nada, la deja como estaba */
export const answered = ({ step }: Tune, answer?: string, now = Date.now()): Tune => ({ at: now, last: '', step: answer === 'facil' || answer === 'dificil' ? move(step, BY[answer]) : step })
