/**
 * En qué zona de la Ruta se está según las respuestas de un test de todo el N5: el Test JLPT N5 (lib/jlpt.ts) y, solo si se dice que ha sido fácil, «Practicar N5» (lib/mix.ts). La prueba de nivel tiene su propia cuenta (placementKnown, en lib/placement.ts).
 * En la práctica se dan por sabidos los temas seguidos sin ningún fallo (sureOf). En el Test JLPT (placeOf) no se mira la nota de cada tema, que con dos o tres preguntas depende de la suerte, sino todas a la vez:
 * hasta qué tema lo normal es acertar y desde cuál, fallar. Simulado con personas inventadas, con las 38 preguntas
 * de vocabulario y gramática sale su zona o la de al lado casi siempre.
 */
import { JLPT_TOPICS } from '../data/jlpt/topics'
import type { Mondai } from '../data/jlpt/types'
import { topicsOf } from '../data/topics'
import { TOPIC_WORDS } from '../data/vocab'
import { SUB_BY_ITEM, VOCAB_BY_ID } from './engine'
import { DONE_PCT } from './lesson'
import { gameTopic } from './games'
import type { Activity } from './types'

/** Preguntas de «Practicar N5», para que salgan de todos los temas */
export const PLACE_LENGTH = 30
const ids = () => topicsOf('N5').map((t) => t.id)

/** El de una pregunta del Test JLPT N5, por su id: «N5-kanji-3» o «N5-bunsho-1-0» */
function jlptTopic(id: string): string[] {
  const [level, mondai, i, j] = id.split('-'), at = level === 'N5' ? JLPT_TOPICS[mondai as Mondai]?.[+i] : undefined, n = Array.isArray(at) ? at[+j] : at
  return n ? [ids()[n - 1]] : []
}

let firstTopic: Map<string, string> | undefined
/** El tema del N5 que hace falta para responder: el más alto de lo que sale. Nada si no se sabe. */
export function topicIn(a: Activity): string | undefined {
  firstTopic ??= new Map(ids().flatMap((id) => (TOPIC_WORDS[id] ?? []).map((w): [string, string] => [w.jp, id])).reverse())
  return a.refs.flatMap((r) => (r.src === 'grammar' ? SUB_BY_ITEM.get(r.id)?.id.slice(0, 3) : r.src === 'vocab' ? firstTopic!.get(VOCAB_BY_ID.get(r.id)?.jp ?? '') : r.src === 'jlpt' ? jlptTopic(r.id) : r.src === 'scene' ? gameTopic(r.id) : undefined) ?? []).filter((id) => ids().includes(id)).sort().pop()
}

/** Aciertos de quien se sabe el tema, y de quien no: al elegir entre opciones, por suerte; al escribir u ordenar, casi ninguno */
const KNOWS = .9, LUCK = .3, WRITES = .05
export interface Asked { topic?: string; ok: boolean; choice: boolean }
/** Cuántos temas, desde el primero, se dan por sabidos */
export function placeOf(asked: Asked[]): number {
  const all = ids(), seen = asked.flatMap((x) => (x.topic ? [{ ...x, at: all.indexOf(x.topic) }] : []))
  const odds = Array.from({ length: all.length + 1 }, (_, k) => seen.reduce((p, x) => { const hit = x.at < k ? KNOWS : x.choice ? LUCK : WRITES; return p * (x.ok ? hit : 1 - hit) }, 1))
  // El punto en el que se juntan la mitad de las posibilidades: ni el más optimista ni el más prudente
  const half = odds.reduce((n, p) => n + p, 0) / 2
  let sum = 0
  return odds.findIndex((p) => (sum += p) >= half)
}

/** Lo mismo sin dejar pasar ningún fallo: se para en el primer tema, de los que quedan por delante (no `done`), en el que se ha fallado algo o del que no ha salido nada */
export function sureOf(asked: Asked[], done: (topic: string) => boolean): number {
  const all = ids(), at = all.findIndex((id) => { const mine = asked.filter((x) => x.topic === id); return !done(id) && (!mine.length || mine.some((x) => !x.ok)) })
  return at < 0 ? all.length : at
}

/** Notas con las que la Ruta sigue en ese sitio: lo de antes, superado; lo demás, con su nota aproximada si la hay, sin superar. `from`: zonas ya pasadas; las que se saltaron siguen pendientes */
export function placeScores(known: number, scores: Record<string, number> = {}, from = 0): Record<string, number> {
  return Object.fromEntries(topicsOf('N5').flatMap(({ id }, i) => (i < from ? [] : i < known ? [[id, Math.max(DONE_PCT, scores[id] ?? 0)]] : id in scores ? [[id, Math.min(DONE_PCT - 1, scores[id])]] : [])))
}
