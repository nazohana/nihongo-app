/**
 * Separa un texto japonés en palabras y busca cada una en el vocabulario, también conjugada.
 * Lo usa <Words> para marcar palabras. Los textos nuevos (canciones, manga…) pueden añadir
 * las suyas con registerWords().
 */
import type { ItemRef, VocabWord } from './types'
import { conjugate, conjugateTo, kindOf } from './conjugate'
import { numToEs } from './variants'
import { VOCAB } from '../data/vocab'
import { GLOSSARY } from '../data/glosario'

export interface WordEntry { jp: string; es: string; vocabId?: string }
export interface Token {
  /** Texto con lecturas, tal como aparece */
  text: string
  /** Posición en el texto original (sin contar corchetes de hueco) */
  start: number
  end: number
  /** false en espacios y puntuación */
  word: boolean
  /** Palabra del diccionario (en su forma base) */
  entry?: WordEntry
  /** Forma conjugada, si no es la base */
  form?: string
  /** Nombre de persona: el bocadillo lo dice y no se guarda en Repaso */
  name?: boolean
}

interface Unit { src: string; plain: string; kana: string; start: number }
const UNIT = /([\u3400-\u9fff々〆ヶ]+)\{([^}]+)\}|[\s\S]/g
function unitsOf(text: string): Unit[] {
  return [...text.matchAll(UNIT)].map((m) => ({ src: m[0], plain: m[1] ?? m[0], kana: m[2] ?? m[0], start: m.index }))
}
const plainOf = (u: Unit[]) => u.map((x) => x.plain).join('')
const kanaOf = (u: Unit[]) => u.map((x) => x.kana).join('')

interface Hit { entry: WordEntry; form?: string; kana: string; kanaKey: boolean }
let index: Map<string, Hit[]> | null = null
let maxLen = 0
let extra: WordEntry[] = []

function addKey(key: string, h: Hit) {
  const l = index!.get(key)
  if (l) l.push(h)
  else index!.set(key, [h])
  if (key.length > maxLen) maxLen = key.length
}
/** Solo se reconocen en kanji: en kana se confunden con otra cosa (ほし|いか en ほしいか, 五つ|の). */
const KANJI_ONLY = new Set(['以下{いか}', '角{つの}', '缶{かん}'])
function addForm(jp: string, entry: WordEntry, form?: string) {
  const u = unitsOf(jp)
  const plain = plainOf(u), kana = kanaOf(u)
  addKey(plain, { entry, form, kana, kanaKey: false })
  if (kana !== plain && !KANJI_ONLY.has(jp)) addKey(kana, { entry, form, kana, kanaKey: true })
}
function addEntry(e: WordEntry) {
  addForm(e.jp, e)
  for (const f of conjugate(e.jp)) addForm(f.jp, e, f.id)
}
function build() {
  index = new Map()
  // El orden decide cuando dos palabras se escriben igual: primero el vocabulario.
  for (const v of VOCAB) {
    if (/[。、？！…]/.test(v.jp) || v.jp.length > 24) continue // frases enteras
    addEntry({ jp: v.jp.replace(/^[〜~]/, ''), es: v.es, vocabId: v.id })
  }
  for (const g of GLOSSARY) addEntry(g)
  for (const g of extra) addEntry(g)
}

/** Añade palabras de un contenido nuevo para que se reconozcan y tengan significado. */
export function registerWords(list: { jp: string; es: string }[]) {
  const added = list.filter((w) => !extra.some((e) => e.jp === w.jp))
  extra = extra.concat(added)
  if (index) added.forEach(addEntry)
}

/** Palabras que solo valen dentro de unos textos concretos (habla coloquial de los mangas). */
const scoped = new Map<string, Map<string, Hit>>()
export function registerGloss(texts: string[], list: { jp: string; es: string }[]) {
  const m = new Map<string, Hit>()
  const add = (jp: string, entry: WordEntry, form?: string) => { const u = unitsOf(jp); m.set(plainOf(u), { entry, form, kana: kanaOf(u), kanaKey: false }) }
  for (const e of list) for (const f of conjugate(e.jp)) add(f.jp, e, f.id)
  for (const e of list) add(e.jp, e) // la palabra tal cual gana a la forma de otra
  for (const t of texts) scoped.set(t, m)
}

function lookup(units: Unit[]): Hit | undefined {
  const plain = plainOf(units)
  const hits = index!.get(plain)
  if (!hits) return undefined
  const kana = kanaOf(units)
  const read = units.some((u) => u.kana !== u.plain)
  const ok = read ? hits.filter((h) => h.kana === kana) : hits // 人{じん} no es 人{ひと}
  // Antes la palabra tal cual que una conjugación de otra: よく es «a menudo» antes que いい.
  return ok.find((h) => !h.kanaKey && !h.form) ?? ok.find((h) => !h.form) ?? ok.find((h) => !h.kanaKey) ?? ok[0]
}

const DIGIT: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }
const MULT: Record<string, number> = { 十: 10, 百: 100, 千: 1000 }
function kanjiNumber(s: string): number {
  let total = 0, part = 0, d = 0
  for (const c of s) {
    if (DIGIT[c]) d = DIGIT[c]
    else if (MULT[c]) { part += (d || 1) * MULT[c]; d = 0 }
    else { total += (part + d) * 10000; part = 0; d = 0 }
  }
  return total + part + d
}
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const pl = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
const COUNTERS: Record<string, (n: number) => string> = {
  '': (n) => `${numToEs(n)} (${n})`, 円: (n) => pl(n, 'yen', 'yenes'), 時: (n) => (n === 1 ? 'la 1' : `las ${n}`) + ' (hora)', 分: (n) => pl(n, 'minuto', 'minutos'),
  時間: (n) => pl(n, 'hora', 'horas') + ' (duración)', 週間: (n) => pl(n, 'semana', 'semanas'), 日: (n) => `día ${n}; ${pl(n, 'día', 'días')}`,
  月: (n) => MONTHS[n - 1] ?? `mes ${n}`, 年: (n) => `${pl(n, 'año', 'años')}; año ${n}`, 歳: (n) => pl(n, 'año', 'años') + ' (edad)', 才: (n) => pl(n, 'año', 'años') + ' (edad)',
  人: (n) => pl(n, 'persona', 'personas'), 階: (n) => `planta ${n}`, 回: (n) => pl(n, 'vez', 'veces'), 度: (n) => pl(n, 'vez', 'veces') + '; grados',
  枚: (n) => `${n} (cosas planas)`, 本: (n) => `${n} (cosas alargadas)`, 台: (n) => `${n} (máquinas o vehículos)`, 冊: (n) => pl(n, 'libro', 'libros'),
  匹: (n) => pl(n, 'animal pequeño', 'animales pequeños'), 個: (n) => `${n} (objetos)`, 杯: (n) => pl(n, 'vaso o taza', 'vasos o tazas'), 足: (n) => `${n} ${n === 1 ? 'par' : 'pares'} (calzado)`,
  番: (n) => `número ${n}`, つ: (n) => `${n} (cosas)`,
}
const NUM = /^([一二三四五六七八九十百千万]+)(円|時間|時|分|週間|日|月|年|歳|才|人|階|回|度|枚|本|台|冊|匹|個|杯|足|番|つ|)$/
/** Números con o sin contador: 二千五百円 → «2500 yenes». */
function numberHit(units: Unit[]): Hit | undefined {
  const m = plainOf(units).match(NUM)
  if (!m) return undefined
  return { entry: { jp: units.map((u) => u.src).join(''), es: COUNTERS[m[2]](kanjiNumber(m[1])) }, kana: '', kanaKey: false }
}

const SEP = /[\s\u3000。、！？!?.,:;()（）「」『』〜~…・/／|«»"'＿\-—→]/
const JA = /[\u3040-\u30ff\u3400-\u9fff々ー]/
const script = (c: string) => (/[\u3400-\u9fff々]/.test(c) ? 'k' : /[\u30a0-\u30ffー]/.test(c) ? 't' : /[\u3040-\u309f]/.test(c) ? 'h' : 'x')

/** En los datos, los nombres propios se apuntan así: «Tanaka (apellido)». */
const NAME_ES = /\((nombre|nombre del gato|apellido|escritor)\)$/
const SUFFIX = /^(さん|ちゃん|くん|さま|君|様|氏|先生|先輩)/
// Lo que termina así es un oficio o un cargo (花屋さん), no un nombre.
const ROLE = /[屋店員者長主手官客]$/
/** Una palabra sin significado conocido y seguida de さん, ちゃん, くん… se toma por el nombre de alguien. */
function markNames(list: Token[]): Token[] {
  // Los sufijos que se quedaron pegados al nombre se separan: たろうくん → たろう + くん
  const out = list.flatMap((t) => {
    const m = t.word && !t.entry && t.text.match(/^(.{2,}?)(さん|ちゃん|くん|さま|君\{くん\}|様\{さま\})$/)
    if (!m) return [t]
    const cut = t.start + m[1].length
    return [{ ...t, text: m[1], end: cut }, { text: m[2], start: cut, end: t.end, word: true, entry: lookup(unitsOf(m[2]))?.entry }]
  })
  out.forEach((t, i) => {
    if (!t.word) return
    const u = unitsOf(t.text)
    if (t.entry ? NAME_ES.test(t.entry.es) : out[i + 1] && SUFFIX.test(out[i + 1].text) && kanaOf(u).length > 1 && !ROLE.test(plainOf(u))) t.name = true
  })
  return out
}

const cache = new Map<string, Token[]>()

/** Divide un texto (con lecturas entre llaves, sin corchetes) en palabras. */
export function tokenize(text: string): Token[] {
  if (!index) build()
  const n0 = extra.length
  const key = n0 + '|' + text
  const c = cache.get(key)
  if (c) return c
  const u = unitsOf(text)
  const n = u.length
  const local = scoped.get(text)
  // Camino más barato: pocas palabras y cuantos menos caracteres desconocidos, mejor.
  const best: { cost: number; from: number; hit?: Hit }[] = [{ cost: 0, from: -1 }]
  for (let i = 1; i <= n; i++) best.push({ cost: Infinity, from: -1 })
  for (let i = 0; i < n; i++) {
    const relax = (j: number, cost: number, hit?: Hit) => { if (best[i].cost + cost < best[j].cost) best[j] = { cost: best[i].cost + cost, from: i, hit } }
    relax(i + 1, SEP.test(u[i].plain) ? 0 : 10)
    if (SEP.test(u[i].plain)) continue
    let len = 0
    for (let j = i + 1; j <= n; j++) {
      len += u[j - 1].plain.length
      if (len > maxLen) break
      const us = u.slice(i, j)
      const hit = local?.get(plainOf(us)) ?? lookup(us) ?? numberHit(us)
      // Las palabras de un solo kana solo valen como partículas; cuestan algo más.
      if (hit) relax(j, len === 1 && u[i].plain === u[i].kana ? 2.5 : 2, hit)
    }
  }
  const cuts: { a: number; b: number; hit?: Hit }[] = []
  for (let j = n; j > 0; j = best[j].from) cuts.unshift({ a: best[j].from, b: j, hit: best[j].hit })
  const out: Token[] = []
  let prevScript = ''
  for (const { a, b, hit } of cuts) {
    const us = u.slice(a, b)
    const t = us.map((x) => x.src).join('')
    const last = out[out.length - 1]
    const word = !!hit || (JA.test(us[0].plain) && !SEP.test(us[0].plain))
    const sc = script(us[0].plain)
    // Los caracteres desconocidos seguidos forman una sola palabra (kanji + su terminación en hiragana).
    if (last && !hit && !last.entry && last.word === word && (!word || prevScript === sc || (prevScript === 'k' && sc === 'h'))) {
      last.text += t
      last.end = us[us.length - 1].start + us[us.length - 1].src.length
    } else out.push({ text: t, start: us[0].start, end: us[us.length - 1].start + us[us.length - 1].src.length, word, entry: hit?.entry, form: hit?.form })
    prevScript = hit ? '' : sc
  }
  if (cache.size > 300) cache.clear()
  const named = markNames(out)
  cache.set(key, named)
  return named
}

/** Lo que se guarda en Repaso al marcar una palabra: vocabulario y, si está conjugada, su forma en gramática. */
export function refsOf(t: Token, ctx?: { jp: string; es: string }): ItemRef[] {
  if (!t.word || t.name) return []
  const e = t.entry
  if (!e) return [{ src: 'word', id: t.text, jp: t.text, es: '', ctx }]
  const refs: ItemRef[] = [e.vocabId ? { src: 'vocab', id: e.vocabId } : { src: 'word', id: e.jp, jp: e.jp, es: e.es }]
  if (t.form && kindOf(e.jp)) refs.push({ src: 'conj', id: `${e.vocabId ?? e.jp}|${t.form}`, base: e.jp, es: e.es, form: t.form })
  return refs
}

/** Lo que va a Repaso al fallar una frase: sus palabras del vocabulario o, si no tiene ninguna, las demás con significado. */
export function phraseRefs(tokens: Parameters<typeof refsOf>[0][]): ItemRef[] {
  const refs = tokens.flatMap((t) => refsOf(t)), vocab = refs.filter((r) => r.src === 'vocab')
  return vocab.length ? vocab : refs.filter((r) => r.src === 'word' && r.es && !isNameRef(r))
}
/** Nombres que se guardaron en Repaso antes de reconocerlos como tales. */
export const isNameRef = (r: ItemRef) => r.src === 'word' && (NAME_ES.test(r.es) || (!r.es && !!r.ctx && tokenize(r.ctx.jp.replace(/[[\]]/g, '')).some((t) => t.name && t.text === r.jp)))

/** Palabras guardadas sin significado que ahora sí se conocen: 皿 → お皿 «plato». null si sigue sin conocerse. */
export function knownRefsOf(r: ItemRef): ItemRef[] | null {
  if (r.src !== 'word' || r.es || !r.ctx || (plainOf(unitsOf(r.jp)).length < 2 && !r.jp.includes('{'))) return null
  const t = tokenize(r.ctx.jp.replace(/[[\]]/g, '')).find((x) => x.entry && !x.name && x.text.includes(r.jp))
  return t ? refsOf(t, r.ctx) : null
}

export const modelOf = (r: Extract<ItemRef, { src: 'conj' }>) => conjugateTo(r.base, r.form) ?? r.base
export const toVocab = (r: Extract<ItemRef, { src: 'word' }>): VocabWord => ({ id: r.id, jp: r.jp, es: r.es, cat: '' })

/**
 * Para textos ya troceados (letras de canciones, manga): crea el token de una palabra suelta.
 * `base` es la palabra de diccionario (verbos en forma ます: 走{はし}ります) y `es` su significado.
 */
export function tokenFor(text: string, base?: string, es?: string): Token {
  const known = tokenize(text)
  if (known.length === 1 && known[0].entry && (!base || known[0].entry.jp === base || !es)) return known[0]
  const token: Token = { text, start: 0, end: text.length, word: true }
  if (!base || !es) return token
  const vocab = VOCAB.find((v) => v.jp === base)
  token.entry = { jp: base, es, vocabId: vocab?.id }
  if (NAME_ES.test(es)) token.name = true
  const plain = plainOf(unitsOf(text)), kana = kanaOf(unitsOf(text))
  if (base !== text) token.form = conjugate(base).find((f) => { const u = unitsOf(f.jp); return plainOf(u) === plain || kanaOf(u) === kana })?.id
  return token
}
