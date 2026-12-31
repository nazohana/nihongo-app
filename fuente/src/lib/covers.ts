/**
 * Portadas propias con el título real de películas y discos japoneses, para leerlo en grande. Solo salen en los reels.
 * La lista está en content/portadas.txt y las dibuja scripts/portadas.py; no llevan nada de las originales.
 */
import raw from '../../content/portadas.txt?raw'
import { toKana, toPlain } from './furigana'
import { lookalikes, make, type KanaText } from './kanaWords'
import { pickFresh, shuffle } from './random'
import type { Activity, ItemRef } from './types'

type CoverScript = 'hira' | 'kata' | 'kanji'
interface Cover { id: string; film: boolean; jp: string; es: string; by: string; art: string; script: CoverScript; /** Los que están solo en un alfabeto, para leerlos */ kana?: KanaText }

let all: Cover[] | null = null
export function covers(): Cover[] {
  if (all) return all
  const out: Cover[] = []
  let film = true
  for (const line of raw.split('\n').map((l) => l.trim())) {
    if (!line || line.startsWith('//')) continue
    if (line.startsWith('@')) { film = line === '@cine'; continue }
    const [id, title, es, by, art] = line.split('|').map((x) => x.trim()), jp = title.replace(/\//g, ''), plain = toPlain(jp)
    const script: CoverScript = /[\u3400-\u9fff]/.test(plain) ? 'kanji' : /[ぁ-ゖ]/.test(plain) ? 'hira' : 'kata'
    const pure = script !== 'kanji' && !(script === 'hira' && /[ァ-ヶ]/.test(plain))
    out.push({ id: `p-${id}`, film, jp, es, by, art, script, kana: pure ? make(plain.replace(/・/g, ' ').replace(/[。！!]/g, ''), es, script as 'hira' | 'kata') : undefined })
  }
  return (all = out)
}

/** «リング» se lee «ringu». Es «The Ring (El círculo)», de Hideo Nakata (1998). */
const note = (c: Cover) => {
  const [, by, year] = /^(.*), (\d{4})$/.exec(c.by)!, read = c.kana ? ` se lee «${c.kana.romaji}».` : c.script === 'kanji' ? ` se lee «${toKana(c.jp)}».` : ''
  return `«${c.jp}»${read} ${c.film ? `${read ? 'Es' : 'es'} la película «${c.es}», de ${by} (${year}).` : `${read ? 'Significa' : 'significa'} «${c.es}» y es un disco de ${by} (${year}).`}`
}
/** Los que se confundirían entre sí como respuesta: «Godzilla» y «Shin Godzilla» */
const clash = (a: Cover, b: Cover) => a.es === b.es || a.es.includes(b.es) || b.es.includes(a.es) || toPlain(a.jp).includes(toPlain(b.jp)) || toPlain(b.jp).includes(toPlain(a.jp))
function others(me: Cover, ok: (c: Cover) => boolean, distinct?: boolean): Cover[] | undefined {
  const out: Cover[] = []
  for (const c of shuffle(covers().filter((c) => c.film === me.film && ok(c)))) if (out.length < 3 && ![me, ...out].some((o) => clash(o, c) || (distinct && o.art === c.art))) out.push(c)
  return out.length < 3 ? undefined : out
}

const KINDS = {
  /** Portada → cómo se lee */
  lee(me: Cover): Partial<Extract<Activity, { kind: 'choice' }>> | undefined {
    if (!me.kana) {
      const wrong = me.script === 'kanji' && others(me, (c) => c.script === 'kanji' && Math.abs(toKana(c.jp).length - toKana(me.jp).length) < 4)
      return wrong ? { label: `¿Cómo se lee el título ${me.film ? 'de esta película' : 'de este disco'}?`, images: [me.id], options: [me, ...wrong].map((c) => ({ text: toKana(c.jp), lang: 'ja', correct: c === me })) } : undefined
    }
    const wrong = lookalikes(me.kana, '')
    return wrong.length < 3 ? undefined : { label: `¿Cómo se lee el título ${me.film ? 'de esta película' : 'de este disco'}?`, images: [me.id], options: [{ text: me.kana.romaji, lang: 'romaji', correct: true }, ...wrong.map((w) => ({ text: w.romaji, lang: 'romaji' as const, correct: false }))] }
  },
  /** Portada → qué película es o qué significa */
  es(me: Cover): Partial<Extract<Activity, { kind: 'choice' }>> | undefined {
    const wrong = others(me, () => true)
    return wrong && { label: me.film ? '¿Qué película es?' : '¿Qué significa el título de este disco?', images: [me.id], options: [me, ...wrong].map((c) => ({ text: c.es, lang: 'es', correct: c === me })) }
  },
  /** Película o significado → su portada */
  cual(me: Cover): Partial<Extract<Activity, { kind: 'choice' }>> | undefined {
    const wrong = others(me, (c) => c.script === me.script, true) ?? others(me, () => true, true)
    return wrong && { label: me.film ? `¿Cuál es «${me.es}»?` : `¿Qué disco se llama «${me.es}»?`, options: [me, ...wrong].map((c) => ({ text: c.jp, lang: 'ja', img: c.id, correct: c === me })) }
  },
}

/** Una pregunta con la portada de una película o de un disco, con el título en ese alfabeto */
export function coverAct(script: CoverScript): Activity | null {
  const me = pickFresh('portada-' + script, [covers().filter((c) => c.script === script)], (c) => c.id, 8)
  const kind = me && pickFresh('portada-tipo', [Object.keys(KINDS) as (keyof typeof KINDS)[]], (k) => k, 1)!, a = me && (KINDS[kind!](me) ?? KINDS.es(me))
  if (!me || !a) return null
  // Los títulos son nombres propios: a Repaso va, como mucho, una de sus letras
  const letter = me.kana?.units.find((u) => !u.fixed && !/[ーッっ]/.test(u.k)), refs: ItemRef[] = letter ? [{ src: 'kana', id: letter.k }] : []
  return { kind: 'choice', label: a.label!, prompt: '', promptLang: 'es', images: a.images, options: shuffle(a.options!), explanation: note(me), refs }
}
export const coverKind = (a: Activity) => (a.kind === 'choice' && /disco/.test(a.label) ? 'Música' : 'Cine')
