/** Preguntas de los tests que caben en un reel (lib/pill.ts): las hacen los mismos generadores (lib/engine.ts), con lo ya practicado. Solo las de elegir una respuesta, y con textos cortos */
import { KANA, KANA_GROUPS } from '../data/kana'
import { KANJI, KANJI_GROUPS } from '../data/kanji'
import { topicsOf } from '../data/topics'
import { TRAVEL } from '../data/topics/t00'
import { VOCAB, VOCAB_CATS } from '../data/vocab'
import { Asked, drawOne, grammarUnits, hasSign, kanaUnits, kanjiUnits, vocabUnits, type Unit } from './engine'
import { coverAct, coverKind } from './covers'
import { toPlain } from './furigana'
import { gameFor, gameSub, travelGame } from './games'
import { lessonPrices } from './locks'
import { mangaById, mangaFor } from './mangas'
import { focusOf } from './mix'
import { visibleTopics } from './modules'
import type { Pill } from './pill'
import { pickFresh, shuffle } from './random'
import { placeSign, SIGN_KINDS } from './signs'
import { getSettings, getState, isAudioOff } from './store'
import { hardness } from './traps'
import type { Activity, Subtopic } from './types'
import { hasPic, shortEs, storyFor } from './visual'

/** Los grupos que ya se han practicado o, si no hay ninguno, el primero: nadie recibe algo que aún no ha visto si puede ser otra cosa. Según la dificultad (lib/difficulty.ts), con los siguientes, uno por paso, o solo los primeros: la mitad o un tercio */
export const known = (ids: string[], hard = hardness()) => {
  const { completed } = getState(), done = ids.filter((id) => id in completed)
  if (!done.length) return ids.slice(0, 1 + Math.max(0, hard))
  return hard > 0 ? [...done, ...ids.filter((id) => !(id in completed)).slice(0, hard)] : done.slice(0, Math.ceil(done.length / (1 - hard)))
}
/** Las lecciones de gramática abiertas: las ya practicadas o, si no hay, la primera. Las siguientes del N5 se prueban por la Ruta (trialStep, en lib/routeReels.ts) */
export function knownLessons(): Subtopic[] {
  const s = getState(), shut = lessonPrices(s)
  const open = [...visibleTopics(s, 'N5'), ...(s.unlocked.N4 ? topicsOf('N4').slice(0, visibleTopics(s, 'N4').length) : [])].flatMap((t) => t.subtopics).filter((x) => !x.words && x.items.length && !shut.has(x.id))
  const all = open.map((x) => x.id), n4 = new Set(topicsOf('N4').flatMap((t) => t.subtopics.map((x) => x.id))), hard = hardness()
  const ids = [...known(all, Math.min(0, hard)), ...(hard > 0 ? all.filter((id) => n4.has(id) && !(id in s.completed)).slice(0, hard) : [])]
  return open.filter((x) => ids.includes(x.id))
}
const knownWords = (ok: (w: (typeof VOCAB)[number]) => boolean) => {
  const cats = known(VOCAB_CATS.map((c) => 'voc-' + c.id)), list = VOCAB.filter((w) => ok(w) && (w.src !== 'N4' || getState().unlocked.N4)), mine = list.filter((w) => cats.includes('voc-' + w.cat))
  return mine.length ? mine : list
}

/** Llevan rōmaji debajo, que ocupa más */
const TRAVEL_NAME = 'Frases para viajar'
const STORIES = 'Viñetas'
const size = (text: string) => toPlain(text).replace(/\s/g, '').length
/** Lo que ocupa: una letra japonesa, el doble que una española */
export const wide = (text: string, lang: string) => size(text) * (lang === 'ja' ? 2 : 1)
/** Lo más largo que cabe encima del título, junto a su experiencia */
const SECTION_MAX = 28
/** Lo que va encima del título: siempre su sección, y de qué parte. Nunca el patrón de la lección ni nada en japonés, que daría la respuesta */
export function sectionName(section: string, part = ''): string {
  // «Contadores: まい, だい…» y «Adjetivos い»; lo largo se queda en lo primero: «La ciudad y el transporte»
  const clean = part.split(/[:,]/)[0].replace(/[\u3040-\u30ff\u4e00-\u9fff〜]+/g, '').trim(), all = `${section} · ${clean}`
  return !clean ? section : all.length > SECTION_MAX ? `${section} · ${clean.split(/ [ye] /)[0]}` : all
}
/** Los temas que se llaman como lo que se habla; los demás llevan el nombre de su gramática («Forma て», «Pasiva…») */
const THEMES = topicsOf('N5').slice(0, 10)
export const lessonSection = (sub: Subtopic) => sectionName('Gramática', THEMES.find((t) => t.subtopics.some((x) => x.id === sub.id))?.title ?? (topicsOf('N4').some((t) => t.subtopics.some((x) => x.id === sub.id)) ? 'N4' : 'N5'))

/** Toda la pregunta en el titular. `prompt` y `context`, solo lo que sigue haciendo falta debajo */
export function headline(label: string, prompt: string, ja: boolean, context?: string, panels?: boolean): { title: string; titleJa?: true; prompt: string; context?: string } {
  const quote = (t: string) => `«${t.trim().replace(/([^.])\.$/, '$1')}»`
  if (prompt && !ja) {
    if (label === '¿Qué dices?') return { title: `${prompt} ${label}`, prompt: '' }
    // «¡Bienvenido/a! (al entrar en una tienda)»
    if (label === '¿Qué te dicen?') { const [, said, when] = /^(.*?)(?: \((.*)\))?$/.exec(prompt)!; return { title: `¿Cómo te dicen ${quote(said)}${when ? ' ' + when : ''}?`, prompt: '' } }
    if (label === '¿En qué cartel lo pone?') return { title: `¿En qué cartel pone ${quote(prompt)}?`, prompt: '' }
    if (label === 'Elige la traducción correcta') return { title: `¿Cómo se dice ${quote(prompt)}?`, prompt: '' }
  }
  // Una historieta: lo que se pregunta es la frase, y su nombre puede dar la respuesta
  if (panels && ja && prompt) return { title: prompt, titleJa: true, prompt: '' }
  if (/^Lectura|^¿Cómo se lee «/.test(label)) return { title: '¿Cómo se lee?', prompt, context }
  const from = /^Viene de (\S+) \((.*)\)$/.exec(context ?? '')
  if (from) return { title: `Viene de ${from[1]}, «${shortEs(from[2].replace(/ \(.*$/, ''))}». ${label}`, prompt }
  if (context && /^(Conjuga: |Elige la )/.test(label)) return { title: `${label.replace('Conjuga: ', 'Elige la ')} de «${shortEs(context)}»`, prompt }
  return { title: label, prompt, context }
}

/** Un minijuego: la instrucción, en japonés, es el titular. Las que no dejarían sitio al dibujo no salen */
const GAME_TEXT = 40
function gamePill(a: Extract<Activity, { kind: 'game' }>, script: string, lesson?: Subtopic): Pill | undefined {
  if (!a.list && size(a.prompt) > GAME_TEXT) return
  return { act: a, test: true, game: a, script, lesson, ja: true, ...(a.list ? { title: a.label } : { title: a.prompt, titleJa: true as const }), prompt: '', options: [], jp: '', note: a.explanation, refs: a.refs }
}
/** Un manga: se lee en el propio reel, paso a paso, y solo se hace su primera pregunta */
function mangaPill(a: Extract<Activity, { kind: 'manga' }>): Pill {
  const ask = a.steps[0]
  return { act: { ...a, steps: [ask] }, manga: a.manga, test: true, script: `Manga · ${mangaById(a.manga)!.title}`, title: ask.q, prompt: '', ja: false, stack: true, options: ask.options.map((o) => ({ text: o.text, ja: false, correct: !!o.correct })), jp: '', note: ask.why, refs: a.refs }
}
/** La actividad hecha mini pill; undefined si no es de elegir o no cabe en una pantalla */
export function toPill(a: Activity | null | undefined, script: string, lesson?: Subtopic): Pill | undefined {
  if (a?.kind === 'game') return gamePill(a, script, lesson)
  if (a?.kind === 'manga') return mangaPill(a)
  if (a?.kind !== 'choice' || a.lines || a.clip || a.panel || a.passage || a.options.length < 3 || a.options.length > 4) return
  // La frase de completar trae la respuesta entre corchetes. El hueco no se parte entre dos líneas
  const prompt = a.hidePrompt ? '' : a.prompt.replace(/\[[^\]]*\]/g, '＿\u2060＿'), pics = !!a.options[0].img, ja = a.promptLang === 'ja' || /^[一-龯]/.test(prompt)
  if (wide(prompt, a.promptLang) > 56 || (!pics && a.options.some((o) => wide(o.text, o.lang) > 40))) return
  // Con rōmaji, cuatro frases largas y una ilustración no caben en una pantalla
  if (a.images && getSettings().showRomaji && a.options.some((o) => o.lang === 'ja' && size(o.text) > 13)) return
  // «Repasa: …» es para el test; ahí lo dice el botón de la lección
  // La lectura de un kanji y su ficha dicen dos veces lo que significa
  const note = a.explanation.replace(/ Repasa: .*$/, '').replace(/( y significa «([^»]*)»\.) «[^»]*» significa «\2» .*$/, '$1').replace(/([.。?？!！])»\./g, '$1»')
  if (size(note) > 170) return
  return {
    act: a, test: true, script, lesson, ja, ...headline(a.label.replace(/: mira la historieta y responde$/, ''), prompt, ja, a.context ?? a.hint, !!a.images && script === STORIES), gap: prompt.includes('＿') ? a.prompt : undefined, speak: a.speak, images: a.images, focus: a.focus,
    stack: !pics && a.options.some((o) => wide(o.text, o.lang) > (script === TRAVEL_NAME ? 14 : a.images ? 26 : 18)),
    options: a.options.map((o) => ({ text: o.text, ja: o.lang === 'ja', correct: o.correct, img: o.img, caption: o.caption })), jp: '', note, refs: a.refs,
  }
}
/** La primera que quepa, de lecciones o palabras al azar */
const TRIES = 12
export function first(units: Unit[], kinds: string[], script: string, lesson?: Subtopic) {
  const asked = new Asked()
  for (let i = 0; i < TRIES; i++) {
    const a = drawOne(units, asked, () => kinds, [], true)
    if (!a) return
    const p = toPill(a, script, lesson)
    if (p) return p
  }
}
const inLesson = (src: Unit['src'], kinds: string[]) => {
  for (const sub of shuffle(knownLessons())) {
    const p = first(grammarUnits([sub]).filter((u) => u.src === src && !(u.src === 'grammar' && u.item.hide)), kinds, lessonSection(sub), sub)
    if (p) return p
  }
}

/** Los kana ya practicados de ese alfabeto */
const knownKana = (script: 'hira' | 'kata') => { const groups = known(KANA_GROUPS.map((g) => g.id).filter((id) => id.startsWith(script))); return KANA.filter((k) => groups.includes(k.group)) }
const signKana = (script: 'hira' | 'kata', name: string) => () => first(kanaUnits(knownKana(script)), ONE_SIGN, name)
const ONE_SIGN = SIGN_KINDS.filter((k) => k !== 'signMatch')

const cover = (script: 'hira' | 'kata' | 'kanji', name: string) => () => { const a = coverAct(script); return a ? toPill(a, `${name} · ${coverKind(a)}`) : undefined }

const DRAG = ['picDrag']
const kanaGame = (script: 'hira' | 'kata', name: string) => () => first(kanaUnits(knownKana(script)), DRAG, name)
const knownKanji = () => { const groups = known(KANJI_GROUPS.map((g) => 'kanji-' + g.id)); return kanjiUnits(KANJI.filter((k) => groups.includes('kanji-' + k.group))) }
/** Uno de los escritos a mano, de lo ya practicado */
function lessonGame() {
  const subs = knownLessons()
  if (!subs.length) return
  const a = gameFor(focusOf(subs), (x) => (gamePillOf(x) ? x : null))
  return a ? gamePillOf(a) : undefined
}
function gamePillOf(a: Activity) {
  const sub = [...topicsOf('N5'), ...topicsOf('N4')].flatMap((t) => t.subtopics).find((x) => x.id === gameSub(a.refs[0].id))
  return toPill(a, sub ? lessonSection(sub) : 'Gramática', sub)
}

export const TESTS = {
  juegoHira: kanaGame('hira', 'Hiragana'),
  juegoKata: kanaGame('kata', 'Katakana'),
  juegoKanji: () => first(knownKanji(), DRAG, 'Kanji'),
  juegoPalabra: () => first(vocabUnits(knownWords(hasPic)), DRAG, 'Vocabulario'),
  juego: lessonGame,
  juegoViaje: () => { const p = toPill(travelGame([], (x) => (toPill(x, TRAVEL_NAME) ? x : null)), TRAVEL_NAME); return p && { ...p, romaji: true as const } },
  portadaHira: cover('hira', 'Hiragana'),
  portadaKata: cover('kata', 'Katakana'),
  portadaKanji: cover('kanji', 'Kanji'),
  letreroHira: signKana('hira', 'Hiragana'),
  letreroKata: signKana('kata', 'Katakana'),
  sitio: () => toPill(placeSign(), 'Katakana · Sitios'),
  frase: () => inLesson('grammar', ['jpToEs', 'esToJp']),
  verbo: () => inLesson('conj', ['build', 'form', 'name', 'base']),
  lectura: () => first(knownKanji(), ['reading'], 'Kanji'),
  letrero: () => first(vocabUnits(knownWords(hasSign)), ONE_SIGN, 'Vocabulario'),
  dibujo: () => first(vocabUnits(knownWords(hasPic)), ['picToWord', 'wordToPic'], 'Vocabulario'),
  escucha: () => (isAudioOff() ? undefined : Math.random() < .5 ? inLesson('grammar', ['listen']) : first(vocabUnits(knownWords((w) => size(w.jp) <= 9)), ['listen'], 'Vocabulario')),
  // Unas veces toca escribir en vez de elegir: entonces, otra
  vineta: () => { const subs = knownLessons(); for (let i = 0; i < TRIES; i++) { const p = subs.length ? toPill(storyFor(focusOf(subs)), STORIES) : undefined; if (p) return p } },
  manga: () => { const subs = knownLessons(); return subs.length ? toPill(mangaFor(focusOf(subs)), '') : undefined },
  viaje: () => { const p = first(grammarUnits(topicsOf('viaje').flatMap((t) => t.subtopics).filter((s) => s.id.startsWith(TRAVEL))), ['picSay', 'toPic', 'say'], TRAVEL_NAME); return p && { ...p, romaji: true as const } },
}
