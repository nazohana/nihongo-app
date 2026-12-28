/**
 * En qué zona de la Ruta se está según las respuestas de un test de todo el N5: la prueba de nivel (lib/placement.ts) y «Practicar N5» (lib/mix.ts).
 * No se mira la nota de cada tema, que con dos o tres preguntas depende de la suerte, sino todas a la vez:
 * hasta qué tema lo normal es acertar y desde cuál, fallar. Simulado con personas inventadas, con 30 preguntas repartidas
 * sale su zona o la de al lado unas 9 de cada 10 veces; con 20 se queda más corto.
 */
import { topicsOf } from '../data/topics'
import { TOPIC_WORDS } from '../data/vocab'
import { SUB_BY_ITEM, VOCAB_BY_ID } from './engine'
import { DONE_PCT } from './lesson'
import { TORII_PCT, toriiId } from './torii'
import type { Activity } from './types'

/** Preguntas que hacen falta para fiarse */
export const PLACE_LENGTH = 30
const ids = () => topicsOf('N5').map((t) => t.id)

let firstTopic: Map<string, string> | undefined
/** El tema del N5 que hace falta para responder: el más alto de lo que sale. Nada si no se sabe. */
export function topicIn(a: Activity): string | undefined {
  firstTopic ??= new Map(ids().flatMap((id) => (TOPIC_WORDS[id] ?? []).map((w): [string, string] => [w.jp, id])).reverse())
  return a.refs.flatMap((r) => (r.src === 'grammar' ? SUB_BY_ITEM.get(r.id)?.id.slice(0, 3) : r.src === 'vocab' ? firstTopic!.get(VOCAB_BY_ID.get(r.id)?.jp ?? '') : undefined) ?? []).filter((id) => ids().includes(id)).sort().pop()
}

/** Aciertos de quien se sabe el tema, y de quien no: al elegir entre opciones, por suerte; al escribir u ordenar, casi ninguno */
const KNOWS = .9, LUCK = .3, WRITES = .05
/** Cuántos temas, desde el primero, se dan por sabidos */
export function placeOf(asked: { topic?: string; ok: boolean; choice: boolean }[]): number {
  const all = ids(), seen = asked.flatMap((x) => (x.topic ? [{ ...x, at: all.indexOf(x.topic) }] : []))
  const odds = Array.from({ length: all.length + 1 }, (_, k) => seen.reduce((p, x) => { const hit = x.at < k ? KNOWS : x.choice ? LUCK : WRITES; return p * (x.ok ? hit : 1 - hit) }, 1))
  // El punto en el que se juntan la mitad de las posibilidades: ni el más optimista ni el más prudente
  const half = odds.reduce((n, p) => n + p, 0) / 2
  let sum = 0
  return odds.findIndex((p) => (sum += p) >= half)
}

/** Notas con las que la Ruta sigue en ese sitio: lo de antes, superado, con sus torii cruzados; lo demás, con su nota aproximada si la hay, sin superar */
export function placeScores(known: number, scores: Record<string, number> = {}): Record<string, number> {
  return Object.fromEntries(topicsOf('N5').flatMap((t, i) => { const { id } = t, torii = toriiId(t); return i < known ? [[id, Math.max(DONE_PCT, scores[id] ?? 0)], ...(torii ? [[torii, TORII_PCT]] : [])] : id in scores ? [[id, Math.min(DONE_PCT - 1, scores[id])]] : [] }))
}
