/**
 * Lo que toca cada semana (de lunes a lunes) en el karaoke y en las historietas, y lo que se vende de ellos en la tienda.
 * La nota de la semana se guarda en State.completed con la clave <id>@<lunes>, además de la mejor de siempre.
 */
import { SONGS } from '../data/songs'
import { boughtItems } from './pearls'
import type { State } from './store'
import { choose, stories, type Story } from './stories'
import type { Song } from './types'

/** Por cuánto se multiplica la XP de los aciertos en la misión, la canción y la historieta, la primera vez de cada semana */
export const WEEKLY_TIMES = 3
export const weekScore = (id: string, week: string) => `${id}@${week}`
export const songId = (s: Song) => 'song-' + s.id
export const storyId = (s: Story) => 'story-' + s.id
const byId = <T extends { id: string }>(list: T[], id?: string) => list.find((x) => x.id === id)

/* ---------- karaoke ---------- */
const FREE = SONGS.filter((s) => !s.locked), LOCKED = SONGS.filter((s) => s.locked)
const weekNo = (week: string) => Math.round(Date.parse(week) / 6048e5)
/** Las canciones libres se turnan */
export const weeklySong = (week: string): Song => FREE[weekNo(week) % FREE.length]
const mineBy = <T extends { id: string }>(list: T[], got: Map<string, string>) => [...got.keys()].reverse().flatMap((id) => byId(list, id) ?? [])
/** Compradas, la última primero */
export const mySongs = (p: State['pearls']) => mineBy(SONGS, boughtItems(p, 'cancion'))

/** Lo que se vende esta semana. `bought`: ya se ha comprado, y hasta el lunes no hay más. */
export interface Offer<T> { item: T; bought: boolean }
export function songOffer(p: State['pearls'], week: string): Offer<Song> | null {
  const got = boughtItems(p, 'cancion')
  const now = LOCKED.find((s) => got.get(s.id) === week)
  if (now) return { item: now, bought: true }
  const left = LOCKED.filter((s) => !got.has(s.id))
  return left.length ? { item: left[weekNo(week) % left.length], bought: false } : null
}

/* ---------- historietas ---------- */
type Progress = Pick<State, 'completed' | 'review' | 'unlocked' | 'pearls'>
export const myStories = (p: State['pearls']) => mineBy(stories(), boughtItems(p, 'historieta'))

/** La elegida depende de lo estudiado, que cambia cada día: se apunta aquí para que siga siendo la misma hasta el lunes. */
const PIN = 'nihongo-historietas'
type Pin = { week: string; story?: string; offer?: string }
function pinned(week: string): Pin {
  try { const p = JSON.parse(localStorage.getItem(PIN) ?? '') as Pin; if (p.week === week) return p } catch { /* aún no hay */ }
  return { week }
}
const pin = (p: Pin) => { try { localStorage.setItem(PIN, JSON.stringify(p)) } catch { /* sin sitio: solo podría cambiar durante la semana */ } }

export function weeklyStories(s: Progress, week: string): { story: Story; offer: Offer<Story> | null } {
  const got = boughtItems(s.pearls, 'historieta')
  /** Historieta → última semana en que se leyó */
  const readAt = new Map<string, string>()
  for (const k of Object.keys(s.completed)) {
    const m = k.match(/^story-(.+)@(.+)$/) // la semana, o «ruta» (lib/extras.ts)
    if (m && m[2] > (readAt.get(m[1]) ?? '')) readAt.set(m[1], m[2])
  }
  const p = pinned(week), list = stories()
  const free = list.filter((x) => !got.has(x.id)), fresh = free.filter((x) => !readAt.has(x.id))
  const story = free.find((x) => weekScore(storyId(x), week) in s.completed) ?? byId(free, p.story) ?? choose(fresh, s, week)
    // Leídas todas, vuelve la más antigua
    ?? [...(free.length ? free : list)].sort((a, b) => (readAt.get(a.id) ?? '').localeCompare(readAt.get(b.id) ?? ''))[0]

  const now = list.find((x) => got.get(x.id) === week)
  const left = fresh.filter((x) => x !== story)
  const item = now ?? byId(left, p.offer) ?? choose(left, s, week)
  if (p.story !== story.id || p.offer !== item?.id) pin({ week, story: story.id, offer: item?.id })
  return { story, offer: item ? { item, bought: !!now } : null }
}
