/** Las letras de cada carta de la Ruta: en todo test de una lección o de una ruta del N5 entra alguna actividad de hiragana, katakana o kanji, con una letra sacada de una palabra de su vocabulario, que se enseña al corregir. */
import { KANA } from '../data/kana'
import { KANJI } from '../data/kanji'
import { TOPIC_WORDS } from '../data/vocab'
import { Asked, drawOne, kanaUnits, kanjiUnits, type Unit } from './engine'
import { toKana, toPlain } from './furigana'
import { pick, shuffle } from './random'
import { isSign } from './signs'
import { getState } from './store'
import type { Activity, VocabWord } from './types'
import { isIllustrated } from './visual'

type Script = 'hira' | 'kata' | 'kanji'
/** Cortas y de elegir: así salen también en los Reels */
const KINDS: Record<Script, string[]> = { hira: ['read', 'find', 'listen'], kata: ['read', 'find', 'listen'], kanji: ['meaning', 'reading', 'listen'] }
const KANA_BY = new Map(KANA.map((k) => [k.k, k])), KANJI_BY = new Map(KANJI.map((k) => [k.k, k]))

/** Las letras de una palabra; «きゃ» es una sola */
function kanaIn(word: string) {
  const out: string[] = []
  for (let i = 0; i < word.length; i++) {
    const two = word.slice(i, i + 2)
    if (/^.[ゃゅょャュョァィゥェォ]$/.test(two)) { out.push(two); i++ } else out.push(word[i])
  }
  return out.filter((k) => KANA_BY.has(k))
}
const isKata = (k: string) => /[ァ-ヶ]/.test(k)

/** Las letras de un vocabulario, cada una con una de sus palabras */
function lettersOf(words: VocabWord[]) {
  const found: Record<Script, Map<string, VocabWord>> = { hira: new Map(), kata: new Map(), kanji: new Map() }
  for (const w of shuffle(words)) {
    const plain = toPlain(w.jp)
    if (plain.length > 8 || /[〜～…（(・\s]/.test(plain)) continue
    for (const k of kanaIn(toKana(w.jp))) { const at = found[isKata(k) ? 'kata' : 'hira']; if (!at.has(k)) at.set(k, w) }
    for (const k of plain) if (KANJI_BY.has(k) && !found.kanji.has(k)) found.kanji.set(k, w)
  }
  return found
}
const unitsOf = (script: Script, letters: Map<string, VocabWord>): Unit[] => (script === 'kanji'
  // La lectura que se pregunta es la de la palabra del módulo
  ? kanjiUnits([...letters].map(([k, w]) => ({ ...KANJI_BY.get(k)!, ex: [{ jp: w.jp, es: w.es }] })))
  : kanaUnits([...letters.keys()].map((k) => KANA_BY.get(k)!)))

/** Cuántas entran en un test */
const lettersIn = (n: number) => (n < 10 ? 1 : 2)
/** El test con sus letras, en el sitio de otras tantas preguntas sin dibujo: dura lo mismo. De un test a otro se turnan los alfabetos que haya en el vocabulario. `topics`: los módulos de los que es */
export function withLetters(acts: Activity[], topics: string[]): Activity[] {
  const words = topics.flatMap((t) => TOPIC_WORDS[t] ?? []).filter((w) => w.src !== 'N4')
  if (!acts.length || !words.length) return acts
  const letters = lettersOf(words), asked = new Asked(), out = [...acts], used = new Set<number>()
  const turn = Object.values(getState().log).reduce((n, d) => n + d[0], 0)
  const scripts = (['hira', 'kanji', 'kata'] as const).filter((s) => letters[s].size)
  for (let i = 0; i < lettersIn(acts.length) && scripts.length; i++) {
    const script = scripts[(turn + i) % scripts.length]
    const a = drawOne(unitsOf(script, letters[script]), asked, () => KINDS[script], [], true)
    if (!a) continue
    const ref = a.refs[0], w = 'id' in ref ? letters[script].get(ref.id) : undefined
    if (!w) continue
    // Ni lo que se escucha, ni lo ilustrado, ni los letreros, ni lo que solo sale una vez si hay algo repetido
    const plain = out.map((x, k) => ({ x, k })).filter(({ x, k }) => !used.has(k) && ['choice', 'write', 'order', 'pairs'].includes(x.kind) && !isIllustrated(x) && !isSign(x) && !(x.kind === 'choice' && x.speak))
    if (!plain.length) break
    const twice = plain.filter(({ x }) => plain.filter((y) => y.x.kind === x.kind).length > 1), { k } = pick(twice.length ? twice : plain)
    out[k] = { ...a, ...('explanation' in a && script !== 'kanji' && { explanation: `${a.explanation} Está en «${w.jp}» (${w.es}).` }), means: [{ jp: w.jp, es: w.es }] } as Activity
    used.add(k)
  }
  return out
}
/** El alfabeto de una actividad de letras */
export const letterName = ({ refs: [r] }: Activity) => (r?.src === 'kanji' ? 'Kanji' : r?.src === 'kana' ? (isKata(r.id) ? 'Katakana' : 'Hiragana') : undefined)
