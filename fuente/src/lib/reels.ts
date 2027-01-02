/**
 * Los reels de Home («¿Qué te apetece estudiar?»): una lección de cada categoría, en el orden de los gustos de cada persona (reelsOf). Salen de las rutas abiertas y de las demás secciones.
 * De la Ruta, solo las lecciones a las que ya se ha llegado: las demás salen en el buscador, con su precio.
 */
import type { QuizSpec } from '../components/Quiz'
import { cardOf } from '../components/NextStop'
import { KANA, KANA_GROUPS } from '../data/kana'
import { KANJI, KANJI_GROUPS } from '../data/kanji'
import { SONGS } from '../data/songs'
import { ZONES, type Zone } from '../data/route'
import { SUB_DESC } from '../data/subinfo'
import { TOPICS, topicsOf } from '../data/topics'
import { TRAVEL, TRAVEL_DESC } from '../data/topics/t00'
import { VOCAB_CATS } from '../data/vocab'
import { hitRate } from './bots'
import { buildKanaTest, buildKanjiTest } from './engine'
import { isMoreDone, moreSpec, songSpec, storySpec } from './extras'
import { toKana } from './furigana'
import { hasContent, isLearned, subTest } from './lesson'
import { themes } from './mission'
import { KIND_NAME, legendKey, legendPic, legends, legendSpec } from './legends'
import { catSpec, wordsOf } from './missions'
import { lessonPrices } from './locks'
import { visibleTopics } from './modules'
import { testLength } from './pace'
import { shuffle } from './random'
import { stepsOf, testOf } from './route'
import type { State } from './store'
import type { Song, Topic } from './types'
import { weekOf } from './badges'
import { stories, type Story } from './stories'
import { shortEs } from './visual'
import { CATEGORIES, placeOf, tastesOf, type Category } from './tastes'
import { songAbout, songId, storyId, weeklySong, weeklyStories } from './weekly'

export interface Reel {
  id: string
  /** Sobre el dibujo: 14 letras como mucho */
  tag: string
  /** Tema de la Ruta cuya trama lleva de fondo (lib/pattern.ts) */
  back: string
  img: string
  /** El dibujo va sin fondo, así que sin marco */
  cut?: boolean
  /** A qué tema pertenece */
  over: string
  title: string
  text: string
  /** Lo que sigue a «Estudiar» en el botón */
  what: string
  /** Se hace en la Ruta: al aprobarla queda hecha también allí */
  route?: boolean
  done: (s: State) => boolean
  spec: (s: State) => QuizSpec
}

const LONGEST = 24
const passed = (id: string) => (s: State) => isLearned(s.completed, id)
/** La primera frase */
const first = (text: string) => text.split(/(?<=[.!?])\s+/)[0]

/** Sin los alfabetos de las rutas 1 y 2: aquí están por grupos, en los suyos */
const N5_ZONES = ZONES.filter((z) => z.topic.startsWith('t'))
const lessons = (zone: Zone): Reel[] => stepsOf(TOPICS.find((t) => t.id === zone.topic)!, zone).filter((x) => x.sub).map((step) => {
  const { tag, img, title, text } = cardOf(step), vocab = step.kind === 'vocab'
  return { id: step.id, tag, back: zone.topic, img, cut: true, over: vocab ? 'Vocabulario' : step.topic.title, title: vocab ? title : step.name, text, what: vocab ? 'estas palabras' : `«${step.name.replace('…', '')}»`, route: true, done: passed(step.id), spec: () => testOf(step) }
})
/** Las del N4, que no están en la Ruta */
const lessonsN4 = (topic: Topic, i: number): Reel[] => topic.subtopics.filter((x) => hasContent(x) && !x.words).map((sub) => {
  const title = sub.title.replace(/^[\d.]+ /, '')
  return { id: sub.id, tag: 'Gramática N4', back: ZONES[i % ZONES.length].topic, img: `./heads/${sub.id}.webp`, over: topic.title, title, text: SUB_DESC[sub.id], what: `«${title}»`, done: passed(sub.id), spec: () => subTest(sub) }
})
const travel = (): Reel[] => TOPICS.find((t) => t.id === TRAVEL)!.subtopics.map((sub) => (
  { id: sub.id, tag: 'Para viajar', back: 't08', img: `./heads/${sub.id}.webp`, over: 'Japonés de guerrilla', title: sub.title, text: TRAVEL_DESC[sub.id], what: 'estas frases', done: passed(sub.id), spec: () => subTest(sub) }))
const script = (id: 'hira' | 'kata', over: string, back: string): Reel[] => KANA_GROUPS.filter((g) => g.id.startsWith(id)).map((g) => (
  { id: g.id, tag: 'Alfabeto', back, img: `./cards/${g.id}.webp`, over, title: g.title, text: `Practica cómo se lee cada carácter: ${KANA.filter((k) => k.group === g.id).slice(0, 5).map((k) => k.k).join('、')}…`, what: over.toLowerCase(), done: passed(g.id),
    spec: () => ({ title: g.title, scope: g.id, activities: buildKanaTest(KANA.filter((k) => k.group === g.id), testLength()), completes: [g.id] }) }))
const kanji = (): Reel[] => KANJI_GROUPS.map((g) => {
  const id = 'kanji-' + g.id, list = KANJI.filter((k) => k.group === g.id)
  return { id, tag: 'Alfabeto', back: 't11', img: `./cards/${id}.webp`, over: 'Kanji', title: g.title, text: `Aprende qué significan y cómo se leen: ${list.slice(0, 5).map((k) => k.es.split(/[;,(]/)[0].trim()).join(', ')} y más.`, what: 'estos kanji', done: passed(id),
    spec: () => ({ title: 'Kanji: ' + g.title, scope: id, activities: buildKanjiTest(list, testLength()), completes: [id] }) }
})
const culture = (zones: Zone[], week: string): Reel[] => zones.flatMap((zone) => {
  const { more } = zone, theme = 'mission' in more && themes().find((t) => t.id === more.mission)
  return theme ? [{ id: 'cultura-' + zone.id, tag: 'Cultura', back: zone.topic, img: `./mision/${theme.pic}.webp`, over: zone.name, title: theme.title, text: first(theme.text), what: `sobre ${zone.name}`, route: true, done: (s: State) => isMoreDone(zone, s), spec: (s: State) => moreSpec(zone, s, week) }] : []
})
/** Mitos e historia */
const tales = (): Reel[] => legends().map((l) => (
  { id: legendKey(l), tag: KIND_NAME[l.kind], back: 't05', img: legendPic(l, 1), over: 'Mitología e historia', title: l.title, text: l.about, what: 'leyendo', done: passed(legendKey(l)), spec: () => legendSpec(l) }))
/** Una canción o una historieta. `week`: la de esta semana; sin ella, repetirla no cuenta como lo semanal */
const seen = (id: string, week?: string) => (x: State) => (week ? `${id}@${week}` in x.completed : Object.keys(x.completed).some((k) => k === id || k.startsWith(id + '@')))
const songReel = (song: Song, week?: string): Reel => (
  { id: songId(song), tag: 'Karaoke', back: 't10', img: `./heads/${song.id}.webp`, over: 'Karaoke', title: toKana(song.title), text: `${song.es}. ${songAbout(song)}`, what: 'cantando', done: seen(songId(song), week), spec: () => songSpec(song, week) })
const storyReel = (story: Story, week?: string): Reel => (
  { id: storyId(story), tag: 'Historieta', back: 't12', img: `./scenes/${story.pages[0].pic}.webp`, over: 'Historieta', title: story.title, text: story.about, what: 'leyendo', done: seen(storyId(story), week), spec: () => storySpec(story, week) })
const weekly = (s: State, week: string): Reel[][] => [[songReel(weeklySong(week), week)], [storyReel(weeklyStories(s, week).story, week)]]

/** Las categorías de vocabulario */
const words = (): Reel[] => VOCAB_CATS.map((c) => {
  const id = 'voc-' + c.id, title = c.title.replace(/: .*/, ''), list = wordsOf(id)
  return { id, tag: 'Vocabulario', back: 't09', img: c.img ?? `./cards/${id}.webp`, over: 'Vocabulario', title, text: `Practica ${list.length} palabras: ${list.filter((_, i) => i % 5 === 0).slice(0, 3).map((w) => shortEs(w.es)).join(', ')} y más.`, what: 'estas palabras', done: passed(id), spec: () => catSpec({ ...c, id }) }
})
/** Todo lo que se puede buscar, también las lecciones bloqueadas (lessonPrices, en locks.ts): se desbloquean de una en una */
export const allReels = (s: State): Reel[] => {
  const open = new Set(visibleTopics(s, 'N5').map((t) => t.id))
  return [...N5_ZONES.flatMap(lessons), ...topicsOf('N4').flatMap(lessonsN4), ...words(), ...travel(), ...script('hira', 'Hiragana', 't04'), ...script('kata', 'Katakana', 't07'), ...kanji(), ...tales(), ...culture(ZONES.filter((z) => open.has(z.topic)), weekOf()), ...weekly(s, weekOf()).flat()]
}

/** Lo de cada categoría que se puede hacer ya, en el orden en que se aprende; donde da igual, al azar. */
function byCategory(s: State): Record<Category, Reel[]> {
  const week = weekOf(), open = new Set(visibleTopics(s, 'N5').map((t) => t.id)), zones = ZONES.filter((z) => open.has(z.topic))
  const route = [...zones.flatMap(lessons), ...(s.unlocked.N4 ? visibleTopics(s, 'N4').flatMap(lessonsN4) : [])]
  const isWords = (r: Reel) => placeOf(r.id)?.[0] === 'vocabulario'
  const [song, story] = weekly(s, week).map(([x]) => x)
  // Las canciones y las historietas ya hechas se pueden repetir; las demás, cada una en su semana
  const again = (now: Reel, list: Reel[]) => [now, ...list.filter((r) => r.id !== now.id && r.done(s))]
  return {
    alfabetos: [...script('hira', 'Hiragana', 't04'), ...script('kata', 'Katakana', 't07'), ...kanji()],
    vocabulario: shuffle([...route.filter(isWords), ...words()]),
    gramatica: route.filter((r) => !isWords(r)),
    leyendas: shuffle(tales()),
    historietas: again(story, stories().map((x) => storyReel(x))),
    cultura: shuffle(culture(zones, week)),
    karaoke: again(song, SONGS.map((x) => songReel(x))),
    viajes: shuffle(travel()),
  }
}

/**
 * Las categorías, primero la que más estudia esa persona (lib/tastes.ts), con una lección de cada una; después, otra vuelta con la siguiente de cada una, hasta LONGEST.
 * Dentro de la categoría va antes lo que está por hacer, empezando por su subsección preferida (Katakana, Mitología…); de lo ya hecho, lo que más repite.
 */
export function reelsOf(s: State): Reel[] {
  const shut = lessonPrices(s), all = byCategory(s), likes = tastesOf(s)
  const left = [...CATEGORIES].sort((a, b) => likes.category(b) - likes.category(a)).map((c) => {
    const list = all[c].filter((r) => !shut.has(r.id)), by = (f: (id: string) => number) => (a: Reel, b: Reel) => f(b.id) - f(a.id)
    return [...list.filter((r) => !r.done(s)).sort(by(likes.sub)), ...list.filter((r) => r.done(s)).sort(by(likes.lesson))]
  })
  const out: Reel[] = []
  while (out.length < LONGEST && left.some((l) => l.length)) for (const l of left) { const x = l.shift(); if (x) out.push(x) }
  return out.slice(0, LONGEST)
}

/** Favoritos: lo guardado, primero lo último. Las canciones, las historietas y las zonas siguen ahí aunque ya no salgan en el buscador */
export function savedReels(s: State): Reel[] {
  const ids = Object.keys(s.saved).filter((id) => s.saved[id] > 0).sort((a, b) => s.saved[b] - s.saved[a])
  if (!ids.length) return []
  const all = new Map([...SONGS.map((x) => songReel(x)), ...stories().map((x) => storyReel(x)), ...culture(ZONES, weekOf()), ...allReels(s)].map((r) => [r.id, r]))
  return ids.flatMap((id) => all.get(id) ?? [])
}

/** Acierto medio, en %. Es una estimación (hitRate): la app no recoge las notas de la gente. */
export const rateOf = (r: Reel) => hitRate(r.id, 10)
/** Su actividad */
export function reelQuiz(r: Reel, s: State): QuizSpec {
  return r.spec(s)
}
