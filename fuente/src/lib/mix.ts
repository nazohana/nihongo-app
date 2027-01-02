/**
 * Tests de temas, subtemas, vocabulario y exámenes: mezclan todos los tipos de actividad (parejas, completar, traducir,
 * escuchar, escribir, ordenar, viñetas, historieta, secuencia, manga y conversación) y no repiten ninguna pregunta. Con 12 cabe una de
 * cada; en los más cortos (lib/pace.ts) los tipos se van turnando de un test al siguiente.
 */
import { TOPICS } from '../data/topics'
import { TRAVEL } from '../data/topics/t00'
import { TOPIC_WORDS, VOCAB } from '../data/vocab'
import { CASUAL_CAT } from '../data/casual'
import { Asked, draw, drawOne, grammarUnits, hasSign, vocabUnits, type Unit } from './engine'
import { gameFor, travelGame } from './games'
import { mangaFor } from './mangas'
import { testLength } from './pace'
import { PLACE_LENGTH, topicIn } from './place'
import { conjTargets } from './practice'
import { sceneFor } from './pictured'
import { shuffle } from './random'
import { isSign, minSigns, SIGN_KINDS } from './signs'
import { getState } from './store'
import { talkFor, travelTalk } from './talks'
import type { Activity, Focus, Subtopic, VocabWord } from './types'
import { hasPic, isIllustrated, minPics, placeStory, sequenceFor, storyFor, teachesPlace } from './visual'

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
/** Orden en el que se turnan los tipos: alterna los de reconocer con los de producir */
const TURNS = ['blank', 'listen', 'write', 'pairs', 'order', 'translate', 'extra']
/** Orden en el que se preparan: primero los que tienen menos frases donde elegir */
const PREPARE = ['order', 'blank', 'write', 'translate', 'listen', 'pairs', 'extra']
/** Cuántos tests se han hecho ya: marca a qué tipos les toca. */
const turn = () => Object.values(getState().log).reduce((n, d) => n + d[0], 0)
/** La lista empezando por el tipo al que le toca, si en cada test caben `n` */
const rotate = <T,>(list: T[], n: number, t: number) => { const at = (t * n) % list.length; return [...list.slice(at), ...list.slice(0, at)] }
/** Se responde con una imagen */
const ANSWER: Kinds = { vocab: ['wordToPic', 'picHear', 'picMatch', 'picOrder'], grammar: ['picAbout', 'picHear'] }
/** Los ejercicios de siempre, con su dibujo. Primero, el que hace las veces del tipo que no ha cabido en el test */
const DRAWN: Record<string, Kinds> = {
  blank: { grammar: ['picBlank'], vocab: ['picGap'] },
  write: { grammar: ['picWrite'], conj: ['picWrite'], vocab: ['picWrite'] },
  order: { grammar: ['picSort'] },
  translate: { grammar: ['picTranslate'], vocab: ['picToWord'] },
  extra: { conj: ['picBuild', 'picForm'], grammar: ['picTranslate'] },
}
const ALL_DRAWN = Object.values(DRAWN).reduce<Kinds>((all, k) => { for (const src of Object.keys(k) as Unit['src'][]) all[src] = [...new Set([...(all[src] ?? []), ...k[src]!])]; return all }, {})
const PICTURE: Kinds = { vocab: ['picToWord', 'wordToPic', 'picMatch', 'picHear', 'picOrder', 'picGap'] }
const SIGNS: Kinds = { vocab: SIGN_KINDS }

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

  // La mitad ilustradas, contando los letreros, un minijuego aparte y el resto de estudio. Si de un tipo no sale nada, entra el siguiente.
  const place = teachesPlace(focus), nMedia = minPics(n) + 1, nStudy = Math.min(TURNS.length, n - nMedia), t = turn()
  const kinds = rotate(TURNS, nStudy, t), mine = kinds.slice(0, nStudy)

  // Primero lo que tiene menos donde elegir; así las demás actividades evitan esas palabras
  const pics = (l: Unit[]) => l.filter((u) => (u.src === 'vocab' ? hasPic(u.item) : u.src === 'grammar' || u.src === 'conj'))
  const mineDrawn = pics(units), moreDrawn = pics(support)
  const make = (...list: Kinds[]) => {
    for (const k of list) for (const fresh of [true, false]) for (const l of [mineDrawn, moreDrawn]) { const a = from(l, k, fresh); if (a) return a }
    return from(vocabUnits(VOCAB.filter((w) => hasPic(w) && w.src !== 'N4')), PICTURE)
  }
  const missing = TURNS.filter((k) => !mine.includes(k) && DRAWN[k]).map((k) => DRAWN[k])
  const answer = () => make(ANSWER), drawn = () => make(...shuffle(missing).slice(0, 1), ALL_DRAWN)
  // Las posiciones llevan siempre su dibujo, y solo uno
  const illustrated = [() => own(storyFor(focus, !place)), answer, () => own(sequenceFor(focus)), drawn, () => own(mangaFor(focus)), () => own(sceneFor(focus))]
  const talk = () => own(talkFor(focus))
  const media: Activity[] = []
  // Leer un letrero, mejor de las palabras del tema
  const signed = (l: Unit[]) => l.filter((u) => u.src === 'vocab' && hasSign(u.item))
  while (media.length < minSigns(n)) { const a = from(signed(units), SIGNS) ?? from(signed(support), SIGNS) ?? from(vocabUnits(VOCAB.filter((w) => hasSign(w) && w.src !== 'N4')), SIGNS); if (!a) break; media.push(a) }
  // Todo test lleva algo que escuchar: si no toca «listen», una conversación seguro; si toca, se turna con las demás ilustradas
  const turns = mine.includes('listen') ? rotate([...illustrated, talk], nMedia - media.length, t) : [talk, ...rotate(illustrated, nMedia - media.length - 1, t)]
  // Y, siempre, un minijuego; detrás de la conversación, que tiene menos donde elegir
  turns.splice(mine.includes('listen') ? 0 : 1, 0, () => gameFor(focus, own) ?? from(vocabUnits(VOCAB.filter((w) => hasPic(w) && w.src !== 'N4')), { vocab: ['picDrag'] }))
  if (place) turns.unshift(() => own(placeStory()))
  for (const next of turns) { const a = media.length < nMedia && next(); if (a) media.push(a) }
  // Si alguna no ha podido salir, otra palabra con su ilustración
  while (media.length < nMedia) { const a = media.length % 2 ? answer() : drawn(); if (!a) break; media.push(a) }

  const conj = units.filter((u) => u.src === 'conj')
  const made = new Map<string, Activity>()
  for (const k of [...PREPARE.filter((x) => mine.includes(x)), ...kinds.slice(nStudy)]) {
    if (made.size === nStudy) break
    // Parejas: de verbo y forma si el subtema tiene formas que practicar y, si no, de palabras del tema
    const a = first(k === 'pairs' ? [conj, support, units] : k === 'extra' ? [conj, units, support] : [units, support], STUDY[k])
    if (a) made.set(k, a)
  }
  const study = Object.keys(STUDY).map((k) => made.get(k)).filter((a): a is Activity => !!a)
  study.push(...draw(units, n - study.length - media.length, asked))

  // Las de viñetas y manga se reparten entre las de estudio
  const extras = shuffle(media)
  const gap = study.length / (extras.length + 1)
  const out: Activity[] = []
  study.forEach((a, i) => {
    out.push(a)
    while (extras.length && i + 1 >= gap * (media.length - extras.length + 1)) out.push(extras.shift()!)
  })
  return [...out, ...extras]
}

const topicNum = (id: string) => +id.slice(1, 3)
const topicOf = (s: Subtopic) => topicNum(s.id)
export function focusOf(subs: Subtopic[]): Focus {
  const topics = [...new Set(subs.map((s) => s.id.slice(0, 3)))]
  // El vocabulario de la lección vale para todo el tema
  const ids = subs.flatMap((s) => (s.words ? TOPICS.find((t) => t.id === s.id.slice(0, 3))!.subtopics.map((x) => x.id) : [s.id]))
  return {
    subs: ids, top: Math.max(...subs.map(topicOf)),
    words: new Set(topics.flatMap((t) => TOPIC_WORDS[t] ?? []).map((w) => w.jp)),
    forms: new Set(subs.flatMap((s) => conjTargets(s.id).map((t) => t.form))),
  }
}

/** Frases para viajar: solo reconocerlas, elegir la que toca y montarlas, sin escribir en japonés, con las ilustraciones de cada situación. De más fácil a más difícil. */
const TRAVEL_KINDS = ['toPic', 'picAbout', 'pairs', 'listen', 'jpToEs', 'picSay', 'picHear', 'talk', 'game', 'say', 'picTranslate', 'esToJp', 'blank', 'picOrder', 'order']
/** Con ilustración: la mitad de las preguntas */
const TRAVEL_PICS = ['picSay', 'toPic', 'picOrder']
/** Orden en el que se turnan: lo que más ayuda a hablar, primero */
const TRAVEL_TURNS = ['say', 'listen', 'pairs', 'order', 'esToJp', 'blank', 'jpToEs']
function buildTravelTest(subs: Subtopic[], n: number): Activity[] {
  const units = grammarUnits(subs), t = turn()
  let asked = new Asked()
  // Un test sí y otro no, una de las ilustradas es una conversación
  const talk = t % 2 ? null : travelTalk(), nPics = minPics(n) + 1
  const pics = Array.from({ length: nPics }, (_, i) => TRAVEL_PICS[(i + t) % TRAVEL_PICS.length])
  const kinds = [...rotate(TRAVEL_TURNS, n, t), ...TRAVEL_TURNS]
  let made: { a: Activity; kind: string }[] = []
  const add = (kind: string) => {
    const a = drawOne(units, asked, () => [kind], [], true) ?? drawOne(units, asked, () => [kind])
    if (a) made.push({ a, kind })
  }
  // Un subtema tiene pocas ilustraciones y no se repiten: si con las de cuatro viñetas no hay para todas, van de una en una; si aun así faltan, sin conversación o, si no la llevaba, con ella
  const tries = [[talk, pics], [talk, []], [null, pics], [null, []], [talk ?? travelTalk(), []], [null, []], [talk ?? travelTalk(), []]] as const
  for (const [k, [chat, list]] of tries.entries()) {
    asked = new Asked()
    made = chat && asked.add(chat) ? [{ a: chat, kind: 'talk' }] : []
    // El minijuego, del subtema; si usa los dibujos que hacen falta para las demás, se elige al final
    const play = () => { const game = travelGame(subs.map((s) => s.id), (a) => (asked.add(a) ? a : null)); if (game) made.push({ a: game, kind: 'game' }) }, last = k >= 5
    if (!last) play()
    for (const kind of [...list.slice(made.length), ...pics.map(() => 'picSay'), 'toPic', 'picAbout', 'picTranslate', 'picHear', 'picTranslate']) if (made.length < nPics - +last) add(kind)
    if (last) play()
    if (made.length === nPics) break
  }
  // Las parejas usan cuatro frases de golpe: se preparan al final para no gastar las de los demás tipos
  const plan = Array.from({ length: n }, (_, i) => kinds[i % TRAVEL_TURNS.length]).sort((a, b) => +(a === 'pairs') - +(b === 'pairs'))
  for (const kind of [...plan, ...kinds]) if (made.length < n) add(kind)
  return made.sort((x, y) => TRAVEL_KINDS.indexOf(x.kind) - TRAVEL_KINDS.indexOf(y.kind)).map((x) => x.a)
}

/** Test de uno o varios subtemas. */
export function buildSubsTest(subs: Subtopic[], n = testLength(), asked?: Asked): Activity[] {
  if (!subs.length) return []
  if (subs.every((s) => s.id.startsWith(TRAVEL))) return buildTravelTest(subs, n)
  const focus = focusOf(subs)
  const words = [...new Set(subs.map((s) => s.id.slice(0, 3)))].flatMap((t) => TOPIC_WORDS[t] ?? [])
  return mix(grammarUnits(subs), vocabUnits(words, focus.top), focus, n, asked)
}

/** Test de una o varias categorías de vocabulario. */
export function buildVocabTest(words: VocabWord[], n = testLength()): Activity[] {
  return mix(vocabUnits(words), [], { subs: [], top: 10, words: new Set(words.map((w) => w.jp)), forms: new Set() }, n)
}

/** De vocabulario, sin ilustración */
const PLAIN = Object.values(STUDY).flatMap((k) => k.vocab ?? [])
/** Actividades de «Practicar N5» y «Practicar N4» */
export const PRACTICE_LENGTH = { N5: PLACE_LENGTH, N4: 20 } as const
/** Práctica de un nivel entero: mezcla gramática de todos los temas y vocabulario. La del N5, si parece fácil, sirve además para avanzar en la Ruta (lib/place.ts): lo que queda por elegir sale de los temas con menos preguntas. */
export function buildExam(level: 'N5' | 'N4', n: number = PRACTICE_LENGTH[level]): Activity[] {
  const subs = TOPICS.filter((t) => t.level === level).flatMap((t) => t.subtopics).filter((s) => s.items.length)
  const asked = new Asked()
  const g = buildSubsTest(subs, Math.round(n * 0.7), asked)
  const words = vocabUnits(VOCAB.filter((w) => w.cat !== CASUAL_CAT && (level === 'N4' || w.src !== 'N4'))), withPic = words.filter((u) => u.src === 'vocab' && hasPic(u.item))
  // De las de vocabulario, primero las ilustradas que falten para llegar al mínimo
  const withSign = words.filter((u) => u.src === 'vocab' && hasSign(u.item))
  while (g.length < n && g.filter(isIllustrated).length < minPics(n)) {
    const [list, kinds] = g.filter(isSign).length < minSigns(n) ? [withSign, SIGNS] : [withPic, PICTURE]
    const a = drawOne(list, asked, (src) => kinds[src], [], true) ?? drawOne(list, asked, (src) => kinds[src])
    if (!a) break
    g.push(a)
  }
  if (level === 'N5') {
    const topics = TOPICS.filter((t) => t.level === level), count = new Map(topics.map((t) => [t.id, 0]))
    const tally = (a: Activity) => { const id = topicIn(a); if (id) count.set(id, count.get(id)! + 1) }
    g.forEach(tally)
    while (g.length < n) {
      const t = shuffle(topics).sort((a, b) => count.get(a.id)! - count.get(b.id)!)[0], own = vocabUnits(TOPIC_WORDS[t.id] ?? [], topicNum(t.id))
      const [a] = draw(own.length ? own : grammarUnits(t.subtopics), 1, asked, own.length ? PLAIN : undefined)
      if (!a) break
      g.push(a)
      // También cuando sale una palabra de un tema anterior: así no se insiste en el mismo
      count.set(t.id, count.get(t.id)! + 1)
    }
  }
  // Las ilustradas ya están: el resto, sin dibujo
  return shuffle([...g, ...draw(words, n - g.length, asked, PLAIN)])
}
