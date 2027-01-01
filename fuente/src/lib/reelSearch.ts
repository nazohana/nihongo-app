/**
 * Buscador de Home: por tema, lección, palabra (en español, kana, kanji o rōmaji) o por lo que explica su teoría.
 * Es flexible: da igual con tildes o sin ellas, en singular o en plural, a medio escribir o con una errata, y entiende algunas palabras parecidas (ALIKE).
 */
import * as wanakana from 'wanakana'
import { KANA } from '../data/kana'
import { KANJI } from '../data/kanji'
import { TOPICS } from '../data/topics'
import { VOCAB_BY_ID } from './engine'
import { toKana, toPlain } from './reading'
import { themes } from './mission'
import { isLegend, legendOf } from './legends'
import { wordsOf } from './missions'
import { allReels, type Reel } from './reels'
import type { State } from './store'
import { stories } from './stories'
import { shortEs } from './visual'

/** Maneras de decir lo mismo: buscar una encuentra también las demás de su línea, con menos fuerza */
const ALIKE = [
  'numero contar cifra cantidad contador precio', 'comida comer alimento restaurante cocina bebida', 'viaje viajar turismo turista hotel', 'trabajo profesion oficio empleo', 'clima tiempo estacion lluvia',
  'transporte tren metro autobus coche', 'casa hogar habitacion mueble', 'pasado preterito ayer', 'fecha dia mes semana calendario cumpleanos', 'hora reloj minuto', 'cancion musica karaoke cantar', 'historieta cuento manga leer comic',
  'alfabeto letra silabario kana hiragana katakana', 'posesivo mio tuyo', 'existir hay estar', 'deseo querer', 'familia madre padre hermano', 'comprar tienda compra dinero', 'cultura tradicion costumbre', 'permiso poder prohibir', 'comparar mas que', 'saludo hola presentarse', 'posicion ubicacion donde encima debajo', 'cuerpo medico salud enfermo',
].map((x) => x.split(' ').map((w) => stem(w)))
/** Sobran al buscar, salvo que sean lo único que se ha escrito */
const EMPTY = new Set('a al como con cosas de del e el en es esta la las lo los me mi o para por que se ser su sobre un una uno y yo aprender estudiar practicar palabras'.split(' '))

const JA = /[\u3040-\u30ff\u3400-\u9fff々]/
/** Minúsculas, sin tildes y con el katakana en hiragana. Los acentos se quitan solo del alfabeto latino: が no es か. */
const clean = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
const latin = (s: string) => clean(s).match(/[a-z0-9]+/g) ?? []
/** tōkyō, toukyou y tokyo son lo mismo */
const long = (s: string) => s.replace(/ou|oo/g, 'o').replace(/uu/g, 'u')
function stem(w: string): string {
  const x = w.length > 4 ? w.replace(/(es|s)$/, '') : w
  return x.length > 4 ? x.replace(/(ar|er|ir|[aeo])$/, '') : x
}

interface Field { weight: number; /** Texto japonés, tal cual y con su lectura */ ja: string; /** Cuántas veces sale cada palabra */ words: Map<string, number>; roma: Set<string>; /** De qué palabra del vocabulario viene */ from?: string }
function field(weight: number, texts: string[], from?: string): Field {
  const all = texts.join('\n'), words = new Map<string, number>(), kana = toKana(all)
  // Sin las lecturas entre llaves, para que no cuenten como palabras sueltas
  for (const w of latin(toPlain(all))) words.set(w, (words.get(w) ?? 0) + 1)
  // La teoría se busca en rōmaji por sus títulos y ejemplos; suelta, は se lee también «wa»
  const roma = new Set((kana.match(/[\u3041-\u30fc]+/g) ?? []).flatMap((x) => [wanakana.toRomaji(x), ...(x === 'は' ? ['wa'] : x === 'を' ? ['o'] : x === 'へ' ? ['e'] : [])]).map((x) => long(clean(x))))
  return { weight, ja: clean(`${toPlain(all)}\n${kana}`).replace(/[^\S\n]+/g, ''), words, roma, from }
}
const wordFields = (list: { jp: string; es: string }[], weight: number) => list.map((w) => field(weight, [w.jp, w.es], toPlain(w.jp).length < 13 ? `${w.jp}: ${w.es.length > 32 ? shortEs(w.es) : w.es}` : 'Sale en una de sus frases'))

/** Un título con una partícula suelta («2.4 が y を»), aunque no use esa palabra */
const PARTICLE = /(?<![\u3041-\u9fff])[はがをにでとへもの](?![\u3041-\u9fff])/
const SUBS = new Map(TOPICS.flatMap((topic) => topic.subtopics.map((sub) => [sub.id, { topic, sub }] as const)))
function fieldsOf(r: Reel): Field[] {
  const out = [field(10, [r.title]), field(6, [r.over]), field(4, [r.tag]), field(3, [r.text])], hit = SUBS.get(r.id)
  if (hit) {
    const { sub, topic } = hit, heads = [...sub.theory.matchAll(/^#+ (.*)$|\*\*(.+?)\*\*/gm)].map((m) => m[1] ?? m[2])
    out.push(field(9, [sub.title]), field(6, [topic.title, topic.jp]), field(5, heads), field(1.6, [sub.theory, ...sub.items.flatMap((x) => [x.jp, x.es])]))
    if (PARTICLE.test(toPlain(sub.title))) out.push(field(4.5, ['partícula']))
    out.push(...wordFields(sub.words ?? [], 5), ...wordFields((sub.vocab ?? []).flatMap((id) => VOCAB_BY_ID.get(id) ?? []), 3))
  } else if (r.id.startsWith('voc-')) out.push(...wordFields(wordsOf(r.id), 5))
  else if (r.id.startsWith('kanji-')) out.push(...KANJI.filter((k) => 'kanji-' + k.group === r.id).map((k) => field(5, [k.k, k.es, k.on ?? '', k.kun ?? ''], `${k.k}: ${shortEs(k.es)}`)))
  else if (/^(hira|kata)/.test(r.id)) out.push(field(4.5, KANA.filter((k) => k.group === r.id).map((k) => k.k)))
  else if (isLegend(r.id)) { const l = legendOf(r.id)!; out.push(field(5, l.names.map((n) => `${n.jp} ${n.say}`)), field(2, [l.jp, l.when, ...l.pages])) }
  else if (r.id.startsWith('cultura-')) out.push(field(3, themes().filter((t) => t.title === r.title).map((t) => t.text)))
  else { const story = stories().find((x) => r.id.includes(x.id)); if (story) out.push(field(3, story.pages.map((p) => JSON.stringify(p)))) }
  return out
}

/** Letras que cambian, sobran o faltan entre dos palabras; más de `max` no interesa */
function typos(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max || a[0] !== b[0]) return false
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) row = row.reduce<number[]>((r, up, j) => [...r, j ? Math.min(up + 1, r[j - 1] + 1, row[j - 1] + +(a[i - 1] !== b[j - 1])) : i], [])
  return row[b.length] <= max
}
/** De 0 a 1: cuánto se parece lo escrito a algo de ese texto */
function match(t: string, f: Field): number {
  if (JA.test(t)) {
    // Un kana suelto sale en cualquier frase: solo cuenta en títulos y palabras clave
    if (t.length === 1 && /[\u3041-\u3096]/.test(t) && (f.weight < 5 || f.from)) return 0
    return f.ja.split('\n').includes(t) ? 1 : f.ja.includes(t) ? 0.8 : f.words.has(wanakana.toRomaji(t)) ? 0.7 : 0
  }
  const often = (w: string) => Math.min(f.words.get(w)! - 1, 5) * (f.weight < 2 ? 0.12 : 0)
  if (f.words.has(t)) return 1 + often(t)
  const r = long(t)
  if (f.roma.has(r)) return 0.95
  let best = 0
  const root = stem(t), alike = ALIKE.find((g) => g.includes(root)), max = t.length >= 7 ? 2 : 1
  for (const w of f.words.keys()) {
    const s = t.length >= 3 && w.startsWith(t) ? 0.85 : t.length >= 4 && stem(w) === root ? 0.85 + often(w) : alike?.includes(stem(w)) ? 0.5 : t.length >= 5 && best < 0.3 && typos(t, w, max) ? 0.3 : 0
    if (s > best) best = s
  }
  if (r.length >= 3 && best < 0.75) for (const w of f.roma) if (w.startsWith(r)) return 0.75
  return best
}

export interface Hit { reel: Reel; /** Por qué sale, si no se ve en la tarjeta */ why?: string }
interface Entry { reel: Reel; fields: Field[] }
export type Finder = Entry[]
export const finderOf = (s: State): Finder => allReels(s).map((reel) => ({ reel, fields: fieldsOf(reel) }))

const LONGEST = 30
export function search(finder: Finder, query: string): Hit[] {
  const parts = clean(query).split(/[^a-z0-9\u3041-\u3096ー\u3400-\u9fff々]+/).filter(Boolean), useful = parts.filter((t) => !EMPTY.has(t)), tokens = useful.length ? useful : parts
  const all = finder.map(({ reel, fields }) => {
    let score = 0, found = 0, why: string | undefined
    for (const t of tokens) {
      let best = 0, at: Field | undefined
      for (const f of fields) { const x = f.weight * match(t, f); if (x > best) { best = x; at = f } }
      if (at) { found++; score += best; why ??= at.from ?? (at.weight < 2 || at.weight === 5 ? 'Sale en su teoría' : undefined) }
    }
    return { reel, score, found, why }
  }).filter((x) => x.found)
  // Lo que lo cumple todo; si no hay nada, lo que más cumpla
  const most = Math.max(...all.map((x) => x.found)), hits = all.filter((x) => x.found === most).sort((a, b) => b.score - a.score)
  // Si algo lo lleva en el título, sobran los que solo lo nombran
  return hits.filter((x) => x.score >= hits[0].score * 0.2).slice(0, LONGEST)
}
