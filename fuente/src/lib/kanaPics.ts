/**
 * Ilustraciones de los tests de hiragana y katakana: palabras del N5 con dibujo, escritas solo con kana.
 * El nivel de cada una es el de su carácter más difícil, como en lib/kanaWords.ts.
 */
import { KANA_GAPS, RECIPES, WORD_CONFLICTS, WORD_PICS } from '../data/scenes'
import { VOCAB } from '../data/vocab'
import { kindOf } from './conjugate'
import { toKana, toPlain } from './furigana'
import { kanaLevel, make, type KanaText, type Script } from './kanaWords'
import { pick, shuffle } from './random'
import { shortEs } from './visual'

export interface KanaPic extends KanaText { /** Con sus kanji, como en Vocabulario */ word: string; cat: string; imgs: string[] }
const GOODS = ['comida', 'casa', 'compras', 'objetos'], ROOMS = ['いえ', 'へや', 'だいどころ', 'トイレ', 'おふろ', 'まど', 'ドア']
const scriptOf = (k: string): Script => (/[ァ-ヶー]/.test(k) ? 'kata' : 'hira')

let all: KanaPic[] | null = null
export function kanaPics(): KanaPic[] {
  if (all) return all
  const out = new Map<string, KanaPic>()
  for (const w of VOCAB) {
    const word = toPlain(w.jp), imgs = WORD_PICS[word], kana = toKana(w.jp)
    // Solo nombres del N5, y sin mezclar los dos alfabetos
    if (!imgs || w.src === 'N4' || w.cat === 'adjetivos' || kindOf(w.jp) || out.has(kana) || !/^([ぁ-ゖ]+|[ァ-ヶー]+)$/.test(kana)) continue
    out.set(kana, { ...make(kana, w.es, scriptOf(kana)), word, cat: w.cat, imgs })
  }
  return (all = [...out.values()])
}
const has = (t: KanaText, k: string) => t.units.some((u) => !u.fixed && u.k === k)
/** Las que ya se pueden leer cuando se practica ese carácter */
const readable = (k: string) => kanaPics().filter((t) => t.script === scriptOf(k) && t.level <= kanaLevel(k))
export const picsWith = (k: string) => shuffle(readable(k).filter((t) => has(t, k)))

const clash = (a: KanaPic, b: KanaPic) => a.kana === b.kana || shortEs(a.es) === shortEs(b.es) || a.imgs.some((i) => b.imgs.includes(i)) || WORD_CONFLICTS.some((s) => s.includes(a.word) && s.includes(b.word))
/** Hasta `n` palabras que no se confundan con las dadas ni entre ellas, mejor de su misma categoría */
export function othersFor(mine: KanaPic[], k: string, n: number, skip: string[] = []): KanaPic[] {
  const out: KanaPic[] = []
  const free = shuffle(readable(k)).filter((t) => !skip.includes(t.kana)).sort((a, b) => +(b.cat === mine[0].cat) - +(a.cat === mine[0].cat))
  for (const x of free) if (out.length < n && [...mine, ...out].every((o) => !clash(o, x))) out.push(x)
  return out
}

/** Escena con una frase a la que le falta la palabra que lleva ese carácter */
export function gapsWith(k: string) {
  return shuffle(KANA_GAPS).flatMap((g) => {
    const t = readable(k).find((x) => x.kana === g.word)
    if (!t || !has(t, k)) return []
    const line = make(`${g.word}_${g.rest}`, g.es, t.script)
    return line.level <= kanaLevel(k) ? [{ ...g, t, line }] : []
  })
}

/** Una receta con ese carácter en algún ingrediente */
export function recipeWith(k: string): { dish: { text: string; es: string; img?: string }; items: KanaPic[] } | null {
  const mine = readable(k)
  const all = RECIPES.flatMap((r) => {
    const items = r.items.flatMap((i) => mine.filter((t) => t.kana === i))
    return items.length === 3 && items.some((t) => has(t, k)) ? [{ dish: { text: r.dish, es: r.es, img: r.pic }, items }] : []
  })
  return all.length ? pick(all) : null
}
/** Tres palabras, una con ese carácter; `shop` si las tres se pueden comprar */
export function listWith(k: string): { shop: boolean; items: KanaPic[] } | null {
  const first = picsWith(k)[0], more = first ? othersFor([first], k, 2) : []
  if (more.length < 2) return null
  const items = shuffle([first, ...more])
  return { items, shop: items.every((t) => GOODS.includes(t.cat) && !ROOMS.includes(t.kana)) }
}
