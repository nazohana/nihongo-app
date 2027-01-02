/**
 * Palabras y frases escritas solo con kana, para los tests de hiragana y katakana (content/kana.txt).
 * Su nivel es el del carácter más difícil que llevan, así que en «básico» no sale ninguna con dakuten.
 */
import * as wanakana from 'wanakana'
import raw from '../../content/kana.txt?raw'
import { KANA, LOOKALIKES } from '../data/kana'
import { shuffle } from './random'
import { hardness } from './traps'

export type Script = 'hira' | 'kata'
export interface KanaText {
  script: Script
  /** Como se escribe, con espacios entre las palabras de una frase */
  kana: string
  es: string
  sentence: boolean
  /** Lectura que se enseña: kōhī o kasa wa… */
  romaji: string
  level: number
  units: Unit[]
  /** Ilustraciones de lo que significa (public/scenes). Sin ellas no se pregunta */
  pics: string[]
}
/** Un carácter (きゃ cuenta como uno). fixed: signos, partículas y, en las frases de katakana, el hiragana */
interface Unit { k: string; fixed: boolean; /** Partícula は, へ o を, que se lee wa, e, o */ sound?: string; /** Partícula: al leer va separada (neko wa) */ gap?: boolean }

const LEVEL: Record<string, number> = { basico: 0, dakuten: 1, combinado: 2, extranjero: 3 }
const INFO = new Map(KANA.map((k) => [k.k, { r: k.r.split('/')[0], level: LEVEL[k.group.split('-')[1]] }]))
export const kanaLevel = (k: string) => INFO.get(k)?.level ?? 0
/** Las letras que ya se han visto, mientras se prepara el test de una lección de las rutas 1 y 2: lo demás no sale, ni siquiera como opción. Sin nada, todas */
let known: Set<string> | undefined
export function onlyWith<T>(letters: Set<string> | undefined, make: () => T): T {
  const before = known
  known = letters
  try { return make() } finally { known = before }
}
/** ¿Se ha visto ya? Lo que no es una letra, como la raya ー, no cuenta */
export const isKnown = (k: string) => !known || known.has(k) || !(INFO.has(k) || /[っッ]/.test(k))
export const allKnown = (t: KanaText) => !known || t.units.every((u) => isKnown(u.k))
const PARTICLE: Record<string, string> = { は: 'wa', へ: 'e', を: 'o' }
const MARKS: Record<string, string> = { '。': '.', '？': '?', '、': ',', ' ': ' ' }
const MACRON: Record<string, string> = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' }
const isKata = (k: string) => /[ァ-ヶー]/.test(k)

function split(text: string, script: Script): Unit[] {
  const out: Unit[] = []
  for (const [w, word] of text.split(' ').entries()) {
    if (w) out.push({ k: ' ', fixed: true })
    for (const [p, part] of word.split('_').entries()) {
      const bare = part.replace(/[。？、]$/, '')
      if (p && PARTICLE[bare]) out.push({ k: bare, fixed: true, sound: PARTICLE[bare], gap: true })
      else for (let i = 0; i < bare.length; ) {
        const k = INFO.has(bare.slice(i, i + 2)) ? bare.slice(i, i + 2) : bare[i]
        out.push({ k, fixed: p > 0 || (script === 'kata' && !isKata(k)), gap: p > 0 && !i })
        i += k.length
      }
      if (bare !== part) out.push({ k: part.slice(-1), fixed: true })
    }
  }
  return out
}

/** typed: como se teclea (ko-hi-); si no, con la raya sobre la vocal (kōhī). */
function read(units: Unit[], typed = false): string {
  let out = ''
  for (const [i, u] of units.entries()) {
    if (u.gap && !typed) out += ' '
    if (MARKS[u.k]) out += MARKS[u.k]
    else if (u.sound) out += u.sound
    else if (u.k === 'ー') out = typed ? out + '-' : out.slice(0, -1) + (MACRON[out.slice(-1)] ?? out.slice(-1))
    else if (/[っッ]/.test(u.k)) { const next = INFO.get(units[i + 1]?.k)?.r ?? ''; out += typed ? next.charAt(0) : next.startsWith('ch') ? 't' : next.charAt(0) }
    else {
      const r = INFO.get(u.k)?.r
      if (r === undefined) throw new Error(`kana.txt: «${u.k}» no está en los alfabetos`)
      out += /^[んン]$/.test(u.k) && /^[aiueoy]/.test(INFO.get(units[i + 1]?.k)?.r ?? '') ? "n'" : r
    }
  }
  return out.trim()
}
const join = (units: Unit[]) => units.map((u) => u.k).join('')

export function make(text: string, es: string, script: Script, pics: string[] = []): KanaText {
  const units = split(text, script), sentence = / |_/.test(text)
  return { script, kana: join(units), es, sentence, romaji: read(units), level: Math.max(...units.map((u) => (u.fixed ? 0 : kanaLevel(u.k)))), units, pics }
}

let all: KanaText[] | null = null
export function kanaTexts(): KanaText[] {
  if (all) return all
  all = []
  let script: Script = 'hira'
  for (const line of raw.split('\n')) {
    if (!line.trim() || line.startsWith('//')) continue
    if (line.startsWith('@')) { script = line.slice(1).trim() as Script; continue }
    for (const x of line.split(';')) { const [jp, es, pics] = x.split('=').map((y) => y.trim()); all.push(make(jp, es, script, pics?.split('+'))) }
  }
  return all
}

/** Palabras, o frases, con ilustración que llevan ese carácter y ninguno más difícil */
export const textsWith = (k: string, sentence: boolean) =>
  shuffle(kanaTexts().filter((t) => t.sentence === sentence && t.pics.length && t.level <= kanaLevel(k) && allKnown(t) && t.units.some((u) => !u.fixed && u.k === k)))

/* ---------- comparar lo que se escribe ---------- */
/** Deja igual lo que se puede escribir de varias formas: shi/si, chi/ti, ō/ou/oo, -… */
const loose = (s: string) => {
  let x = s.toLowerCase().normalize('NFD').replace(/([aiueo])[\u0304\u0302]/g, '$1$1').normalize('NFC')
  while (/[aiueo]-/.test(x)) x = x.replace(/([aiueo])-/g, '$1$1')
  return x.replace(/[^a-z]/g, '')
    .replace(/sh/g, 'sy').replace(/ch/g, 'ty').replace(/cty/g, 'tty').replace(/j/g, 'zy').replace(/([stz])y+i/g, '$1i').replace(/yy/g, 'y')
    .replace(/tsu/g, 'tu').replace(/fu/g, 'hu').replace(/wo/g, 'o').replace(/m(?=[bp])/g, 'n').replace(/ou/g, 'oo').replace(/ei/g, 'ee')
}
/** Aquí la う es la terminación del verbo o empieza otra parte de la palabra: no alarga la vocal */
const NOT_LONG = /おもう|ひろう|すう$|みずうみ/
/** Posición de las vocales que solo alargan la anterior: ー y las de おお, こう, くう, かあ, いい… (no la い de えい, que en rōmaji se escribe siempre) */
export const longVowels = (t: KanaText) => t.units.flatMap((u, i) => {
  const prev = t.units[i - 1]
  if (!prev || MARKS[prev.k]) return []
  if (u.k === 'ー') return [i]
  if (u.gap || u.sound || prev.sound || NOT_LONG.test(t.kana)) return []
  const v = INFO.get(prev.k)?.r.slice(-1), own = /^[あいうえおアイウエオ]$/.test(u.k) ? INFO.get(u.k)!.r : ''
  return own && (own === v || (own === 'u' && v === 'o')) ? [i] : []
})
/**
 * Si ese rōmaji es la lectura del texto. は, へ y を valen también como ha, he y wo.
 * También vale sin marcar las vocales largas (sutsu por sūtsu): `short` son las que se han dejado cortas.
 */
export function sameReading(typed: string, kana: string): { short: string[] } | null {
  const t = kanaTexts().find((x) => x.kana === kana)
  if (!t) return null
  const v = loose(typed), long = longVowels(t)
  const drops = Array.from({ length: 2 ** long.length }, (_, m) => long.filter((_, b) => m & (1 << b))).sort((a, b) => a.length - b.length)
  for (const drop of drops) {
    const units = t.units.filter((_, i) => !drop.includes(i))
    if ([units, units.map((u) => ({ ...u, sound: undefined }))].some((x) => loose(read(x, true)) === v)) return { short: [...new Set(drop.map((i) => read(t.units.slice(0, i), true).slice(-1)))] }
  }
  return null
}
/** Pasa a kana lo tecleado. live: mientras se escribe, sin convertir aún la n suelta */
export const typeKana = (s: string, script: Script | undefined, live = false) => {
  const opt = live ? { IMEMode: true } : undefined
  return script === 'kata' ? wanakana.toKatakana(s, opt) : wanakana.toKana(s, opt)
}
/** Rōmaji con el que sale la palabra al teclearla, o null si no hay una forma sencilla (パーティー) */
export function typedForm(t: KanaText): string | null {
  const r = read(t.units, true)
  return typeKana(r, t.script) === t.kana ? r : null
}

/* ---------- opciones que se parecen ---------- */
const PAIRS = ['かが', 'きぎ', 'くぐ', 'けげ', 'こご', 'さざ', 'しじ', 'すず', 'せぜ', 'そぞ', 'ただ', 'てで', 'とど', 'はばぱ', 'ひびぴ', 'ふぶぷ', 'へべぺ', 'ほぼぽ']
const near = (k: string, level: number): string[] => {
  const h = wanakana.toHiragana(k), kata = isKata(k)
  const swap = level ? PAIRS.filter((p) => p.includes(h[0])).flatMap((p) => [...p].map((c) => c + h.slice(1))) : []
  const small = /[ゃゅょ]$/.test(h) ? [...'ゃゅょ'].map((c) => h[0] + c) : []
  const row = KANA.filter((x) => x.k.length === k.length && isKata(x.k) === kata && kanaLevel(x.k) === kanaLevel(k) && x.r[0] === INFO.get(k)?.r[0]).map((x) => x.k)
  return [...shuffle([...(LOOKALIKES[k] ?? []), ...[...swap, ...small].map((x) => (kata ? wanakana.toKatakana(x) : x))]), ...shuffle(row)]
    .filter((x) => x !== k && INFO.has(x) && kanaLevel(x) <= level && isKnown(x) && !/[をヲんンぢヂづヅ]/.test(x))
}
/** El mismo texto con un carácter cambiado por otro parecido, empezando por `focus` (no al bajar la dificultad, lib/traps.ts); si faltan, otros textos del mismo largo. */
export function lookalikes(t: KanaText, focus: string, n = 3): { kana: string; romaji: string }[] {
  const seen = new Set([loose(t.romaji)])
  const out: { kana: string; romaji: string }[] = []
  const add = (kana: string, romaji: string) => { const key = loose(romaji); if (out.length < n && !seen.has(key)) { seen.add(key); out.push({ kana, romaji }) } }
  const spots = shuffle(t.units.map((u, i) => i).filter((i) => !t.units[i].fixed && INFO.has(t.units[i].k)))
    .sort((a, b) => +(t.units[b].k === focus) - +(t.units[a].k === focus))
  for (let round = 0; round < (hardness() < 0 ? 0 : 3) && out.length < n; round++) for (const i of spots) {
    const k = near(t.units[i].k, t.level)[round]
    if (!k) continue
    const units = t.units.map((u, j) => (j === i ? { ...u, k } : u))
    add(join(units), read(units))
  }
  for (const o of shuffle(kanaTexts().filter((x) => x.script === t.script && x.sentence === t.sentence && x.level <= t.level && Math.abs(x.kana.length - t.kana.length) < 3 && allKnown(x)))) add(o.kana, o.romaji)
  return out
}
