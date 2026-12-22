/**
 * Práctica de conjugación: frases con hueco (content/practica.txt), formas sueltas de cada subtema
 * y distractores creíbles (otras formas del mismo verbo o reglas mal aplicadas).
 */
import raw from '../../content/practica.txt?raw'
import { conjugateTo, verbClass } from './conjugate'
import { toPlain } from './furigana'
import type { Distractor, GrammarItem } from './types'
import { VOCAB } from '../data/vocab'
import { TOPIC_WORDS } from '../data/vocabTopics'

/** Nombre y uso de las formas de practica.txt. `to` = forma equivalente en conjugate.ts. */
const FORM: Record<string, { name: string; use: string; to?: string }> = {
  masu: { name: 'la forma ます', use: 'presente o futuro cortés' },
  masen: { name: 'el negativo 〜ません', use: '«no hago», cortés', to: 'masen' },
  mashita: { name: 'el pasado 〜ました', use: '«hice», cortés', to: 'mashita' },
  masendeshita: { name: 'el pasado negativo 〜ませんでした', use: '«no hice», cortés', to: 'masendeshita' },
  mashou: { name: 'la propuesta 〜ましょう', use: '«hagamos…»', to: 'mashou' },
  masenka: { name: 'la invitación 〜ませんか', use: '«¿quieres hacer…?»' },
  tai: { name: 'el deseo 〜たいです', use: '«quiero hacer…»', to: 'tai' },
  takunai: { name: 'el deseo negativo 〜たくないです', use: '«no quiero hacer…»' },
  stem: { name: 'la raíz (ます sin ます)', use: 'se une a 〜に 行{い}きます, 〜ながら o 〜そうです', to: 'stem' },
  te: { name: 'la forma て', use: 'pedir (〜て ください), unir acciones, 〜て います…', to: 'te' },
  teiru: { name: '〜て います', use: 'acción en curso o estado', to: 'teimasu' },
  temo: { name: '〜ても', use: '«aunque…» o permiso (〜ても いいです)' },
  ta: { name: 'la forma た', use: 'pasado informal, 〜た ことが あります…', to: 'ta' },
  tara: { name: '〜たら', use: 'condición: «si… / cuando…»', to: 'tara' },
  tari: { name: '〜たり', use: 'dar ejemplos de acciones', to: 'tari' },
  dict: { name: 'la forma diccionario', use: 'presente informal, 〜ことが できます, 〜まえに…', to: 'dic' },
  nai: { name: 'la forma ない', use: 'negación informal', to: 'nai' },
  nakatta: { name: 'el pasado negativo 〜なかった', use: '«no hice», informal', to: 'nakatta' },
  naide: { name: '〜ないで', use: 'pedir que no se haga (〜ないで ください)', to: 'naide' },
  nakereba: { name: '〜なければ', use: 'obligación (〜なければ なりません) o «si no…»', to: 'nakereba' },
  nakute: { name: '〜なくて', use: '〜なくても いいです («no hace falta») o causa negativa', to: 'nakute' },
  pot: { name: 'la forma potencial', use: 'poder o saber hacer algo', to: 'pot' },
  vol: { name: 'la forma volitiva', use: 'proponer en informal o contar una intención', to: 'vol' },
  ba: { name: 'el condicional ば', use: 'condición: «si…»', to: 'ba' },
  imp: { name: 'el imperativo', use: 'orden tajante', to: 'imp' },
  proh: { name: 'la prohibición 〜な', use: 'prohibir de forma tajante' },
  pas: { name: 'la pasiva', use: 'recibir la acción de otro', to: 'pas' },
  caus: { name: 'la causativa', use: 'hacer o dejar que otro haga algo', to: 'cau' },
  pres: { name: 'el presente afirmativo', use: 'cómo es algo' },
  neg: { name: 'el negativo', use: 'cómo no es algo', to: 'kunai' },
  past: { name: 'el pasado', use: 'cómo fue algo', to: 'katta' },
  negpast: { name: 'el pasado negativo', use: 'cómo no fue algo', to: 'kunakatta' },
  kute: { name: 'la forma て del adjetivo', use: 'unir con otra descripción', to: 'kute' },
  adv: { name: 'la forma adverbial', use: 'acompañar a un verbo (〜なります, 〜します)', to: 'ku' },
  attr: { name: 'la forma que va ante un sustantivo', use: 'describir el sustantivo que viene detrás' },
}
const NA: Record<string, string> = { pres: 'です', neg: 'じゃ ありません', past: 'でした', negpast: 'じゃ ありませんでした', kute: 'で', adv: 'に', attr: 'な' }

const wordByJp = new Map([...VOCAB].reverse().map((v) => [v.jp, v]))
// «たばこを 吸{す}います» también se busca como «吸{す}います»
for (const v of VOCAB) if (v.g && v.jp.includes(' ')) { const last = v.jp.split(' ').pop()!; if (!wordByJp.has(last)) wordByJp.set(last, v) }

/** Conjuga una palabra del vocabulario en una de las formas de FORM. */
export function inflect(word: string, form: string): string {
  if (!FORM[form]) throw new Error(`Forma desconocida: ${form}`)
  if (!/ます$/.test(word)) {
    const cat = wordByJp.get(word)?.cat
    if (cat !== 'adjI' && !(cat === 'compras' && /い$/.test(word)) && !(cat === 'clima' && /い$/.test(word))) return word + NA[form]
    if (form === 'pres') return word + 'です'
    if (form === 'attr') return word
    return conjugateTo(word, FORM[form].to!)! + (form === 'kute' || form === 'adv' ? '' : 'です')
  }
  const stem = word.slice(0, -2)
  switch (form) {
    case 'masu': return word
    case 'stem': return stem
    case 'masenka': return stem + 'ませんか'
    case 'tai': return stem + 'たいです'
    case 'takunai': return stem + 'たくないです'
    case 'temo': return conjugateTo(word, 'te') + 'も'
    case 'proh': return conjugateTo(word, 'dic') + 'な'
    case 'pot': return conjugateTo(word, 'pot')!.replace(/ます$/, 'る')
    default: return conjugateTo(word, FORM[form].to!)!
  }
}

// ---------- Frases con hueco ----------
export const PRACTICE_ITEMS: Record<string, GrammarItem[]> = {}
interface SubForms { kind: string; forms: string[] }
const SUB_FORMS: Record<string, SubForms> = {}

function parseItem(id: string, line: string): GrammarItem {
  const hide = line.startsWith('!')
  const [jp, es, opts, clue] = line.replace(/^!/, '').split('|').map((x) => x.trim())
  const m = jp.match(/\[([^\]]*)\]/)
  if (!clue || !m) throw new Error(`practica.txt: línea incompleta: ${line}`)
  if (opts.startsWith('=')) {
    const blank = opts.slice(1).split(';').map((t) => ({ t: t.trim(), why: clue }))
    return { id, jp, es, blank, clue, hide }
  }
  const [base, form] = m[1].split(':')
  if (!wordByJp.has(base)) throw new Error(`practica.txt: «${base}» no está en el vocabulario`)
  const answer = inflect(base, form)
  const blank: Distractor[] = opts.split(/\s+/).map((f) => ({ t: inflect(base, f), why: `«${inflect(base, f)}» es ${FORM[f].name}: ${FORM[f].use}.` }))
  return { id, jp: jp.replace(m[0], `[${answer}]`), es, blank, clue, hide, base }
}

{
  let sub = ''
  for (const line of raw.split('\n')) {
    if (!line.trim() || line.startsWith('//')) continue
    if (line.startsWith('@')) {
      const [id, kind, ...forms] = line.slice(1).trim().split(/\s+/)
      sub = id
      SUB_FORMS[id] = { kind, forms }
      PRACTICE_ITEMS[id] = []
    } else PRACTICE_ITEMS[sub].push(parseItem(`p${sub}-${PRACTICE_ITEMS[sub].length + 1}`, line))
  }
}

// ---------- Formas sueltas ----------
export interface ConjTarget { base: string; es: string; form: string; id: string }
/** Formas que no tienen sentido con verbos sin voluntad (llover, terminar…). */
const NEEDS_WILL = new Set(['mashou', 'tai', 'naide', 'nakereba', 'nakute', 'pot', 'vol', 'imp', 'pas', 'cau', 'teimasu', 'stem'])

/** Palabras y formas que se practican sueltas en un subtema (con el vocabulario visto hasta ese tema). */
export function conjTargets(subId: string): ConjTarget[] {
  const conf = SUB_FORMS[subId]
  if (!conf || conf.kind === '-') return []
  const topic = subId.slice(0, 3)
  const seen = Object.keys(TOPIC_WORDS).filter((t) => t <= topic).flatMap((t) => TOPIC_WORDS[t])
  const out: ConjTarget[] = []
  for (const f of conf.forms) {
    const form = FORM[f].to
    if (!form) continue
    const src = form === 'pas' ? TOPIC_WORDS.t20.concat(TOPIC_WORDS.t18, TOPIC_WORDS.t04) : seen
    const words = [...new Set(src)].filter((w) =>
      conjugateTo(w.jp, form) !== null && (conf.kind === 'v' ? w.g && (!w.limited || !NEEDS_WILL.has(form)) : w.cat === 'adjI'))
    out.push(...words.map((w) => ({ base: w.jp, es: w.es, form, id: `${w.id}|${form}` })))
  }
  return out
}

/** Regla que explica por qué la palabra toma esa forma (formas de conjugate.ts). */
export function ruleOf(base: string, form: string): string {
  if (!/ます$/.test(base)) return /いい$/.test(base) ? 'いい es irregular: cambia a よ〜.' : 'Adjetivo い: se quita la い final y se añade la terminación.'
  if (['masen', 'mashita', 'masendeshita', 'mashou', 'tai', 'stem', 'nagara'].includes(form)) return 'Se quita ます y se añade la terminación.'
  const stem = base.slice(0, -2)
  const cls = verbClass(stem)
  if (cls === 'suru' || cls === 'kuru') return 'Grupo III (irregular): します y 来{き}ます se aprenden de memoria.'
  const tFam = ['te', 'teimasu', 'ta', 'tara', 'tari'].includes(form)
  if (cls === 'ichidan') return 'Grupo II: se quita ます y se añade la terminación, sin cambiar la raíz.'
  const last = stem.slice(-1)
  if (tFam && /行\{い\}き$/.test(stem)) return '行{い}きます es la excepción del grupo I: 行{い}って, 行{い}った.'
  if (tFam) return `Grupo I: ${last} → ${['te', 'teimasu'].includes(form) ? TE[last] : toTa(TE[last])}.`
  const col = ['nai', 'nakatta', 'naide', 'nakereba', 'nakute', 'pas', 'cau'].includes(form) ? 0 : ['pot', 'ba', 'imp'].includes(form) ? 3 : form === 'vol' ? 4 : 2
  return `Grupo I: la última sílaba ${last} pasa a ${ROW[last]?.[col]}.`
}

const ROW: Record<string, string> = { い: 'わいうえお', き: 'かきくけこ', ぎ: 'がぎぐげご', し: 'さしすせそ', ち: 'たちつてと', に: 'なにぬねの', び: 'ばびぶべぼ', み: 'まみむめも', り: 'らりるれろ' }
const TE: Record<string, string> = { い: 'って', ち: 'って', り: 'って', み: 'んで', び: 'んで', に: 'んで', き: 'いて', ぎ: 'いで', し: 'して' }
const toTa = (te: string) => te.slice(0, -1) + (te.endsWith('で') ? 'だ' : 'た')
const T_END: Record<string, (te: string) => string> = { te: (t) => t, teimasu: (t) => t + ' います', ta: toTa, tara: (t) => toTa(t) + 'ら', tari: (t) => toTa(t) + 'り' }
const NEG_END: Record<string, string> = { nai: 'ない', nakatta: 'なかった', naide: 'ないで', nakereba: 'なければ', nakute: 'なくて' }
const END: Record<string, string> = { ...NEG_END, dic: 'る', pot: 'られます', vol: 'よう', ba: 'れば', imp: 'ろ', pas: 'られます', cau: 'させます' }

/** します / 来{き}ます mal conjugados. */
const SURU_WRONG: Record<string, string[]> = {
  te: ['すて', 'しって', 'すって'], neg: ['す', 'する', 'しら'], dic: ['しる', 'す', 'しるる'], pot: ['しられます', 'すられます', 'しれます'], vol: ['すよう', 'しろう', 'するよう'],
  ba: ['しれば', 'するば', 'せば'], imp: ['すろ', 'しれ', 'せろ'], pas: ['しられます', 'すられます', 'しれます'], cau: ['しさせます', 'すさせます', 'しらせます'],
}
const KURU_WRONG: Record<string, [string, string][]> = {
  te: [['く', 'て'], ['こ', 'て'], ['き', 'って']], neg: [['き', ''], ['く', ''], ['こ', 'ら']], dic: [['き', 'る'], ['こ', 'る'], ['く', 'う']], pot: [['き', 'られます'], ['く', 'られます'], ['き', 'れます']],
  vol: [['き', 'よう'], ['く', 'よう'], ['こ', 'う']], ba: [['き', 'れば'], ['こ', 'れば'], ['く', 'ば']], imp: [['き', 'ろ'], ['こ', 'ろ'], ['く', 'れ']], pas: [['き', 'られます'], ['く', 'られます'], ['き', 'れます']],
  cau: [['き', 'させます'], ['く', 'させます'], ['き', 'せます']],
}

/** Formas mal construidas pero creíbles: la regla de otro grupo aplicada a esta palabra. */
export function wrongForms(base: string, form: string): string[] {
  const ok = conjugateTo(base, form)
  const out: string[] = []
  if (!/ます$/.test(base)) {
    const s = base.slice(0, -1)
    out.push(...(({ kunai: [base + 'じゃない', s + 'じゃない', s + 'いくない'], katta: [base + 'だった', s + 'いかった', s + 'くだった'], kunakatta: [base + 'じゃなかった', s + 'くないだった', s + 'かったくない'], kute: [base + 'で', s + 'いくて', s + 'て'], ku: [base + 'に', s + 'いく', s + 'に'] } as Record<string, string[]>)[form] ?? []))
  } else {
    const stem = base.slice(0, -2), cut = stem.slice(0, -1), last = stem.slice(-1), cls = verbClass(stem)
    const t = T_END[form] as ((te: string) => string) | undefined, key = t ? 'te' : NEG_END[form] ? 'neg' : form
    if (cls === 'suru') out.push(...(SURU_WRONG[key] ?? []).map((x) => cut + (t ? t(x) : x + (NEG_END[form] ?? ''))))
    else if (cls === 'kuru') {
      const pre = stem.replace(/来\{き\}$/, '')
      out.push(...(KURU_WRONG[key] ?? []).map(([r, e]) => { const x = `来{${r}}${e}`; return pre + (t ? t(x) : x + (NEG_END[form] ?? '')) }))
    } else if (t) {
      const root = cls === 'ichidan' ? stem : cut
      if (cls === 'godan') out.push(t(stem + 'て'))
      out.push(...['って', 'んで', 'いて', 'いで', 'て'].map((e) => t(root + e)))
    } else if (END[form]) {
      const end = END[form]
      if (cls === 'godan') {
        const r = ROW[last]
        out.push(stem + end, cut + r[2] + end, cut + (last === 'い' ? 'あ' : r[3]) + end, cut + r[4] + end)
      } else out.push(...['ら', 'り', 'さ', 'ま'].map((x) => stem + x + end))
    }
  }
  return [...new Set(out)].filter((x) => toPlain(x) !== toPlain(ok ?? '') || (x !== ok && /来/.test(x)))
}
