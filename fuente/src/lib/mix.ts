/**
 * Tests de temas, subtemas, vocabulario y exámenes: llevan al menos una actividad de cada tipo
 * (parejas, completar, traducir, escuchar, escribir, ordenar, viñetas, historieta, secuencia,
 * karaoke y manga) y no repiten ninguna pregunta.
 */
import { TOPICS } from '../data/topics'
import { TOPIC_WORDS, VOCAB } from '../data/vocab'
import { Asked, draw, drawOne, grammarUnits, vocabUnits, type Unit } from './engine'
import { mangaFor, songFor } from './media'
import { conjTargets } from './practice'
import { shuffle } from './random'
import type { Activity, Focus, Subtopic, VocabWord } from './types'
import { hasPic, sequenceFor, storyFor } from './visual'

/** Actividades de un test: una de cada tipo y una más de lo que se estudia. */
export const TEST_LENGTH = 12

type Kinds = Partial<Record<Unit['src'], string[]>>
/** De más fácil a más difícil: reconocer, elegir y producir. */
const STUDY: Record<string, Kinds> = {
  pairs: { conj: ['pairs'], grammar: ['pairs'], vocab: ['pairs'] },
  translate: { grammar: ['esToJp', 'jpToEs'], vocab: ['esToJp', 'jpToEs'] },
  listen: { grammar: ['listen'], vocab: ['listen'] },
  blank: { grammar: ['blank'], vocab: ['gap'] },
  extra: { conj: ['build', 'form', 'name', 'base'], grammar: ['esToJp', 'jpToEs'], vocab: ['esToJp', 'jpToEs'] },
  order: { grammar: ['order'], vocab: ['order'] },
  write: { grammar: ['write'], conj: ['write'], vocab: ['writeJa', 'writeEs'] },
}
const PICTURE: Kinds = { vocab: ['picToWord', 'wordToPic', 'picMatch'] }

/** `units`: lo que se estudia. `support`: palabras del tema, por si con lo anterior no sale algún tipo. */
function mix(units: Unit[], support: Unit[], focus: Focus, n: number, asked = new Asked()): Activity[] {
  if (!units.length) return []
  const from = (list: Unit[], k: Kinds, fresh = false) => drawOne(list.filter((u) => k[u.src]), asked, (src) => k[src], fresh ? [...asked.times.keys()] : [], fresh)
  /** La primera lista que dé algo; antes de volver a una frase que ya ha salido, prueba con otras del tema. */
  const first = (lists: Unit[][], k: Kinds) => {
    for (const fresh of [true, false]) for (const l of lists) { const a = from(l, k, fresh); if (a) return a }
    return null
  }
  const own = (a: Activity | null) => (a && asked.add(a) ? a : null)

  // Primero lo que tiene menos donde elegir; así las demás actividades evitan esas palabras
  const pics = (l: Unit[]) => l.filter((u) => u.src === 'vocab' && hasPic(u.item))
  const picture = from(pics(units), PICTURE) ?? from(pics(support), PICTURE) ?? from(vocabUnits(VOCAB.filter((w) => hasPic(w) && w.src !== 'N4')), PICTURE)
  const media = shuffle([picture, own(storyFor(focus)), own(sequenceFor(focus)), own(songFor(focus)), own(mangaFor(focus))])

  const conj = units.filter((u) => u.src === 'conj')
  const made = new Map<string, Activity | null>()
  for (const k of ['order', 'blank', 'write', 'translate', 'listen', 'pairs', 'extra'])
    // Parejas: de verbo y forma si el subtema tiene formas que practicar y, si no, de palabras del tema
    made.set(k, first(k === 'pairs' ? [conj, support, units] : k === 'extra' ? [conj, units, support] : [units, support], STUDY[k]))
  const study = Object.keys(STUDY).map((k) => made.get(k)).filter((a): a is Activity => !!a)
  study.push(...draw(units, n - study.length - media.filter(Boolean).length, asked))

  // Las de viñetas, canciones y manga se reparten entre las de estudio
  const extras = media.filter((a): a is Activity => !!a)
  const gap = study.length / (extras.length + 1)
  const out: Activity[] = []
  study.forEach((a, i) => {
    out.push(a)
    while (extras.length && i + 1 >= gap * (media.filter(Boolean).length - extras.length + 1)) out.push(extras.shift()!)
  })
  return [...out, ...extras]
}

const topicOf = (s: Subtopic) => +s.id.slice(1, 3)
function focusOf(subs: Subtopic[]): Focus {
  const topics = [...new Set(subs.map((s) => s.id.slice(0, 3)))]
  // El vocabulario de la lección vale para todo el tema
  const ids = subs.flatMap((s) => (s.words ? TOPICS.find((t) => t.id === s.id.slice(0, 3))!.subtopics.map((x) => x.id) : [s.id]))
  return {
    subs: ids, top: Math.max(...subs.map(topicOf)),
    words: new Set(topics.flatMap((t) => TOPIC_WORDS[t] ?? []).map((w) => w.jp)),
    forms: new Set(subs.flatMap((s) => conjTargets(s.id).map((t) => t.form))),
  }
}

/** Test de uno o varios subtemas. */
export function buildSubsTest(subs: Subtopic[], n = TEST_LENGTH, asked?: Asked): Activity[] {
  if (!subs.length) return []
  const focus = focusOf(subs)
  const words = [...new Set(subs.map((s) => s.id.slice(0, 3)))].flatMap((t) => TOPIC_WORDS[t] ?? [])
  return mix(grammarUnits(subs), vocabUnits(words, focus.top), focus, n, asked)
}

/** Test de una o varias categorías de vocabulario. */
export function buildVocabTest(words: VocabWord[], n = TEST_LENGTH): Activity[] {
  return mix(vocabUnits(words), [], { subs: [], top: 10, words: new Set(words.map((w) => w.jp)), forms: new Set() }, n)
}

/** Examen de nivel: 30 actividades mezclando gramática de todos los temas y vocabulario. */
export function buildExam(level: 'N5' | 'N4', n = 30): Activity[] {
  const subs = TOPICS.filter((t) => t.level === level).flatMap((t) => t.subtopics).filter((s) => s.items.length)
  const asked = new Asked()
  const g = buildSubsTest(subs, Math.round(n * 0.7), asked)
  return shuffle([...g, ...draw(vocabUnits(level === 'N4' ? VOCAB : VOCAB.filter((w) => w.src !== 'N4')), n - g.length, asked)])
}
