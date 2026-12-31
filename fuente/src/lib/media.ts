import type { Activity, Focus, Song, SongFind, SongWord } from './types'
import { WORD_PICS } from '../data/scenes'
import { toKana, toPlain } from './furigana'
import { pickFresh, shuffle } from './random'
import { phraseRefs, refsOf, registerGloss, registerWords, tokenFor, tokenize } from './words'
import { SONG_PIC, SONG_QUIZ } from '../data/songQuiz'
import { romajiPhrase } from './romaji'
import { pickPicture, picturesOf } from './visual'
import { MANGA, type MangaPanel } from '../data/manga'
import { COLOQUIAL } from '../data/coloquial'
import { CASUAL, CASUAL_GLOSS } from '../data/casual'
import { MANGA2 } from '../data/manga2'
import { MANGA_OWN, PANEL_LEVEL, type LeveledPanel } from '../data/mangaPropio'

// Así, al tocar una palabra de una viñeta, se guarda con su significado.
registerWords([...MANGA2, ...MANGA].flatMap((m) => m.words))
registerGloss([...MANGA2, ...MANGA].map((m) => m.jp), COLOQUIAL)
registerGloss(CASUAL.map((x) => x.phrase.jp), CASUAL_GLOSS)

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
    means: [{ jp: find.shown, es: ws[0].es }], refs: refsFor(song, ws[0]).filter((r) => find.by === 'text' ? r.src !== 'conj' : true),
  }
}

/** De qué trata una canción. En Repaso no se acaba de escuchar: va con la letra. */
export function aboutSong(song: Song, lyrics = false): Activity {
  const { about } = SONG_QUIZ[song.id]
  return {
    kind: 'choice', label: '¿De qué trata la canción?', prompt: song.title, promptLang: 'ja', muted: true, panel: { src: `./media/${song.id}.webp`, alt: '', credit: '' }, ...(lyrics && { passage: song.lines.map(lineText).join('\n\n') }),
    options: shuffle([{ text: about.es, lang: 'es' as const, correct: true }, ...about.wrong.map((w) => ({ text: w.es, lang: 'es' as const, correct: false, why: w.why }))]),
    explanation: song.meaning, refs: [{ src: 'text', id: `cancion:${song.id}` }],
  }
}

/** Test de una canción: el karaoke y después preguntas propias de esa letra (data/songQuiz.ts). Con ilustración, de qué trata y una de sus palabras. */
export function buildSong(song: Song): Activity[] {
  const all = wordsOf(song), quiz = SONG_QUIZ[song.id]
  // La palabra que se busca no es ninguna de las que se preguntan después
  const later = new Set([...quiz.defs.map((d) => d.dic), ...quiz.ears.map((e) => all.find((w) => w.id === e.at)!.dic)])
  const fs = shuffle(finds(song)), free = fs.filter((f) => !all.some((w) => f.hits.includes(w.id) && later.has(w.dic)))
  const find = free.find((f) => f.hits.length > 1) ?? free[0] ?? fs[0]

  const about = aboutSong(song)
  const defs = shuffle(quiz.defs).map((d): Activity => {
    const w = all.find((x) => x.dic === d.dic)!
    return {
      kind: 'choice', label: 'Una palabra de la canción: ¿qué significa?', prompt: w.dic, promptLang: 'ja',
      options: shuffle([{ text: d.es, lang: 'es' as const, correct: true }, ...d.wrong.map((es) => ({ text: es, lang: 'es' as const, correct: false }))]),
      explanation: `«${w.dic}» es «${w.es}».`, refs: refsFor(song, w).filter((r) => r.src !== 'conj'),
    }
  })
  const ears = shuffle(quiz.ears).map((e): Activity => {
    const w = all.find((x) => x.id === e.at)!
    // Todas en kana: el kanji delataría la respuesta
    const base = {
      kind: 'choice' as const, promptLang: 'ja' as const,
      options: shuffle([{ text: toKana(w.jp), lang: 'ja' as const, correct: true }, ...e.like.map(([jp, es]) => ({ text: jp, lang: 'ja' as const, correct: false, why: `«${jp}» es «${es}».` }))]),
      explanation: `Dice «${w.jp}» (${w.es}).`, means: [{ jp: w.jp, es: w.es }], refs: refsFor(song, w).filter((r) => r.src !== 'conj'),
    }
    return {
      ...base, label: 'Escucha: ¿qué palabra canta?', prompt: w.jp, hidePrompt: true, clip: { song: song.id, t: [w.t[0], w.t[1]] },
      alt: { ...base, label: 'Una palabra de la canción: ¿cómo se escribe?', prompt: romajiPhrase(w.jp, w.dic), promptLang: 'romaji' },
    }
  })
  const orders = shuffle(quiz.lines).map((l): Activity => {
    const ws = song.lines.slice(l.from, l.to + 1).flat()
    const base = {
      kind: 'order' as const, prompt: l.es, chunks: ws.map((w) => w.jp), decoys: [],
      explanation: `La frase es «${ws.map((w) => w.jp).join(' ')}».`, refs: phraseRefs(ws.map((w) => tokenFor(w.jp, w.dic, w.es))),
    }
    return { ...base, label: 'Escucha la frase y ordena las tarjetas', clip: { song: song.id, t: [ws[0].t[0], ws[ws.length - 1].t[1]] }, alt: { ...base, label: 'Ordena esta frase de la canción' } }
  })
  // El minijuego no cuenta como ilustrada: para llegar a una de cada tres, una de las frases por ordenar lleva el dibujo de una de sus palabras (la traducción ya está a la vista)
  const game = pickPicture(SONG_PIC[song.id]), used = [...picturesOf(game), ...picturesOf(about)]
  const wordsIn = (a: Activity) => (a.kind === 'order' ? all.filter((w) => a.chunks.includes(w.jp)) : [])
  for (const [i, a] of orders.entries()) {
    const pic = wordsIn(a).flatMap((w) => WORD_PICS[toPlain(w.dic)] ?? []).find((p) => !used.includes(p))
    if (pic && a.kind === 'order') { orders[i] = { ...a, images: [pic] }; break }
  }
  return [songAct(song, find, true), about, defs[0], ears[0], orders[0], game, ears[1], orders[1]]
}

function mangaAct(m: MangaPanel): Activity {
  return {
    kind: 'choice', label: `¿Qué ha dicho ${m.who}?`, prompt: m.jp, promptLang: 'ja',
    panel: { src: `./manga/${m.id}.webp`, alt: m.alt, credit: m.credit },
    options: shuffle([{ text: m.es, lang: 'es' as const, correct: true }, ...m.wrong.map((w) => ({ text: w.es, lang: 'es' as const, correct: false, why: w.why }))]),
    explanation: `Dice «${m.es}». ${m.note}`,
    refs: m.words.length ? m.words.flatMap((w) => refsOf(tokenFor(w.jp, w.jp, w.es))).filter((r) => r.src !== 'conj') : phraseRefs(tokenize(m.jp)),
  }
}

const LEVELED: LeveledPanel[] = [...MANGA_OWN, ...[...MANGA2, ...MANGA].filter((m) => PANEL_LEVEL[m.id]).map((m) => ({ ...m, level: PANEL_LEVEL[m.id] }))]

/**
 * Viñeta de manga para un test mezclado: la del subtema, otra del nivel del tema (propia o de los mangas con licencia) o una de temas anteriores que use sus
 * palabras o formas. Nunca una de un tema más avanzado.
 */
export function mangaFor(f: Focus): Activity | null {
  const topics = new Set(f.subs.map((s) => s.slice(0, 3)))
  const known = LEVELED.filter((m) => m.level <= f.top)
  const uses = (m: LeveledPanel) => tokenize(m.jp).some((t) => (t.entry && f.words.has(t.entry.jp)) || (t.form && f.forms.has(t.form)))
  const tiers = f.subs.length
    ? [known.filter((m) => m.sub && f.subs.includes(m.sub)), known.filter((m) => topics.has('t' + String(m.level).padStart(2, '0'))), known.filter(uses)]
    // Vocabulario por categorías: con palabras de la categoría y, si no hay, de las más fáciles
    : [known.filter(uses), LEVELED.filter(uses), known]
  const m = pickFresh('manga', tiers, (x) => x.id, 15)
  return m ? mangaAct(m) : null
}
