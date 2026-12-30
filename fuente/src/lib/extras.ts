/**
 * Misión, canción e historieta: su test, tanto desde Temas como desde la Ruta, donde cada zona tiene la suya («Conoce más de…»).
 * En la Ruta se guarda además en State.completed con «@ruta». Si es la que Temas enseña esta semana, es la misma actividad: cuenta en los dos sitios. Cuáles dan el premio de lo semanal lo decide lib/missions.ts.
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

export const missionSpec = (theme: Theme, stage: number, week?: string, route?: boolean): QuizSpec =>
  ({ title: `Misión: ${theme.title}`, scope: 'mision', activities: missionTest(theme, stage), completes: [week, route && ROUTE].flatMap((w) => (w ? [missionScore(theme.id, w)] : [])), mission: { week: current(week), theme, stage } })

export function songSpec(s: Song, week?: string, route?: boolean): QuizSpec {
  const id = songId(s)
  return { title: toKana(s.title), scope: id, activities: buildSong(s), completes: [id, ...keys(id, week, route)], weekly: current(week) && weekScore(id, week!) }
}

export function storySpec(s: Story, week?: string, route?: boolean): QuizSpec {
  const id = storyId(s), word = chooseWord(s, getState(), week ?? ROUTE), comic = buildComic(s, word)
  return { title: `Historieta: ${s.title}`, scope: id, activities: comicQuiz(s, word, comic), completes: keys(id, week, route), weekly: current(week) && weekScore(id, week!), comic }
}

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

/** La clave de su test a medias (keyOf, en lib/unfinished.ts) */
export const moreKey = ({ more }: Zone) => ('mission' in more ? `mision-${more.mission}` : 'story' in more ? `story-${more.story}@ruta` : `song-${more.song}@ruta`)

/** El test de la actividad de una zona */
export function moreSpec(zone: Zone, s: State, week: string): QuizSpec {
  const { more } = zone, w = isMoreWeekly(zone, s, week) ? week : undefined
  if ('mission' in more) return missionSpec(themes().find((t) => t.id === more.mission)!, stageOf(s), w, true)
  if ('story' in more) {
    const spec = storySpec(stories().find((x) => x.id === more.story)!, w, true)
    return { ...spec, comic: { ...spec.comic!, scroll: true } }
  }
  return songSpec(SONGS.find((x) => x.id === more.song)!, w, true)
}
