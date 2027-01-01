/**
 * Historietas de 4 páginas con un quiz de 5 preguntas. Cada semana hay una en Temas y otra a la venta en la tienda (lib/weekly.ts).
 * Están en content/historietas.txt y van dentro de la app, así que funcionan sin conexión. Se elige una sin leer del nivel de la persona,
 * la que más palabras falladas y aprendidas tenga, y una de esas palabras rellena su ranura.
 */
import raw from '../../content/historietas.txt?raw'
import { WORD_PICS } from '../data/scenes'
import { TOPIC_WORDS, VOCAB } from '../data/vocab'
import { toKana, toPlain } from './furigana'
import { chunksOf } from './order'
import { shuffle } from './random'
import type { State } from './store'
import type { Activity, ItemRef, VocabWord } from './types'
import { phraseRefs, tokenize } from './words'

/** Caracteres de cada página como máximo, sin contar las lecturas */
export const PAGE_MAX = 60
const SLOT = '＊'

/** Palabras que pueden ir en la ranura, con su traducción dentro de una frase. Todas tienen dibujo (WORD_PICS). */
const SLOTS: Record<string, Record<string, string>> = {
  comida: { 魚: 'pescado', 肉: 'carne', 野菜: 'verdura', 果物: 'fruta', 卵: 'huevos', パン: 'pan', すし: 'sushi', ラーメン: 'ramen', カレー: 'curry', りんご: 'manzanas', ご飯: 'arroz' },
  bebida: { 水: 'agua', お茶: 'té', 牛乳: 'leche', コーヒー: 'café' },
  lugar: { 駅: 'la estación', 銀行: 'el banco', 郵便局: 'la oficina de correos', 図書館: 'la biblioteca', 公園: 'el parque', 学校: 'la escuela', 病院: 'el hospital', お寺: 'el templo', 映画館: 'el cine', スーパー: 'el supermercado' },
  animal: { 犬: 'un perro', 猫: 'un gato', 鳥: 'un pájaro', 牛: 'una vaca', 馬: 'un caballo', 豚: 'un cerdo', うさぎ: 'un conejo', ぞう: 'un elefante' },
  cosa: { 本: 'un libro', かばん: 'un bolso', かぎ: 'una llave', 時計: 'un reloj', かさ: 'un paraguas', 鉛筆: 'un lápiz', 写真: 'una foto', ぼうし: 'un sombrero', めがね: 'unas gafas', くつ: 'unos zapatos', シャツ: 'una camisa' },
  vehiculo: { 電車: 'tren', バス: 'autobús', 自転車: 'bici', 車: 'coche', タクシー: 'taxi', 飛行機: 'avión' },
}

interface Line { jp: string; es: string }
interface Page extends Line { pic: string }
interface Question { q: Line; a: Line; wrong: Line[]; page: number }
export interface Story { id: string; level: number; title: string; /** Descripción de su tarjeta */ about: string; slot: string; not: string[]; pages: Page[]; ask: Question; quiz: Question }

function parse(): Story[] {
  const out: Story[] = []
  for (const line of raw.split('\n')) {
    if (!line.trim() || line.startsWith('//')) continue
    const f = line.replace(/^[@*?-]/, '').split('|').map((x) => x.trim())
    const st = out[out.length - 1]
    if (line[0] === '@') out.push({ id: f[0], level: +f[1], title: f[2], about: '', slot: f[3], not: f[4] ? f[4].split(',') : [], pages: [], ask: null!, quiz: null! })
    else if (line[0] === '>') st.about = line.slice(1).trim()
    else if (line[0] === '*') st.ask = { q: { jp: f[0], es: f[1] }, a: { jp: f[2], es: f[3] }, wrong: [], page: st.pages.findIndex((p) => p.jp.includes(SLOT)) }
    else if (line[0] === '?') st.quiz = { page: +f[0] - 1, q: { jp: f[1], es: f[2] }, a: { jp: f[3], es: f[4] }, wrong: [] }
    else if (line[0] === '-') st.quiz.wrong.push({ jp: f[0], es: f[1] })
    else st.pages.push({ pic: f[0], jp: f[1], es: f[2] })
  }
  return out
}
let all: Story[] | null = null
export const stories = () => (all ??= parse())

/* ---------- la ranura ---------- */
const BY_JP = new Map<string, VocabWord>()
const wordOf = (plain: string) => {
  if (!BY_JP.size) for (const w of VOCAB) { const k = toPlain(w.jp); if (!BY_JP.has(k)) BY_JP.set(k, w) }
  return BY_JP.get(plain)!
}
/** Palabras de su tipo que no salen ya en la historia. `fits`: solo las que además quedan bien en la frase. */
export function slotWords(st: Story, fits: boolean): string[] {
  const text = st.pages.map((p) => toPlain(p.jp)).join()
  return Object.keys(SLOTS[st.slot]).filter((k) => !text.includes(k) && !text.includes(toKana(wordOf(k).jp)) && !(fits && st.not.includes(k)))
}
const put = (x: Line, slot: string, k: string): Line => ({
  jp: x.jp.replaceAll(SLOT, wordOf(k).jp),
  es: x.es.replaceAll(SLOT, SLOTS[slot][k]).replace(/\b([Aa]|[Dd]e) el\b/g, (_, p: string) => p + 'l'),
})

/* ---------- qué historia toca ---------- */
type Progress = Pick<State, 'completed' | 'review' | 'unlocked'>
/** Palabras aprendidas (de los temas y categorías con algún test hecho) y falladas o marcadas, y el tema más alto al que se ha llegado. */
export function knownWords({ completed, review, unlocked }: Progress) {
  const learned = new Set<string>(), failed = new Set<string>()
  let top = unlocked.N4 ? 13 : 0
  for (const id of Object.keys(completed)) {
    const topic = id.match(/^t\d\d/)?.[0]
    if (topic) { top = Math.max(top, +topic.slice(1)); for (const w of TOPIC_WORDS[topic] ?? []) learned.add(w.jp) }
    else if (id.startsWith('voc-')) for (const w of VOCAB) if (w.cat === id.slice(4)) learned.add(w.jp)
  }
  for (const { ref } of Object.values(review)) {
    if (ref.src === 'vocab') { const w = VOCAB.find((v) => v.id === ref.id); if (w) failed.add(w.jp) }
    else if (ref.src === 'word') failed.add(ref.jp)
    else if (ref.src === 'conj') failed.add(ref.base)
  }
  return { learned, failed, top }
}

/** Número fijo para cada texto: desempata siempre igual, para que la historia no cambie cada vez que se abre la app. */
const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261)
const best = <T,>(list: T[], score: (x: T) => number, id: (x: T) => string) =>
  [...list].sort((a, b) => score(b) - score(a) || hash(id(a)) - hash(id(b)))[0]

/** Sin nada estudiado salen las de los primeros temas */
const FIRST = 4
const worthIn = (s: Progress) => {
  const { learned, failed, top } = knownWords(s)
  return { top, worth: (jp: string) => (failed.has(jp) ? 4 : 0) + (learned.has(jp) ? 1 : 0) }
}
/** La mejor para esa semana entre las de la lista. Si ninguna es de su nivel, la más fácil. */
export function choose(list: Story[], s: Progress, week: string): Story | undefined {
  const { top, worth } = worthIn(s)
  const fit = list.filter((x) => x.level <= Math.max(top, FIRST))
  const score = (x: Story) => {
    const words = new Set(x.pages.flatMap((p) => tokenize(p.jp.replaceAll(SLOT, ''))).flatMap((t) => (t.entry ? [t.entry.jp] : [])))
    return [...words].reduce((n, w) => n + worth(w), 0) + Math.max(0, ...slotWords(x, true).map((k) => worth(wordOf(k).jp)))
  }
  return fit.length ? best(fit, score, (x) => week + x.id) : best(list, (x) => -x.level, (x) => week + x.id)
}
export function chooseWord(story: Story, s: Progress, week: string): string {
  const { worth } = worthIn(s)
  return best(slotWords(story, true), (k) => worth(wordOf(k).jp), (k) => week + k)
}

/* ---------- historieta y quiz ---------- */
export interface ComicPage extends Page { /** Dibujo de la palabra de la ranura */ inset?: string }
export interface Comic { title: string; pages: ComicPage[]; /** De «Conoce más sobre Japón»: se lee en un pergamino que se desenrolla */ scroll?: true }

export function buildComic(story: Story, word: string): Comic {
  const pages = story.pages.map((p) => ({ pic: p.pic, ...put(p, story.slot, word), ...(p.jp.includes(SLOT) && { inset: WORD_PICS[word][0] }) }))
  return { title: story.title, pages }
}

const refsIn = (jp: string): ItemRef[] => phraseRefs(tokenize(jp))
const sentences = (s: string, end: RegExp) => s.split(end).map((x) => x.trim()).filter(Boolean)
/** Frases de la historia que se pueden ordenar, cada una con su traducción */
export function orderable(pages: Line[]): Line[] {
  return pages.filter((p) => !/[「」]/.test(p.jp)).flatMap((p) => {
    const jp = sentences(p.jp, /(?<=[。！？])/), es = sentences(p.es, /(?<=[.!?])\s+/)
    return jp.length === es.length ? jp.map((x, i) => ({ jp: x, es: es[i] })) : []
  }).filter((x) => /。$/.test(x.jp) && chunksOf(x.jp))
}

function choice(label: string, { q, a, wrong }: Omit<Question, 'page'>, from: Line, refs: ItemRef[], images?: string[]): Activity {
  return {
    kind: 'choice', label, prompt: q.jp, promptLang: 'ja', hint: q.es, images,
    options: shuffle([{ text: a.jp, lang: 'ja' as const, correct: true }, ...wrong.map((w) => ({ text: w.jp, lang: 'ja' as const, correct: false, why: `«${w.jp}» significa «${w.es}».` }))]),
    explanation: `En la historia: «${from.jp}» («${from.es}»)`, means: [q, a], refs,
  }
}

const textRef = (story: Story, word: string, what: 'orden' | 'quiz'): ItemRef => ({ src: 'text', id: `historieta:${story.id}:${word}:${what}` })
const wholeText = (pages: Line[]): Line => ({ jp: pages.map((p) => p.jp).join(''), es: pages.map((p) => p.es).join(' ') })
/** Qué frase de cada página cuenta su viñeta, en las historias en las que no es siempre la primera (0) */
const TOLD: Record<string, string> = {
  manana: '1001', pescado: '0100', domingo: '1000', gato: '2000', parque: '0101', amigos: '1100', futbol: '1000', tarde: '1000', lluvia: '1010', cumple: '1010', fuji: '1000', bolsas: '1000',
  montana: '0101', lapiz: '1100', autobus: '0100', pintor: '1000', carrera: '0001', biblioteca: '0010', excursion: '1010', aventura: '0001', findes: '0001', ayuda: '0100', ahorro: '0100', reto: '0011',
  pesca: '0010', primavera: '1000', abuela: '1000',
}
/** Las frases de un texto; lo que va entre comillas no se parte */
const told = (s: string, quote: RegExp, end: RegExp) => {
  const kept: string[] = []
  return sentences(s.replace(quote, (q) => `\u0001${kept.push(q) - 1}\u0002`), end).map((x) => x.replace(/\u0001(\d+)\u0002/g, (_, i) => kept[+i]))
}
/** La historia en corto, una frase por viñeta: con menos texto, la letra es más grande. Ya se ha leído entera antes */
export function shortText(id: string, pages: Line[]): Line {
  const lines = pages.map((p, i): Line => {
    const jp = told(p.jp, /「[^」]*」/g, /(?<=[。！？])|(?<=\u0002)(?!\s*[と、])/), es = told(p.es, /«[^»]*»/g, /(?<=[.!?…])\s+|(?<=\u0002)\s+(?=[A-ZÁÉÍÓÚ¿¡\u0001])/), n = +(TOLD[id]?.[i] ?? 0)
    return jp.length === es.length && jp[n] ? { jp: jp[n], es: es[n] } : p
  })
  // Sin enlaces al empezar y sin repetir quién es
  lines[0] = { jp: lines[0].jp.replace(/^(でも|それから|そして|それで)、/, ''), es: lines[0].es.replace(/^(Pero|Luego|Y|Por eso),? (.)/, (_, _w, c) => c.toUpperCase()) }
  return { jp: lines.map((l, i) => (i && lines[i - 1].jp.startsWith('クコさんは') ? l.jp.replace(/^クコさんは\s*/, '') : l.jp)).join(''), es: lines.map((l) => l.es).join(' ') }
}
/** Poner las viñetas en orden */
export function comicOrder(story: Story, word: string, { pages }: Comic): Activity {
  const text = shortText(story.id, pages), steps = pages.map((p) => p.pic)
  return { kind: 'sequence', label: 'Lee la historia y pon las viñetas en orden', prompt: text.jp, es: text.es, steps, images: shuffle(steps), explanation: text.es, means: [{ es: text.es }], refs: [textRef(story, word, 'orden')] }
}
/** Qué pasa en la historia. En Repaso no se acaba de leer: va con el texto. */
export function comicAsk(story: Story, word: string, { pages }: Comic, reread = false): Activity {
  const { quiz } = story
  return { ...choice('¿Qué pasa en la historia?', quiz, pages[quiz.page], [textRef(story, word, 'quiz'), ...refsIn(quiz.a.jp)], pages.map((p) => p.pic)), ...(reread && { passage: wholeText(pages).jp }) }
}

/** Las 5 preguntas: ordenar las viñetas, comprensión, escuchar, la palabra de la ranura y ordenar una frase. */
export function comicQuiz(story: Story, word: string, comic: Comic): Activity[] {
  const { slot, ask, quiz } = story, { pages } = comic
  const order = comicOrder(story, word, comic), comprehension = comicAsk(story, word, comic)

  const wrongWords = shuffle(slotWords(story, false).filter((k) => k !== word)).slice(0, 3)
  const ref: ItemRef[] = [{ src: 'vocab', id: wordOf(word).id }]
  const slotPage = pages[ask.page]
  const at = story.pages[ask.page].jp
  const mine = put({ jp: SLOT, es: SLOT }, slot, word)
  const gap: Activity = Math.random() < 0.5
    ? choice('¿Lo recuerdas? Responde sobre la historia', { q: ask.q, a: put(ask.a, slot, word), wrong: wrongWords.map((k) => put(ask.a, slot, k)) }, slotPage, ref)
    : {
      kind: 'choice', label: 'Completa la frase de la historia', prompt: put({ jp: at.replace(SLOT, `[${SLOT}]`), es: '' }, slot, word).jp, promptLang: 'ja', muted: true, context: slotPage.es,
      options: shuffle([word, ...wrongWords].map((k) => ({ text: wordOf(k).jp, lang: 'ja' as const, correct: k === word, why: k === word ? undefined : `«${wordOf(k).jp}» significa «${wordOf(k).es}».` }))),
      explanation: `«${mine.jp}» significa «${wordOf(word).es}».`, refs: ref,
    }

  // La página que se escucha no es la de la pregunta de comprensión ni la de la ranura
  const heard = shuffle(pages.filter((_, i) => i !== quiz.page && i !== ask.page))[0]
  const listenBase = {
    kind: 'choice' as const, prompt: heard.jp, promptLang: 'ja' as const,
    options: shuffle(pages.map((p) => ({ text: p.es, lang: 'es' as const, correct: p === heard, why: p === heard ? undefined : `Eso se dice «${p.jp}»` }))),
    explanation: `«${heard.jp}» significa «${heard.es}»`, refs: refsIn(heard.jp),
  }
  const listen: Activity = { ...listenBase, label: 'Escucha y elige qué parte de la historia es', speak: heard.jp, hidePrompt: true, alt: { ...listenBase, label: '¿Qué parte de la historia es?' } }

  const lines = orderable(pages), other = lines.filter((l) => !heard.jp.includes(l.jp))
  const line = shuffle(other.length ? other : lines)[0]
  const chunks: Activity = { kind: 'order', label: 'Ordena esta frase de la historia', prompt: line.es, chunks: chunksOf(line.jp)!, decoys: [], explanation: `La frase es «${line.jp}».`, refs: refsIn(line.jp) }

  return [comprehension, listen, gap, chunks, order]
}
