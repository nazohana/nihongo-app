/**
 * Lo que toca cada semana (de lunes a lunes) en el karaoke y en las historietas, y lo que se vende de ellos en la tienda.
 * La nota de la semana se guarda en State.completed con la clave <id>@<lunes>, además de la mejor de siempre.
 */
import { SONG_ABOUT } from '../data/about'
import { SONGS } from '../data/songs'
import { addDays } from './badges'
import { boughtItems } from './pearls'
import type { State } from './store'
import { choose, stories, type Story } from './stories'
import type { Song } from './types'

export const weekScore = (id: string, week: string) => `${id}@${week}`
export const songId = (s: Song) => 'song-' + s.id
/** De dónde viene la canción, para sus tarjetas */
export const songAbout = (s: Song) => SONG_ABOUT[s.id] ?? s.credit
export const storyId = (s: Story) => 'story-' + s.id
const byId = <T extends { id: string }>(list: T[], id?: string) => list.find((x) => x.id === id)

/** Las semanas de su mes (los lunes que caen en él), hasta 4 y siempre con la de ahora */
export function monthWeeks(week: string): string[] {
  const month = week.slice(0, 7), out: string[] = []
  for (let w = addDays(week, -28); w.slice(0, 7) <= month; w = addDays(w, 7)) if (w.startsWith(month)) out.push(w)
  return out.length > 4 && out[4] === week ? out.slice(1) : out.slice(0, 4)
}

/* ---------- karaoke ---------- */
const FREE = SONGS.filter((s) => !s.locked), LOCKED = SONGS.filter((s) => s.locked)
const weekNo = (week: string) => Math.round(Date.parse(week) / 6048e5)
/** Las canciones libres se turnan */
export const weeklySong = (week: string): Song => FREE[weekNo(week) % FREE.length]
const mineBy = <T extends { id: string }>(list: T[], got: Map<string, string>) => [...got.keys()].reverse().flatMap((id) => byId(list, id) ?? [])
/** Compradas, la última primero */
export const mySongs = (p: State['pearls']) => mineBy(SONGS, boughtItems(p, 'cancion'))

/** Cuántas canciones, y cuántas historietas, se venden cada semana */
const PER_WEEK = 2
/** Lo que se vende esta semana. `bought`: ya se ha comprado, y hasta el lunes sigue ahí sin que otra ocupe su sitio. */
export interface Offer<T> { item: T; bought: boolean }
/** Primero las compradas esta semana que no estén entre las que tocan; las demás conservan su sitio */
function offers<T extends { id: string }>(list: T[], picks: T[], got: Map<string, string>, week: string): Offer<T>[] {
  const now = (x: T) => got.get(x.id) === week
  return [...list.filter((x) => now(x) && !picks.includes(x)), ...picks.filter(now), ...picks.filter((x) => !now(x))].slice(0, PER_WEEK)
    .sort((a, b) => picks.indexOf(a) - picks.indexOf(b)).map((item) => ({ item, bought: now(item) }))
}
/** Dos canciones que se turnan, sin repetir las de la semana anterior si quedan cuatro o más. Lo comprado antes de esta semana ya no sale. */
export function songOffers(p: State['pearls'], week: string): Offer<Song>[] {
  const got = boughtItems(p, 'cancion'), left = LOCKED.filter((s) => !got.has(s.id) || got.get(s.id) === week)
  const at = (i: number) => left[(weekNo(week) + i) % left.length]
  return offers(LOCKED, left.length ? [...new Set([at(0), at(Math.floor(left.length / 2))])] : [], got, week)
}

/* ---------- historietas ---------- */
type Progress = Pick<State, 'completed' | 'review' | 'unlocked' | 'pearls'>
export const myStories = (p: State['pearls']) => mineBy(stories(), boughtItems(p, 'historieta'))

/** La elegida depende de lo estudiado, que cambia cada día: se apunta aquí para que siga siendo la misma hasta el lunes. */
const PIN = 'nihongo-historietas'
type Pin = { week: string; story?: string; /** La que se vendía cuando solo era una */ offer?: string; /** Las que se venden */ offers?: string[]; /** Las anunciadas para otras semanas del mes: lunes → historieta */ plan?: Record<string, string> }
function pinned(week: string): Pin {
  try { const p = JSON.parse(localStorage.getItem(PIN) ?? '') as Pin; return p.week === week ? p : { week, plan: p.plan } } catch { /* aún no hay */ }
  return { week }
}
const pin = (p: Pin) => { try { localStorage.setItem(PIN, JSON.stringify(p)) } catch { /* sin sitio: solo podría cambiar durante la semana */ } }

/** Historieta → última semana en que se leyó */
function lastRead(completed: State['completed']) {
  const readAt = new Map<string, string>()
  for (const k of Object.keys(completed)) {
    const m = k.match(/^story-(.+)@(.+)$/) // la semana, o «ruta» (lib/extras.ts)
    if (m && m[2] > (readAt.get(m[1]) ?? '')) readAt.set(m[1], m[2])
  }
  return readAt
}
/** La que hace más que se leyó */
const oldest = (list: Story[], readAt: Map<string, string>) => [...list].sort((a, b) => (readAt.get(a.id) ?? '').localeCompare(readAt.get(b.id) ?? ''))[0]

export function weeklyStories(s: Progress, week: string): { story: Story; offers: Offer<Story>[] } {
  const got = boughtItems(s.pearls, 'historieta'), readAt = lastRead(s.completed)
  const p = pinned(week), list = stories(), { [week]: mine, ...others } = p.plan ?? {}
  const free = list.filter((x) => !got.has(x.id)), fresh = free.filter((x) => !readAt.has(x.id))
  /** Sin leer ni anunciar para otra semana del mes */
  const spare = fresh.filter((x) => !Object.values(others).includes(x.id))
  const story = free.find((x) => weekScore(storyId(x), week) in s.completed) ?? byId(free, p.story) ?? byId(fresh, mine) ?? choose(spare, s, week)
    // Leídas todas, vuelve la más antigua
    ?? oldest(free.length ? free : list, readAt)

  // Las apuntadas siguen hasta el lunes, también la que se compra; si falta alguna, se elige otra
  const left = spare.filter((x) => x !== story)
  const picks = [...new Set(p.offers ?? [p.offer])].flatMap((id) => byId(left, id) ?? list.find((x) => x.id === id && got.get(x.id) === week) ?? [])
  while (picks.length < PER_WEEK) {
    const next = choose(left.filter((x) => !picks.includes(x)), s, week)
    if (!next) break
    picks.push(next)
  }
  const sale = offers(list, picks, got, week), ids = sale.map((o) => o.item.id)
  if (p.story !== story.id || p.offers?.join() !== ids.join()) pin({ week, plan: p.plan, story: story.id, offers: ids })
  return { story, offers: sale }
}

/** La historieta de cada semana de una lista (`weeks`, con la de ahora, `week`). Las que aún no han salido se eligen y se apuntan, para que luego sean las anunciadas. */
export function monthStories(s: Progress, weeks: string[], week: string): Story[] {
  const { story, offers } = weeklyStories(s, week), list = stories()
  const got = boughtItems(s.pearls, 'historieta'), readAt = lastRead(s.completed), p = pinned(week)
  const free = list.filter((x) => !got.has(x.id) && x !== story && !offers.some((o) => o.item === x)), fresh = free.filter((x) => !readAt.has(x.id))
  const plan: Record<string, string> = {}
  const out = weeks.map((w) => {
    if (w === week) return story
    const read = list.find((x) => weekScore(storyId(x), w) in s.completed)
    const kept = read ? undefined : byId(fresh, p.plan?.[w])
    if (kept) plan[w] = kept.id
    return read ?? kept
  })
  const all = out.map((x, i) => {
    if (x) return x
    const used = Object.values(plan), rest = (l: Story[]) => l.filter((y) => !used.includes(y.id) && !out.includes(y))
    const y = choose(rest(fresh), s, weeks[i]) ?? oldest(rest(free).length ? rest(free) : list, readAt)
    plan[weeks[i]] = y.id
    return y
  })
  if (JSON.stringify(plan) !== JSON.stringify(p.plan ?? {})) pin({ ...p, plan })
  return all
}
