/**
 * Mini historias de manga de 4 viñetas: se leen paso a paso y después se pregunta por ellas (components/MangaAct.tsx). El guion, con las preguntas, está en
 * content/mangas.txt, y scripts/mangas.py pone los bocadillos a cada página (public/manga/h-<id>.webp).
 */
import raw from '../../content/mangas.txt?raw'
import { MANGA_CELLS } from '../data/mangaCells'
import { pickFresh, shuffle } from './random'
import type { Activity, Focus, TalkOption } from './types'

export interface MangaLine { who: string; jp: string; es: string }
/** Viñeta: qué se ve, qué se dice y dónde está en la página (izquierda, arriba, derecha y abajo, de PAGE) */
export interface MangaCell { alt: string; lines: MangaLine[]; sounds: { jp: string; es: string }[]; box: number[] }
export interface Manga { id: string; level: number; topics: string[]; title: string; cells: MangaCell[]; asks: { q: string; options: TalkOption[]; why: string }[] }
/** Medidas de la página */
export const PAGE = [960, 1280] as const

function parse(): Manga[] {
  return raw.split(/^@/m).slice(1).map((b) => {
    const [head, ...rest] = b.trim().split('\n'), [id, level, topics, title] = head.split('|')
    const m: Manga = { id, level: +level, topics: topics.split(','), title, cells: [], asks: [] }
    for (const l of rest) {
      const text = l.slice(1).trim(), cell = m.cells[m.cells.length - 1], ask = m.asks[m.asks.length - 1]
      if (l[0] === '#') m.cells.push({ alt: text, lines: [], sounds: [], box: MANGA_CELLS[id][m.cells.length] })
      else if (l[0] === '*') { const [jp, es] = text.replace(/^\S+ /, '').split(' | '); cell.sounds.push({ jp, es }) }
      else if (l[0] === '?') m.asks.push({ q: text, options: [], why: '' })
      else if (l[0] === '!') ask.why = text
      else if (l[0] === '=' || l[0] === '-') ask.options.push({ text, correct: l[0] === '=' })
      else {
        const say = l.match(/^([^@]+)@\S+: (.+) \| (.+)$/)
        if (!say) throw new Error(`mangas.txt: revisa «${l}», en ${id}`)
        // «/» y «~» cambian de columna en el bocadillo: la segunda, en mitad de una palabra
        cell.lines.push({ who: say[1], jp: say[2].replace(/~/g, '').replace(/\//g, ' '), es: say[3] })
      }
    }
    return m
  })
}
let all: Manga[] | null = null
export const mangas = () => (all ??= parse())
export const mangaById = (id: string) => mangas().find((m) => m.id === id)
export const mangaSrc = (id: string) => `./manga/h-${id}.webp`

export const mangaAct = (m: Manga): Activity => ({
  kind: 'manga', label: 'Lee el manga', manga: m.id, steps: m.asks.map((x) => ({ to: m.cells.length, q: x.q, options: shuffle(x.options), why: x.why })),
  explanation: m.cells.flatMap((c) => c.lines.map((l) => l.es)).join(' '), refs: [{ src: 'text', id: `manga:${m.id}` }],
})

/** Las que ya han salido desde que se abrió la app: no se repiten. Cuando no queda ninguna, el test lleva otra cosa */
const used = new Set<string>()
function fresh(tiers: Manga[][]): Activity | null {
  const m = pickFresh('manga', tiers.map((t) => t.filter((x) => !used.has(x.id))), (x) => x.id, 0)
  if (!m) return null
  used.add(m.id)
  return mangaAct(m)
}
/** Una historia para un test: mejor de sus temas y, si no, de los anteriores, primero las más cercanas. Nunca de un tema más avanzado. */
export function mangaFor(f: Focus): Activity | null {
  const topics = new Set(f.subs.map((s) => s.slice(0, 3))), known = mangas().filter((m) => m.level <= f.top)
  return fresh([known.filter((m) => m.topics.some((t) => topics.has(t))), known.filter((m) => m.level > f.top - 5), known])
}
/** Otra que no esté en el test, del mismo nivel o más fácil */
export function swapManga(id: string, acts: Activity[]): Activity | null {
  const top = mangaById(id)?.level ?? 1
  return fresh([mangas().filter((m) => m.level <= top && !acts.some((a) => a.kind === 'manga' && a.manga === m.id))])
}
