/**
 * Letreros con letra a pincel, a mano o de rótulo, para leer lo que pone como en la calle: en los tests de alfabetos, de vocabulario y de la Ruta.
 * Las palabras están en content/letreros.txt y sus imágenes (public/scenes/l-….webp) las dibuja scripts/letreros.py.
 */
import raw from '../../content/letreros.txt?raw'
import { toKana, toPlain } from './furigana'
import { allKnown, kanaLevel, lookalikes, make, type KanaText, type Script } from './kanaWords'
import { pickFresh, shuffle } from './random'
import type { Activity, ItemRef } from './types'

export interface Sign { id: string; /** Tal como está escrita */ word: string; /** Con sus lecturas */ jp: string; es: string; kana: KanaText; kanji: boolean }

let all: Sign[] | null = null
export function signs(): Sign[] {
  if (all) return all
  const out: Sign[] = [], count: Record<string, number> = {}
  let at = ''
  for (const line of raw.split('\n').map((l) => l.trim())) {
    if (!line || line.startsWith('//')) continue
    if (line.startsWith('@')) { at = line.slice(1).replace(' ', '-'); continue }
    for (const x of line.split(';')) {
      const [jp, es] = x.split('=').map((y) => y.trim()), n = (count[at] = (count[at] ?? 0) + 1)
      out.push({ id: `l-${at}-${String(n).padStart(2, '0')}`, word: toPlain(jp), jp, es, kana: make(toKana(jp), es, at.startsWith('kata') ? 'kata' : 'hira'), kanji: at.startsWith('kanji') })
    }
  }
  return (all = out)
}

/** Letreros que se pueden leer al practicar ese carácter y que lo llevan */
export const signsWithKana = (k: string) => shuffle(readableSigns(k).filter((s) => s.kana.units.some((u) => u.k === k)))
export const readableSigns = (k: string) => { const script: Script = /[ァ-ヶー]/.test(k) ? 'kata' : 'hira'; return signs().filter((s) => !s.kanji && s.kana.script === script && s.kana.level <= kanaLevel(k) && allKnown(s.kana)) }

const plainEs = (es: string) => es.replace(/[()]/g, '').toLowerCase()
let byWord: Map<string, Sign[]> | null = null
/** Letreros de una palabra del vocabulario: con sus kanji o en kana. Los homófonos (花 y 鼻) se distinguen por el significado. */
export function signsOf(jp: string, es: string): Sign[] {
  byWord ??= signs().reduce((m, s) => { for (const k of new Set([s.word, ...(s.kanji ? [] : [s.kana.kana])])) m.set(k, [...(m.get(k) ?? []), s]); return m }, new Map<string, Sign[]>())
  const found = new Set([...(byWord.get(toPlain(jp)) ?? []), ...(byWord.get(toKana(jp)) ?? []).filter((s) => !s.kanji)])
  return [...found].filter((s) => plainEs(es).includes(plainEs(s.es)))
}

/** Lo que hace falta para preguntar por un letrero: a qué va la respuesta en Repaso y de qué letreros salen las demás opciones */
interface Ask { me: Sign; pool: Sign[]; ref: (s: Sign) => ItemRef; /** El carácter que se practica */ focus?: string }
const note = (s: Sign) => (s.kanji ? `«${s.jp}» significa «${s.es}».` : `«${s.word}» se lee «${s.kana.romaji}» y significa «${s.es}».`)
const means = (s: Sign) => ({ jp: s.jp, es: s.es })
/** Otras palabras que se parezcan por escrito: así hay que leerla entera y no basta con la primera letra */
function others({ me, pool }: Ask, n: number): Sign[] | null {
  const like = (s: Sign) => [...s.word].filter((c) => me.word.includes(c)).length - Math.abs(s.word.length - me.word.length) * 0.5
  const out: Sign[] = []
  const clash = (a: Sign, b: Sign) => a.es === b.es || a.kana.kana === b.kana.kana
  // Las dos que más se parecen y el resto, al azar, para que no salgan siempre las mismas
  const free = shuffle(pool), close = [...free].sort((a, b) => like(b) - like(a)).slice(0, 5)
  for (const s of [...shuffle(close).slice(0, 2), ...free]) if (out.length < n && ![me, ...out].some((o) => clash(o, s))) out.push(s)
  return out.length < n ? null : out
}

export const signActs: Record<string, (q: Ask) => Activity | null> = {
  /** Letrero → qué significa */
  signEs(q) {
    const { me } = q, wrong = others(q, 3)
    return wrong && {
      kind: 'choice', label: '¿Qué pone en el cartel?', images: [me.id], prompt: '', promptLang: 'es',
      options: shuffle([me, ...wrong].map((s) => ({ text: s.es, lang: 'es' as const, correct: s === me, why: s === me ? undefined : note(s) }))),
      explanation: note(me), means: [means(me)], refs: [q.ref(me)],
    }
  },
  /** Letrero → cómo se lee: en rōmaji los de kana y en kana los de kanji */
  signRead(q) {
    const { me } = q, k = me.kana
    const wrong = me.kanji ? others(q, 3)?.map((s) => ({ text: s.kana.kana, why: `«${s.kana.kana}» es la lectura de «${s.word}» (${s.es}).` })) : lookalikes(k, q.focus ?? '').map((w) => ({ text: w.romaji, why: `«${w.romaji}» se escribe «${w.kana}».` }))
    return !wrong || wrong.length < 3 ? null : {
      kind: 'choice', label: '¿Cómo se lee lo que pone en el cartel?', images: [me.id], prompt: '', promptLang: 'es',
      options: shuffle([{ text: me.kanji ? k.kana : k.romaji, lang: me.kanji ? 'ja' as const : 'romaji' as const, correct: true }, ...wrong.map((w) => ({ ...w, lang: me.kanji ? 'ja' as const : 'romaji' as const, correct: false }))]),
      explanation: me.kanji ? `«${me.word}» se lee «${k.kana}» y significa «${me.es}».` : note(me), means: [means(me)], refs: [q.ref(me)],
    }
  },
  /** Letrero → la misma palabra con letra de imprenta, entre otras parecidas */
  signFind(q) {
    const { me } = q, wrong = me.kanji ? [] : lookalikes(me.kana, q.focus ?? '')
    return wrong.length < 3 ? null : {
      kind: 'choice', label: '¿Cuál es la misma palabra que la del cartel?', images: [me.id], prompt: '', promptLang: 'es',
      options: shuffle([{ text: me.word, lang: 'ja' as const, correct: true }, ...wrong.map((w) => ({ text: w.kana, lang: 'ja' as const, correct: false, why: `«${w.kana}» se lee «${w.romaji}».` }))]),
      explanation: note(me), means: [means(me)], refs: [q.ref(me)],
    }
  },
  /** Significado → su letrero */
  signPick(q) {
    const { me } = q, wrong = others(q, 3)
    return wrong && {
      kind: 'choice', label: '¿En qué cartel lo pone?', prompt: me.es, promptLang: 'es',
      options: shuffle([me, ...wrong].map((s) => ({ text: s.jp, lang: 'ja' as const, img: s.id, correct: s === me, why: s === me ? undefined : note(s) }))),
      explanation: note(me), means: [means(me)], refs: [q.ref(me)],
    }
  },
  /** Tres letreros, cada uno con su significado */
  signMatch(q) {
    const { me } = q, wrong = others(q, 4)
    if (!wrong) return null
    const items = shuffle([me, wrong[0], wrong[1]])
    return {
      kind: 'match', label: 'Lee los carteles y elige qué pone en cada uno',
      items: items.map((s) => ({ img: s.id, answer: s.es, ref: q.ref(s), note: note(s) })),
      cards: shuffle([me, ...wrong].map((s) => s.es)), cardLang: 'es', explanation: '', means: items.map(means), refs: items.map(q.ref),
    }
  },
}
export const SIGN_KINDS = Object.keys(signActs)
export const isSign = (a: Activity) => (a.kind === 'match' && a.items[0].img.startsWith('l-')) || (a.kind === 'choice' && !!(a.images?.[0] ?? a.options[0].img)?.startsWith('l-'))
/** Letreros que lleva como poco cada test: de un 7% a un 10% de las preguntas, dentro de las ilustradas */
export const minSigns = (n: number) => Math.max(1, Math.round(n * 0.09))

/** Letrero de un sitio de la calle (@kata sitios), para los reels: qué pone, cómo se lee o cuál es */
export function placeSign(): Activity | null {
  const kata = signs().filter((s) => s.kana.script === 'kata' && !s.kanji), me = pickFresh('letrero-sitio', [kata.filter((s) => s.id.startsWith('l-kata-sitios'))], (s) => s.id, 15)!
  const at = kata.filter((s) => s.id.startsWith('l-kata-sitios') || s.id.startsWith('l-kata-tienda'))
  return signActs[pickFresh('letrero-sitio-tipo', [['signEs', 'signRead', 'signFind', 'signPick']], (k) => k, 2)!]({ me, pool: at, ref: (s) => ({ src: 'kana', id: s.kana.units.find((u) => !u.fixed && u.k !== 'ー' && u.k !== 'ッ')!.k }) })
}
