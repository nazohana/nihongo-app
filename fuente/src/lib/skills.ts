/** Qué se le da peor a cada persona: con sus últimas respuestas de cada área, en los tests y en los reels, los reels (lib/pill.ts) enseñan más de lo que más falla */
import { VOCAB } from '../data/vocab'
import type { State, TestRecord } from './store'
import type { ItemRef } from './types'

export const AREAS = ['hira', 'kata', 'kanji', 'palabra', 'gramatica', 'escucha', 'expresion', 'historia'] as const
export type Area = (typeof AREAS)[number]
export const AREA_NAME: Record<Area, string> = { hira: 'Hiragana', kata: 'Katakana', kanji: 'Kanji', palabra: 'Vocabulario', gramatica: 'Gramática', escucha: 'Escucha', expresion: 'Expresiones', historia: 'Historia de Japón' }
/** Las últimas respuestas de un área, de la más antigua a la más nueva: 1, acierto; 0, fallo. `at`, cuándo fue la última. `n`: respondidas en los reels desde que se preguntó si se quieren más; `asked`, cuándo se preguntó, y `taste`, lo contestado */
export interface Skill { at: number; last: string; n?: number; asked?: number; taste?: 'mas' | 'normal' }

/** Respuestas que cuentan: con más, lo mejorado tardaría en notarse */
const LAST = 20
/** Con menos no se decide nada */
const ENOUGH = 8

const isKata = (text: string) => /[ァ-ヶ]/.test(text) && !/[ぁ-ゖ一-龯]/.test(text)
let words: Map<string, string> | null = null
/** De qué áreas es lo preguntado. Una palabra en katakana cuenta para las dos cosas */
export function areasOf(refs: ItemRef[], listening?: boolean): Area[] {
  words ??= new Map(VOCAB.map((w) => [w.id, w.jp]))
  const out = new Set<Area>(listening ? ['escucha'] : [])
  for (const r of refs) {
    if (r.src === 'kana') out.add(/[ァ-ヶ]/.test(r.id) ? 'kata' : 'hira')
    else if (r.src === 'kanji') out.add('kanji')
    else if (r.src === 'grammar' || r.src === 'conj') out.add('gramatica')
    else if (r.src === 'vocab' || r.src === 'word') { out.add('palabra'); if (isKata(r.src === 'word' ? r.jp : (words.get(r.id) ?? ''))) out.add('kata') }
  }
  return [...out]
}

/** Apunta una respuesta en sus áreas. `reel`: el área del reel en el que ha salido */
export function addSkill(skills: State['skills'], areas: readonly Area[], ok: boolean, reel?: Area): State['skills'] {
  const out = { ...skills }
  for (const a of areas) out[a] = { ...out[a], at: Date.now(), last: ((out[a]?.last ?? '') + (ok ? 1 : 0)).slice(-LAST) }
  if (reel) out[reel] = { ...out[reel]!, n: (out[reel]?.n ?? 0) + 1 }
  return out
}

/** Área de un test entero, por lo que ya se había hecho antes de guardar cada respuesta */
const areaOfTest = (scope: string): Area | undefined => (/^(hira-|k01)/.test(scope) ? 'hira' : /^(kata-|k02)/.test(scope) ? 'kata' : /^kanji-/.test(scope) ? 'kanji' : /^voc-/.test(scope) ? 'palabra' : /^t\d+s\d+$/.test(scope) ? 'gramatica' : undefined)

/** Fallos y respuestas de cada área. Si faltan respuestas, se completan con los últimos tests de esa área */
function counts(skills: State['skills'], tests: TestRecord[]) {
  const out = new Map<Area, { n: number; bad: number }>()
  for (const a of AREAS) { const last = skills[a]?.last ?? ''; out.set(a, { n: last.length, bad: last.split('0').length - 1 }) }
  for (let i = tests.length - 1; i >= 0; i--) {
    const t = tests[i], a = areaOfTest(t.scope), c = a && out.get(a)
    if (!c || c.n >= LAST || !t.total) continue
    const n = Math.min(t.total, LAST - c.n)
    c.n += n; c.bad += (n * (t.total - t.correct)) / t.total
  }
  return out
}

/** Reparto normal de los reels, de cada área */
const USUAL: Record<Area, number> = { hira: .11, kata: .13, kanji: .11, palabra: .16, gramatica: .18, escucha: .09, expresion: .13, historia: .09 }
/** Hasta dónde sube lo que más se falla o se ha pedido: una de cada tres; los kanji, una de cada cinco */
export const mostOf = (a: Area) => (a === 'kanji' ? 1 / 5 : 1 / 3)
const DAY = 864e5
/** Lo que se respeta lo contestado a «¿Quieres seguir viendo preguntas como esta?» y, si se pasó de largo, lo que se tarda en repetirla */
const TASTE_DAYS = 14, SKIP_DAYS = 3
/** Lo contestado, mientras vale */
export const tasteOf = (x: Skill | undefined, now: number) => (x?.taste && now - (x.asked ?? 0) < TASTE_DAYS * DAY ? x.taste : undefined)

/** De 0 a 1, cuánto se acerca cada área a su tope. Se compara con lo que falla esa persona en general, así que al mejorar vuelve sola al reparto normal */
function pushes({ skills, tests }: Pick<State, 'skills' | 'tests'>, now: number): Record<Area, number> {
  const all = counts(skills, tests), sum = [...all.values()].reduce((t, c) => ({ n: t.n + c.n, bad: t.bad + c.bad }), { n: 0, bad: 0 })
  // Quien casi no falla no tiene ningún punto flojo: un par de despistes no cambian nada
  const usual = Math.max(.12, sum.n ? sum.bad / sum.n : 0)
  return Object.fromEntries(AREAS.map((a) => {
    const taste = tasteOf(skills[a], now), { n, bad } = all.get(a)!
    if (taste) return [a, taste === 'mas' ? 1 : 0]
    return [a, n < ENOUGH ? 0 : Math.min(1, Math.max(0, (bad + usual * 3) / (n + 3) / usual - 1.1) / .7)]
  })) as Record<Area, number>
}

/** Qué parte de los reels es de cada área; entre todas, 1. Lo que suben unas lo ceden las demás por igual */
export function shares(s: Pick<State, 'skills' | 'tests'>, now = Date.now()): Record<Area, number> {
  const push = pushes(s, now), up = AREAS.filter((a) => push[a] > 0), rest = AREAS.filter((a) => !up.includes(a)), out = {} as Record<Area, number>
  for (const a of up) out[a] = USUAL[a] + (mostOf(a) - USUAL[a]) * push[a]
  // Aunque se falle en varias cosas, siempre queda sitio para las demás
  const sum = up.reduce((t, a) => t + out[a], 0), room = rest.length ? .7 : 1
  if (sum > room) for (const a of up) out[a] *= room / sum
  const left = 1 - Math.min(sum, room), base = rest.reduce((t, a) => t + USUAL[a], 0)
  for (const a of rest) out[a] = (USUAL[a] / base) * left
  return out
}

/** Lo que se le debe a cada área: así, además de al azar, se cumple el reparto y nada se amontona */
const owed = new Map<Area, number>()
let before: Area[] = []
/** El área del siguiente reel. Nunca la misma dos veces seguidas, ni más de su tope */
export function nextArea(s: Pick<State, 'skills' | 'tests'>): Area {
  const part = shares(s)
  for (const a of AREAS) owed.set(a, Math.min(2, (owed.get(a) ?? Math.random()) + part[a]))
  const gap = (a: Area) => Math.round(1 / mostOf(a)) - 1
  const free = AREAS.filter((a) => !before.slice(0, gap(a)).includes(a)), weight = (a: Area) => Math.max(.001, owed.get(a)!) ** 3
  let x = Math.random() * free.reduce((t, a) => t + weight(a), 0)
  const area = free.find((a) => (x -= weight(a)) <= 0) ?? free[free.length - 1]
  owed.set(area, owed.get(area)! - 1)
  before = [area, ...before].slice(0, 6)
  return area
}

/** Tras cuántas respondidas de un área se pregunta si se quieren más, y lo que pasa como poco entre una pregunta y otra */
const ASK_AFTER = 5, ASK_GAP = 2 * 36e5
/** Si toca preguntar por esa área, recién respondida */
export function shouldAsk({ skills }: Pick<State, 'skills'>, area: Area, now = Date.now()): boolean {
  const x = skills[area]
  if (!x || (x.n ?? 0) < ASK_AFTER || now - (x.asked ?? 0) < (x.taste ? TASTE_DAYS : SKIP_DAYS) * DAY) return false
  return Object.values(skills).every((y) => now - (y!.asked ?? 0) >= ASK_GAP)
}
/** Ha salido la pregunta. `taste`: lo contestado; sin él, de momento, nada */
export const askedAbout = (skills: State['skills'], area: Area, taste?: Skill['taste']): State['skills'] =>
  ({ ...skills, [area]: { at: 0, last: '', ...skills[area], n: 0, asked: Date.now(), taste } })
