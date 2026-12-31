/**
 * Ejercicios de siempre hechos con ilustración: la frase o la palabra lleva su dibujo, o se responde eligiendo uno.
 * De gramática, con el dibujo de algo que se nombra en la frase (sentencePic); de Cuco, con su viñeta (sceneFor).
 */
import { SCENES, WORD_CONFLICTS, WORD_PICS, type Phrase, type Scene } from '../data/scenes'
import { VOCAB } from '../data/vocab'
import { kindOf } from './conjugate'
import { toKana, toPlain } from './furigana'
import { chunksOf } from './order'
import { pick, pickFresh, shuffle } from './random'
import { tokenize } from './words'
import type { Activity, ChoiceOption, Focus, ItemRef } from './types'

// ---------- El dibujo de una frase ----------
/** Con un color o una cantidad, el dibujo podría decir otra cosa que la frase: «tres mandarinas» y se ve una */
const DIFFERS = /赤|青|白|黒|黄|[一二三四五六七八九十何](人|つ|個|匹|本|枚|台|冊|杯|足|着|軒)/
/** Dibujos que no son de una cosa, sino de cómo es o de cuántas hay */
const NOT_THINGS = /^([一二三四五六七八九]つ|百|千|一万|静か|にぎやか|暇)$/
interface Drawn { word: string; /** Con sus lecturas */ jp: string; es: string; pic: string }
const drawnIn = new Map<string, Drawn[]>()
/** Lo que se nombra en una frase y tiene ilustración, sin lo que va entre corchetes: enseñarlo daría la respuesta */
export function drawnWords(jp: string): Drawn[] {
  const known = drawnIn.get(jp)
  if (known) return known
  const from = jp.indexOf('['), to = jp.indexOf(']') - 1, text = jp.replace(/[\[\]]/g, ''), out: Drawn[] = []
  if (!DIFFERS.test(toPlain(text)) && !jp.includes('→')) for (const t of tokenize(text)) {
    const word = t.entry && toPlain(t.entry.jp), pics = word && WORD_PICS[word]
    if (!pics || kindOf(t.entry!.jp) || NOT_THINGS.test(word) || (from >= 0 && t.start < to && t.end > from)) continue
    // «かわ» de «かわきました» no es un río: escrita en kana, solo si es larga o siempre se escribe así
    if (!toPlain(t.text).includes(word) && t.text.length < 3) continue
    if (!out.some((x) => x.word === word)) out.push({ word, jp: t.entry!.jp, es: t.entry!.es, pic: pics[0] })
  }
  drawnIn.set(jp, out)
  return out
}
/** El último suele ser lo que se come, se compra o se hace; el primero, quién */
export const sentencePic = (jp: string) => drawnWords(jp).at(-1)?.pic

/** ¿Valdría el mismo dibujo para las dos? */
export const clash = (a: string, b: string) => WORD_CONFLICTS.some((s) => s.includes(a) && s.includes(b))
let things: Drawn[] | null = null
/** Tres ilustraciones de cosas que no se nombran en la frase ni se confunden con la suya */
export function otherPics(jp: string, mine: Drawn): Drawn[] | null {
  things ??= VOCAB.flatMap((w) => { const word = toPlain(w.jp), pics = WORD_PICS[word]; return pics && w.src !== 'N4' && !kindOf(w.jp) && !NOT_THINGS.test(word) ? [{ word, jp: w.jp, es: w.es, pic: pics[0] }] : [] })
  const text = toPlain(jp), said = [mine, ...drawnWords(jp)], out: Drawn[] = []
  for (const x of shuffle(things)) {
    if (out.length === 3) break
    if (!text.includes(x.word) && [...said, ...out].every((o) => o.pic !== x.pic && o.word !== x.word && !clash(o.word, x.word))) out.push(x)
  }
  return out.length < 3 ? null : out
}

// ---------- Las viñetas de Cuco ----------
type Form = 'masu' | 'teiru'
const join = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(' ')
const verb = (p: Phrase, f: Form) => (f === 'masu' ? `${p.m}ます` : `${p.t} います`)
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

/** Con estos, 〜て います no es lo que está haciendo sino cómo ha quedado: 出て います es «está fuera», no «está saliendo» */
const DONE = ['salir', 'volver', 'despertar']
/** Tres viñetas en las que hace algo claramente distinto */
function others(s: Scene, form: Form): Scene[] {
  const out: Scene[] = []
  for (const x of shuffle(SCENES)) if ((form === 'masu' || !DONE.includes(x.id)) && out.length < 3 && [s, ...out].every((o) => o.id !== x.id && toKana(o.m) !== toKana(x.m) && (!o.g || o.g !== x.g))) out.push(x)
  return out
}
const SCENE_KINDS = ['read', 'hear', 'gap', 'order'] as const
function sceneAct(s: Scene, wanted: Form, kind: (typeof SCENE_KINDS)[number]): Activity | null {
  const form = DONE.includes(s.id) ? 'masu' : wanted
  const says = (x: Scene) => `クコさんは ${join(x.o, verb(x, form))}。`, es = (x: Scene) => `Cuco ${form === 'masu' ? x.es : x.ger}.`
  const jp = says(s), rest = others(s, form)
  const base = { explanation: `«${jp}» = «${es(s)}»`, means: [{ jp, es: es(s) }], refs: [{ src: 'scene', id: s.id }] as ItemRef[] }
  if (kind === 'order') {
    const chunks = chunksOf(jp)
    // «友だちに ボールを» vale en los dos órdenes, pero solo si el de arriba lo admite: mejor sin ella
    return !chunks || s.id === 'dar' ? null : { kind: 'order', label: 'Mira la viñeta y ordena la frase', images: [s.id], prompt: es(s), chunks, decoys: [], ...base }
  }
  if (kind === 'gap') {
    if (!s.o) return null
    const near = s.near.o === s.o ? [s.near] : [], wrong = [...near, ...rest].slice(0, 3)
    return {
      kind: 'choice', label: 'Mira la viñeta y completa la frase', images: [s.id], prompt: `クコさんは ${s.o} [${verb(s, form)}]。`, promptLang: 'ja', muted: true, hint: es(s),
      options: shuffle([{ text: verb(s, form), lang: 'ja' as const, correct: true }, ...wrong.map((x) => ({ text: verb(x, form), lang: 'ja' as const, correct: false, why: `«${verb(x, form)}» es otra acción: «${cap(form === 'masu' ? x.es : x.ger)}».` }))]),
      ...base,
    }
  }
  const options: ChoiceOption[] = shuffle([s, ...rest].map((x) => ({ text: says(x), lang: 'ja' as const, img: x.id, correct: x === s, why: x === s ? undefined : `Ahí, «${says(x)}»: «${es(x)}»` })))
  const read: Activity = { kind: 'choice', label: 'Lee la frase y elige la viñeta', prompt: jp, promptLang: 'ja', options, ...base }
  return kind === 'read' ? read : { ...read, label: 'Escucha y elige la viñeta', speak: jp, hidePrompt: true, alt: read }
}
/** Una frase de Cuco con su viñeta, mejor con las palabras del test: elegirla al leer u oír la frase, completar la frase u ordenarla */
export function sceneFor(f: Focus): Activity | null {
  const form: Form = f.top >= 11 ? 'teiru' : 'masu'
  const hit = (s: Scene) => f.words.has(`${s.m}ます`) || (!!s.o && s.o.split(' ').some((o) => f.words.has(o.replace(/[をにでへ]$/, ''))))
  const s = pickFresh('escena', [SCENES.filter(hit), SCENES], (x) => x.id, 12)!
  for (const kind of [pickFresh('escena-tipo', [[...SCENE_KINDS]], (x) => x, 3)!, pick(['read', 'hear'] as const)]) { const a = sceneAct(s, form, kind); if (a) return a }
  return null
}
