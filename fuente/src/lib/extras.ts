/**
 * Misión, canción e historieta: su test, tanto desde Temas como desde la Ruta, donde cada zona tiene la suya («Conoce más de…»).
 * En la Ruta se guarda además en State.completed con «@ruta». Si es la que Temas enseña esta semana, es la misma actividad: cuenta en los dos sitios. Las misiones de esta semana (la lección de la Ruta y dos de las otras, al azar, entre ellas un test de alfabeto) dan la primera vez el premio de lo semanal (weeklyPrize): la XP por tres y un omamori dorado. Las demás, el de un test normal.
 */
import type { QuizSpec } from '../components/Quiz'
import { ZONES, type Zone } from '../data/route'
import { KANA, KANA_GROUPS } from '../data/kana'
import { KANJI, KANJI_GROUPS } from '../data/kanji'
import { SONGS } from '../data/songs'
import { topicsOf } from '../data/topics'
import { buildKanaTest, buildKanjiTest } from './engine'
import { toKana } from './furigana'
import { buildSong } from './media'
import { isMissionDone, isThemeDone, missionScore, missionTest, stageOf, themes, weekTheme, type Theme } from './mission'
import { weekOf } from './badges'
import { aceRate } from './bots'
import { currentTopic, nextIn, stepsOf, testOf, type Step } from './route'
import { testLength } from './pace'
import { weeklyPrize } from './pearls'
import { DONE_PCT } from './lesson'
import { getState, level, totalXp, type State } from './store'
import { buildComic, chooseWord, comicQuiz, stories, type Story } from './stories'
import type { Song } from './types'
import { mySongs, myStories, songId, storyId, weeklySong, weeklyStories, weekScore } from './weekly'

const ROUTE = 'ruta'
/** Solo la de la semana en curso se apunta como la misión de esa semana */
const current = (week?: string) => (week === weekOf() ? week : undefined)
/** Claves donde se guarda la nota. `week`: la da por hecha en Home esa semana */
const keys = (id: string, week?: string, route?: boolean) => [...(week ? [weekScore(id, week)] : []), ...(route ? [weekScore(id, ROUTE)] : [])]

export type Kind = 'cultura' | 'karaoke' | 'historietas' | 'alfabeto'
/** Actividades de cada una: missionTest, buildSong y comicQuiz. El test de alfabeto es un test normal. */
const LENGTH: Partial<Record<Kind, number>> = { cultura: 8, karaoke: 8, historietas: 5 }
/** Cuántos aciertan todo en una misión, en % (aceRate). La lección de la Ruta y el test de alfabeto tienen las preguntas que tocaban al empezar la semana, para que no cambien hasta el lunes. */
export const aceOf = (s: State, week: string, id: string, kind?: Kind) => aceRate(id, week, (kind && LENGTH[kind]) ?? testLength(s, week))
/** Cuántas misiones hay cada semana, como mucho */
const MISSIONS = 3
/** El orden al azar de cada semana, siempre el mismo para el mismo lunes */
const dice = (x: string) => { let h = 2166136261; for (const c of x) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return Math.imul(h, 2246822507) >>> 0 }
function drawn(week: string): Kind[] {
  return (['cultura', 'karaoke', 'historietas', 'alfabeto'] as const).map((k) => ({ k, n: dice(week + k) })).sort((a, b) => a.n - b.n).map((x) => x.k)
}
const RIDE = 'ruta-'
/** La misión de la Ruta: la lección que toca o, si ya se ha hecho la de esta semana, esa. No hay con todo lo abierto superado. */
export function routeMission(s: State, week: string): { step: Step; done: boolean } | undefined {
  const head = weeklyPrize(RIDE), key = Object.keys(s.pearls).find((k) => k.startsWith(head) && k.endsWith(`@${week}`))
  const id = key?.slice(head.length, key.indexOf('@')), now = id ? topicsOf('N5').find((t) => id.startsWith(t.id)) : currentTopic(s)
  const steps = now && stepsOf(now, ZONES.find((z) => z.topic === now.id)!), step = steps && (id ? steps.find((x) => x.id === id) : nextIn(steps, s.completed))
  return step && { step, done: !!id }
}
/** El test de esa lección, con el premio de lo semanal si aún no se ha dado */
export const routeSpec = ({ step, done }: { step: Step; done: boolean }, week: string): QuizSpec => ({ ...testOf(step), prize: done ? undefined : weeklyPrize(weekScore(RIDE + step.id, week)) })
/** Las otras misiones de la semana, al azar. La de cultura no sale si ya está hecha: su sitio lo ocupa otra. */
export function missionKinds(s: State, week: string): Kind[] {
  const solved = isMissionDone(s.pearls, week) || isThemeDone(s, weekTheme(s.completed, week).id)
  return drawn(week).filter((k) => k !== 'cultura' || !solved).slice(0, MISSIONS - (routeMission(s, week) ? 1 : 0))
}

/** El premio de lo semanal, solo si es una de las misiones de esta semana y aún no se ha hecho */
const prizeOf = (kind: Kind, id: string, own: string, week?: string) => (current(week) && id === own && missionKinds(getState(), week!).includes(kind) && getState().completed[weekScore(id, week!)] === undefined ? weeklyPrize(weekScore(id, week!)) : undefined)

export const missionSpec = (theme: Theme, stage: number, week?: string, route?: boolean): QuizSpec =>
  ({ title: `Misión: ${theme.title}`, scope: 'mision', activities: missionTest(theme, stage), completes: [week, route && ROUTE].flatMap((w) => (w ? [missionScore(theme.id, w)] : [])), mission: { week: current(week), theme, stage },
    prize: current(week) && !isMissionDone(getState().pearls, week!) && missionKinds(getState(), week!).includes('cultura') ? weeklyPrize(missionScore(theme.id, week!)) : undefined })

export function songSpec(s: Song, week?: string, route?: boolean): QuizSpec {
  const id = songId(s)
  return { title: toKana(s.title), scope: id, activities: buildSong(s), completes: [id, ...keys(id, week, route)], weekly: current(week) && weekScore(id, week!), prize: prizeOf('karaoke', id, songId(weeklySong(weekOf())), week) }
}

export function storySpec(s: Story, week?: string, route?: boolean): QuizSpec {
  const id = storyId(s), word = chooseWord(s, getState(), week ?? ROUTE), comic = buildComic(s, word)
  return { title: `Historieta: ${s.title}`, scope: id, activities: comicQuiz(s, word, comic), completes: keys(id, week, route), weekly: current(week) && weekScore(id, week!), prize: prizeOf('historietas', id, storyId(weeklyStories(getState(), weekOf()).story), week), comic }
}

/** Los grupos de alfabeto de las misiones, en orden: el katakana y después los kanji. Se empieza con dos y se abre otro cada dos niveles. */
const SCRIPTS = [...KANA_GROUPS.filter((g) => g.id.startsWith('kata')), ...KANJI_GROUPS.map((g) => ({ id: 'kanji-' + g.id, title: 'Kanji: ' + g.title }))]
export type Script = (typeof SCRIPTS)[number]
/** El de esta semana: si ya se ha hecho, ese; si no, el primero de su nivel sin completar y, con todos completados, uno al azar. */
export function weeklyScript(s: State, week: string): Script {
  const open = SCRIPTS.slice(0, 2 + Math.floor((level(totalXp(s)).lv - 1) / 2))
  return SCRIPTS.find((g) => weekScore(g.id, week) in s.completed) ?? open.find((g) => (s.completed[g.id] ?? 0) < DONE_PCT) ?? open[dice(week + 'grupo') % open.length]
}
export const scriptSpec = ({ id, title }: Script, week: string): QuizSpec => ({ title, scope: id, completes: [id, weekScore(id, week)], prize: prizeOf('alfabeto', id, weeklyScript(getState(), weekOf()).id, week),
  activities: id.startsWith('kanji-') ? buildKanjiTest(KANJI.filter((k) => 'kanji-' + k.group === id), testLength()) : buildKanaTest(KANA.filter((k) => k.group === id), testLength()) })

/** ¿Se ha hecho ya la actividad de una zona, en la Ruta o en Temas? */
export function isMoreDone({ more }: Zone, s: Pick<State, 'pearls' | 'completed'>): boolean {
  if ('mission' in more) return isThemeDone(s, more.mission)
  const id = 'story' in more ? 'story-' + more.story : 'song-' + more.song
  return Object.keys(s.completed).some((k) => k.startsWith(id + '@'))
}

/** ¿Es la que Temas enseña esta semana, aún sin hacer? Entonces cuenta también allí. */
function isMoreWeekly({ more }: Zone, s: State, week: string): boolean {
  if ('mission' in more) return !isMissionDone(s.pearls, week) && weekTheme(s.completed, week).id === more.mission
  const mine = 'story' in more
    ? [weeklyStories(s, week).story, ...myStories(s.pearls)].some((x) => x.id === more.story) && 'story-' + more.story
    : [weeklySong(week), ...mySongs(s.pearls)].some((x) => x.id === more.song) && 'song-' + more.song
  return !!mine && !(weekScore(mine, week) in s.completed)
}

/** De qué trata la actividad de una zona */
export const moreTitle = ({ more }: Zone): string => ('mission' in more ? themes().find((t) => t.id === more.mission)! : 'story' in more ? stories().find((x) => x.id === more.story)! : SONGS.find((x) => x.id === more.song)!).title

/** El test de la actividad de una zona */
export function moreSpec(zone: Zone, s: State, week: string): QuizSpec {
  const { more } = zone, w = isMoreWeekly(zone, s, week) ? week : undefined
  if ('mission' in more) return missionSpec(themes().find((t) => t.id === more.mission)!, stageOf(s), w, true)
  if ('story' in more) return storySpec(stories().find((x) => x.id === more.story)!, w, true)
  return songSpec(SONGS.find((x) => x.id === more.song)!, w, true)
}
