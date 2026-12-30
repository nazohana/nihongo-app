/** Preguntas de los tests que caben en un reel (lib/pill.ts): las hacen los mismos generadores (lib/engine.ts), con lo ya practicado. Solo las de elegir una respuesta, y con textos cortos */
import { KANJI, KANJI_GROUPS } from '../data/kanji'
import { topicsOf } from '../data/topics'
import { TRAVEL } from '../data/topics/t00'
import { VOCAB, VOCAB_CATS } from '../data/vocab'
import { Asked, drawOne, grammarUnits, hasSign, kanjiUnits, vocabUnits, type Unit } from './engine'
import { toPlain } from './furigana'
import { lessonPrices } from './locks'
import { focusOf } from './mix'
import { visibleTopics } from './modules'
import type { Pill } from './pill'
import { pickFresh, shuffle } from './random'
import { SIGN_KINDS } from './signs'
import { getState, isAudioOff } from './store'
import type { Activity, Subtopic } from './types'
import { hasPic, storyFor } from './visual'

/** Los grupos que ya se han practicado o, si no hay ninguno, el primero: nadie recibe algo que aún no ha visto si puede ser otra cosa */
export const known = (ids: string[]) => { const { completed } = getState(), done = ids.filter((id) => id in completed); return done.length ? done : ids.slice(0, 1) }
/** Las lecciones de gramática abiertas: las ya practicadas o, si no hay, la primera */
export function knownLessons(): Subtopic[] {
  const s = getState(), shut = lessonPrices(s)
  const open = [...visibleTopics(s, 'N5'), ...(s.unlocked.N4 ? topicsOf('N4').slice(0, visibleTopics(s, 'N4').length) : [])].flatMap((t) => t.subtopics).filter((x) => !x.words && x.items.length && !shut.has(x.id))
  const ids = known(open.map((x) => x.id))
  return open.filter((x) => ids.includes(x.id))
}
const knownWords = (ok: (w: (typeof VOCAB)[number]) => boolean) => {
  const cats = known(VOCAB_CATS.map((c) => 'voc-' + c.id)), list = VOCAB.filter((w) => ok(w) && (w.src !== 'N4' || getState().unlocked.N4)), mine = list.filter((w) => cats.includes('voc-' + w.cat))
  return mine.length ? mine : list
}

/** Llevan rōmaji debajo, que ocupa más */
const TRAVEL_NAME = 'Frases para viajar'
const size = (text: string) => toPlain(text).replace(/\s/g, '').length
/** Lo que ocupa: una letra japonesa, el doble que una española */
const wide = (text: string, lang: string) => size(text) * (lang === 'ja' ? 2 : 1)
/** La actividad hecha mini pill; undefined si no es de elegir o no cabe en una pantalla */
function toPill(a: Activity | null | undefined, script: string, lesson?: Subtopic): Pill | undefined {
  if (a?.kind !== 'choice' || a.lines || a.clip || a.panel || a.passage || a.options.length < 3 || a.options.length > 4) return
  const prompt = a.hidePrompt ? '' : a.prompt, pics = !!a.options[0].img
  if (wide(prompt, a.promptLang) > 56 || (!pics && a.options.some((o) => wide(o.text, o.lang) > 40))) return
  // «Repasa: …» es para el test; ahí lo dice el botón de la lección
  // La lectura de un kanji y su ficha dicen dos veces lo que significa
  const note = a.explanation.replace(/ Repasa: .*$/, '').replace(/( y significa «([^»]*)»\.) «[^»]*» significa «\2» .*$/, '$1').replace(/([.。?？!！])»\./g, '$1»')
  if (size(note) > 170) return
  return {
    test: true, script, lesson, title: a.label.replace(/: mira la historieta y responde$/, ''), prompt, ja: a.promptLang === 'ja' || /^[一-龯]/.test(prompt), context: a.context ?? a.hint, speak: a.speak, images: a.images, focus: a.focus,
    stack: !pics && a.options.some((o) => wide(o.text, o.lang) > (script === TRAVEL_NAME ? 14 : a.images ? 26 : 18)),
    options: a.options.map((o) => ({ text: o.text, ja: o.lang === 'ja', correct: o.correct, img: o.img, caption: o.caption })), jp: '', note, refs: a.refs,
  }
}
/** La primera que quepa, de lecciones o palabras al azar */
const TRIES = 12
function first(units: Unit[], kinds: string[], script: string, lesson?: Subtopic) {
  const asked = new Asked()
  for (let i = 0; i < TRIES; i++) {
    const a = drawOne(units, asked, () => kinds, [], true)
    if (!a) return
    const p = toPill(a, script, lesson)
    if (p) return p
  }
}
const inLesson = (src: Unit['src'], kinds: string[], script: string) => {
  for (const sub of shuffle(knownLessons())) {
    const p = first(grammarUnits([sub]).filter((u) => u.src === src && !(u.src === 'grammar' && u.item.hide)), kinds, script, sub)
    if (p) return p
  }
}

const TESTS: Record<string, () => Pill | undefined> = {
  frase: () => inLesson('grammar', ['jpToEs', 'esToJp'], 'Traducción'),
  verbo: () => inLesson('conj', ['build', 'form', 'name', 'base'], 'Conjugación'),
  lectura: () => { const groups = known(KANJI_GROUPS.map((g) => 'kanji-' + g.id)); return first(kanjiUnits(KANJI.filter((k) => groups.includes('kanji-' + k.group))), ['reading'], 'Lectura de kanji') },
  letrero: () => first(vocabUnits(knownWords(hasSign)), SIGN_KINDS.filter((k) => k !== 'signMatch'), 'Carteles'),
  dibujo: () => first(vocabUnits(knownWords(hasPic)), ['picToWord', 'wordToPic'], 'Ilustraciones'),
  escucha: () => (isAudioOff() ? undefined : Math.random() < .5 ? inLesson('grammar', ['listen'], 'Escucha') : first(vocabUnits(knownWords((w) => size(w.jp) <= 9)), ['listen'], 'Escucha')),
  // Unas veces toca escribir en vez de elegir: entonces, otra
  vineta: () => { const subs = knownLessons(); for (let i = 0; i < TRIES; i++) { const p = subs.length ? toPill(storyFor(focusOf(subs)), 'Viñetas') : undefined; if (p) return p } },
  viaje: () => { const p = first(grammarUnits(topicsOf('viaje').flatMap((t) => t.subtopics).filter((s) => s.id.startsWith(TRAVEL))), ['picSay', 'toPic', 'say'], TRAVEL_NAME); return p && { ...p, romaji: true } },
}
/** Una pregunta de los tests. Los tipos se turnan: ninguno vuelve hasta que han salido otros cinco */
export function testPill(): Pill | undefined {
  for (let i = 0; i < TRIES; i++) { const p = TESTS[pickFresh('pill-test', [Object.keys(TESTS)], (x) => x, 5)!](); if (p) return p }
}
