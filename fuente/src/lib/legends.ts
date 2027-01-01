/**
 * «Mitología e historia de Japón»: lecciones en español que se leen como un cuento, con dibujos al estilo ukiyo-e, y cuatro preguntas al final.
 * Los textos están en content/leyendas.txt y los dibujos, en public/leyendas (scripts/leyendas.py). Su nota va en State.completed, con su clave (legendKey).
 */
import raw from '../../content/leyendas.txt?raw'
import type { QuizSpec } from '../components/Quiz'
import { shuffle } from './random'
import type { State } from './store'
import type { Activity } from './types'

export type LegendKind = 'mito' | 'historia'
export interface Legend { id: string; kind: LegendKind; title: string; jp: string; /** De dónde sale el mito o cuándo pasó */ when: string; about: string; pages: string[]; names: { jp: string; say: string; es: string }[]; asks: { q: string; a: string; wrong: string[]; why: string; /** Dibujo de la pregunta: una página que no dé la respuesta */ pic: number }[] }

let all: Legend[] | undefined
export function legends(): Legend[] {
  if (all) return all
  all = []
  for (const line of raw.split('\n')) {
    if (!line.trim() || line.startsWith('//')) continue
    const f = line.slice(1).split('|').map((x) => x.trim()), t = all[all.length - 1]
    if (line[0] === '@') all.push({ id: f[0], kind: f[1] as LegendKind, title: f[2], jp: f[3], when: f[4], about: f[5], pages: [], names: [], asks: [] })
    else if (/\d/.test(line[0])) t.pages.push(f[1])
    else if (line[0] === '+') t.names.push({ jp: f[0], say: f[1], es: f[2] })
    else if (line[0] === '?') t.asks.push({ q: f[0], a: f[1], wrong: f.slice(2, 5), why: f[5], pic: +f[6] })
  }
  return all
}
const KEY = 'leyenda-'
export const isLegend = (scope: string) => scope.startsWith(KEY)
export const legendKey = (l: Legend) => KEY + l.id
export const legendOf = (scope: string) => legends().find((l) => legendKey(l) === scope)
export const KIND_NAME: Record<LegendKind, string> = { mito: 'Mitología', historia: 'Historia' }
/** Dibujo de una página, desde 1 */
export const legendPic = (l: Legend, page: number) => `./leyendas/${l.id}-${page}.webp`

/** El que toca: el primero sin hacer o, con todos hechos, el de peor nota */
export function legendDue(completed: State['completed']): Legend {
  const pct = (l: Legend) => completed[legendKey(l)]
  return legends().find((l) => pct(l) === undefined) ?? [...legends()].sort((a, b) => pct(a) - pct(b))[0]
}
export const legendSpec = (l: Legend): QuizSpec => ({
  title: l.title, scope: legendKey(l), completes: [legendKey(l)], legend: l.id,
  activities: l.asks.map(({ q, a, wrong, why, pic }): Activity => ({
    kind: 'choice', label: q, prompt: '', promptLang: 'es', panel: { src: legendPic(l, pic), alt: '' }, options: shuffle([a, ...wrong].map((text) => ({ text, lang: 'es' as const, correct: text === a }))), explanation: why, refs: [],
  })),
})
