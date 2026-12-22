import type { Activity, Song, SongFind, SongWord } from './types'
import { toKana, toPlain } from './furigana'
import { shuffle } from './engine'
import { refsOf, registerGloss, registerWords, tokenFor } from './words'
import { MANGA } from '../data/manga'
import { COLOQUIAL } from '../data/coloquial'
import { MANGA2 } from '../data/manga2'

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
  const songs: Activity[] = picked.map((find, i) => {
    const ws = all.filter((w) => find.hits.includes(w.id))
    const n = find.hits.length
    return {
      kind: 'song', label: i === 0 ? 'Escucha la canción y sigue la letra' : 'Busca en la letra', song, find, listenFirst: i === 0,
      explanation: `«${find.shown}» (${ws[0].es}) aparece ${n === 1 ? 'una vez' : `${n} veces`}${find.by === 'base' ? `: ${[...new Set(ws.map((w) => w.jp))].join('、')}` : ''}.`,
      refs: refsFor(song, ws[0]).filter((r) => find.by === 'text' ? r.src !== 'conj' : true),
    }
  })
  const seen = new Set<string>()
  const vocab = shuffle(all).filter((w) => !seen.has(w.es) && seen.add(w.es))
  const choice: Activity[] = vocab.slice(0, 3).map((w) => ({
    kind: 'choice', label: 'En la canción, ¿qué significa?', prompt: w.dic, promptLang: 'ja',
    options: shuffle([{ text: w.es, lang: 'es' as const, correct: true }, ...shuffle(vocab.filter((x) => x.es !== w.es)).slice(0, 3).map((x) => ({ text: x.es, lang: 'es' as const, correct: false, why: `«${x.es}» es «${x.dic}».` }))]),
    explanation: `«${w.dic}» significa «${w.es}».`, refs: refsFor(song, w).filter((r) => r.src !== 'conj'),
  }))
  return [...songs, ...choice]
}

/** «¿Qué ha dicho X?»: viñetas con el bocadillo transcrito y cuatro traducciones. */
export function buildManga(n = 10): Activity[] {
  // Sobre todo los mangas japoneses y un par de viñetas de Pepper&Carrot, que es más infantil.
  const extra = Math.round(n / 5)
  return shuffle([...shuffle(MANGA2).slice(0, n - extra), ...shuffle(MANGA).slice(0, extra)]).map((m) => ({
    kind: 'choice', label: `¿Qué ha dicho ${m.who}?`, prompt: m.jp, promptLang: 'ja',
    panel: { src: `./manga/${m.id}.webp`, alt: m.alt, credit: m.credit },
    options: shuffle([{ text: m.es, lang: 'es' as const, correct: true }, ...m.wrong.map((w) => ({ text: w.es, lang: 'es' as const, correct: false, why: w.why }))]),
    explanation: `Dice «${m.es}». ${m.note}`,
    refs: m.words.flatMap((w) => refsOf(tokenFor(w.jp, w.jp, w.es))).filter((r) => r.src !== 'conj'),
  }))
}
