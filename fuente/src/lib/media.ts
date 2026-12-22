import type { Activity, Focus, Song, SongFind, SongWord } from './types'
import { toKana, toPlain } from './furigana'
import { pickFresh, shuffle } from './random'
import { refsOf, registerGloss, registerWords, tokenFor, tokenize } from './words'
import { SONGS } from '../data/songs'
import { MANGA, type MangaPanel } from '../data/manga'
import { COLOQUIAL } from '../data/coloquial'
import { MANGA2 } from '../data/manga2'
import { MANGA_OWN, PANEL_LEVEL, type LeveledPanel } from '../data/mangaPropio'

// Así, al tocar una palabra de una viñeta, se guarda con su significado.
registerWords([...MANGA2, ...MANGA].flatMap((m) => m.words))
registerGloss([...MANGA2, ...MANGA].map((m) => m.jp), COLOQUIAL)

export const wordsOf = (song: Song) => song.lines.flatMap((l, i) => l.map((w, j) => ({ ...w, id: `${i}-${j}` })))
/** Frase en la que aparece una palabra, para guardarla con contexto. */
export const lineText = (line: SongWord[]) => line.map((w) => w.jp).join('')
const refsFor = (song: Song, w: SongWord) => refsOf(tokenFor(w.jp, w.dic, w.es), { jp: song.lines.filter((l) => l.some((x) => x.jp === w.jp)).slice(0, 1).map(lineText)[0], es: song.es })

function finds(song: Song): SongFind[] {
  const all = wordsOf(song)
  const group = (f: (w: SongWord) => string) => {
    const m = new Map<string, typeof all>()
    for (const w of all) m.set(f(w), [...(m.get(f(w)) ?? []), w])
    return m
  }
  const out: SongFind[] = []
  for (const [key, ws] of group((w) => toKana(w.jp))) out.push({ by: 'text', key, shown: key, hits: ws.map((w) => w.id) })
  // Verbos que salen en varias formas (とまれ, とまれよ…): se pregunta por el verbo y hay que encontrarlas todas.
  for (const [key, ws] of group((w) => w.dic))
    if (/ます$/.test(toPlain(key)) && new Set(ws.map((w) => toKana(w.jp))).size > 1) out.push({ by: 'base', key, shown: key, hits: ws.map((w) => w.id) })
  return out
}

function songAct(song: Song, find: SongFind, listenFirst: boolean): Activity {
  const ws = wordsOf(song).filter((w) => find.hits.includes(w.id))
  const n = find.hits.length
  return {
    kind: 'song', label: listenFirst ? 'Escucha la canción y sigue la letra' : 'Busca en la letra', song, find, listenFirst,
    explanation: `«${find.shown}» (${ws[0].es}) aparece ${n === 1 ? 'una vez' : `${n} veces`}${find.by === 'base' ? `: ${[...new Set(ws.map((w) => w.jp))].join('、')}` : ''}.`,
    refs: refsFor(song, ws[0]).filter((r) => find.by === 'text' ? r.src !== 'conj' : true),
  }
}

/** Karaoke para un test mezclado: si se puede, se busca una palabra del tema. */
export function songFor(f: Focus): Activity | null {
  const all = SONGS.flatMap((song) => {
    const words = wordsOf(song)
    return finds(song).map((find) => ({ song, find, hit: words.some((w) => find.hits.includes(w.id) && f.words.has(w.dic)) }))
  })
  const x = pickFresh('song', [all.filter((s) => s.hit), all.filter((s) => s.find.by === 'base' || s.find.hits.length > 1), all], (s) => s.song.id, 3)
  return x ? songAct(x.song, x.find, true) : null
}

/** Test de una canción: escucharla, tres búsquedas en la letra y tres palabras. */
export function buildSong(song: Song): Activity[] {
  const all = wordsOf(song)
  const fs = shuffle(finds(song))
  const rich = [...fs.filter((f) => f.by === 'base').slice(0, 1), ...fs.filter((f) => f.by === 'text' && f.hits.length > 1)]
  const picked: SongFind[] = []
  const taken = new Set<string>()
  for (const f of [...rich, ...fs.filter((f) => f.by === 'text')]) {
    if (picked.length === 3) break
    if (f.hits.every((h) => taken.has(h))) continue
    picked.push(f); f.hits.forEach((h) => taken.add(h))
  }
  const songs = picked.map((find, i) => songAct(song, find, i === 0))
  const seen = new Set<string>()
  const vocab = shuffle(all).filter((w) => !seen.has(w.es) && seen.add(w.es))
  const choice: Activity[] = vocab.slice(0, 3).map((w) => ({
    kind: 'choice', label: 'En la canción, ¿qué significa?', prompt: w.dic, promptLang: 'ja',
    options: shuffle([{ text: w.es, lang: 'es' as const, correct: true }, ...shuffle(vocab.filter((x) => x.es !== w.es)).slice(0, 3).map((x) => ({ text: x.es, lang: 'es' as const, correct: false, why: `«${x.es}» es «${x.dic}».` }))]),
    explanation: `«${w.dic}» significa «${w.es}».`, refs: refsFor(song, w).filter((r) => r.src !== 'conj'),
  }))
  return [...songs, ...choice]
}

function mangaAct(m: MangaPanel): Activity {
  return {
    kind: 'choice', label: `¿Qué ha dicho ${m.who}?`, prompt: m.jp, promptLang: 'ja',
    panel: { src: `./manga/${m.id}.webp`, alt: m.alt, credit: m.credit },
    options: shuffle([{ text: m.es, lang: 'es' as const, correct: true }, ...m.wrong.map((w) => ({ text: w.es, lang: 'es' as const, correct: false, why: w.why }))]),
    explanation: `Dice «${m.es}». ${m.note}`,
    refs: m.words.length ? m.words.flatMap((w) => refsOf(tokenFor(w.jp, w.jp, w.es))).filter((r) => r.src !== 'conj') : tokenize(m.jp).flatMap((t) => refsOf(t)).filter((r) => r.src === 'vocab'),
  }
}

const LEVELED: LeveledPanel[] = [...MANGA_OWN, ...[...MANGA2, ...MANGA].filter((m) => PANEL_LEVEL[m.id]).map((m) => ({ ...m, level: PANEL_LEVEL[m.id] }))]

/**
 * Viñeta de manga para un test mezclado: la del subtema, otra del tema o una de temas anteriores que use sus
 * palabras o formas. Nunca una de un tema más avanzado.
 */
export function mangaFor(f: Focus): Activity | null {
  const topics = new Set(f.subs.map((s) => s.slice(0, 3)))
  const known = LEVELED.filter((m) => m.level <= f.top)
  const uses = (m: LeveledPanel) => tokenize(m.jp).some((t) => (t.entry && f.words.has(t.entry.jp)) || (t.form && f.forms.has(t.form)))
  const tiers = f.subs.length
    ? [known.filter((m) => m.sub && f.subs.includes(m.sub)), known.filter((m) => m.sub && topics.has(m.sub.slice(0, 3))), known.filter(uses)]
    // Vocabulario por categorías: con palabras de la categoría y, si no hay, de las más fáciles
    : [known.filter(uses), LEVELED.filter(uses), known]
  const m = pickFresh('manga', tiers, (x) => x.id, 15)
  return m ? mangaAct(m) : null
}

/** «¿Qué ha dicho X?»: viñetas con el bocadillo transcrito y cuatro traducciones. */
export function buildManga(n = 10): Activity[] {
  // Sobre todo los mangas japoneses y un par de viñetas de Pepper&Carrot, que es más infantil.
  const extra = Math.round(n / 5)
  return shuffle([...shuffle(MANGA2).slice(0, n - extra), ...shuffle(MANGA).slice(0, extra)]).map(mangaAct)
}
