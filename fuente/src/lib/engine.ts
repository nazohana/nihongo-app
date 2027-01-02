import { conjugate, conjugateTo, formTitle, FORM_BY_ID, kindOf } from './conjugate'
import { tokenize, toVocab } from './words'
import { conjTargets, ruleOf, wrongForms, type ConjTarget } from './practice'
import { chunksOf } from './order'
import { blankOf, fillBlank, toKana, toPlain } from './furigana'
import type { Activity, ChoiceOption, GrammarItem, ItemRef, KanaChar, KanjiChar, Subtopic, VocabWord } from './types'
import { TOPICS } from '../data/topics'
import { WORD_PICS } from '../data/scenes'
import { TRAVEL } from '../data/topics/t00'
import { VOCAB, VOCAB_CATS } from '../data/vocab'
import { KANA, LOOKALIKES } from '../data/kana'
import { KANJI } from '../data/kanji'
import { jlptActivity } from './jlpt'
import { textActivity } from './comprehension'
import { isKnown, lookalikes, onlyWith, textsWith, typedForm, type KanaText } from './kanaWords'
import { gameMates, gapsWith, listWith, othersFor, picsWith, recipeWith, type KanaPic } from './kanaPics'
import { clash, drawnWords, otherPics, sentencePic } from './pictured'
import { pick, random, shuffle } from './random'
import { homeOf } from '../data/games'
import { sortGame } from './games'
import { isSign, minSigns, readableSigns, SIGN_KINDS, signActs, signs, signsOf, signsWithKana, type Sign } from './signs'
import { alikeness, hardness, kanjiAlike, ranked } from './traps'
import { addVisuals, hasPic, isIllustrated, kanjiGap, kanjiVisuals, minPics, PICK_PIC, picturesOf, sceneById, shortEs, wordVisuals } from './visual'

export { shuffle }

const uniqBy = <T,>(a: T[], f: (x: T) => string) => {
  const seen = new Set<string>()
  return a.filter((x) => (seen.has(f(x)) ? false : (seen.add(f(x)), true)))
}

// ---------- Índices ----------
export const SUB_BY_ITEM = new Map<string, Subtopic>()
export const ITEM_BY_ID = new Map<string, GrammarItem>()
for (const t of TOPICS) for (const s of t.subtopics) for (const it of s.items) {
  SUB_BY_ITEM.set(it.id, s)
  ITEM_BY_ID.set(it.id, it)
}
export const VOCAB_BY_ID = new Map(VOCAB.map((v) => [v.id, v]))
export const KANA_BY_ID = new Map(KANA.map((k) => [k.k, k]))
export const KANJI_BY_ID = new Map(KANJI.map((k) => [k.k, k]))

// ---------- Unidades de estudio ----------
export type Unit =
  | { src: 'grammar'; item: GrammarItem; pool: GrammarItem[]; sub: Subtopic }
  /** `top`: tema más alto del que conviene sacar las frases de ejemplo */
  /** `fixed`: las respuestas falsas solo pueden salir de `pool` */
  | { src: 'vocab'; item: VocabWord; pool: VocabWord[]; top?: number; fixed?: true }
  | { src: 'kana'; item: KanaChar; pool: KanaChar[] }
  | { src: 'kanji'; item: KanjiChar; pool: KanjiChar[] }
  | { src: 'jlpt'; id: string }
  | { src: 'text'; id: string }
  | { src: 'scene'; item: { id: string } }
  | { src: 'conj'; ref: ConjRef; pool?: ConjTarget[] }
  /** Palabra marcada sin significado conocido: se practica con su frase */
  | { src: 'loose'; ref: WordRef }
type ConjRef = Extract<ItemRef, { src: 'conj' }>
type WordRef = Extract<ItemRef, { src: 'word' }>

export function grammarUnits(subs: Subtopic[]): Unit[] {
  const pool = subs.flatMap((s) => s.items)
  const gram: Unit[] = subs.flatMap((s) => s.items.map((item) => ({ src: 'grammar' as const, item, pool: s.items.length >= 4 ? s.items : pool, sub: s })))
  // Formas sueltas: una muestra distinta cada vez, para no tapar las frases del subtema
  const conj: Unit[] = subs.flatMap((s) => {
    const targets = conjTargets(s.id)
    return shuffle(targets).slice(0, Math.ceil(s.items.length * 0.4)).map((t) => ({ src: 'conj' as const, ref: conjRef(t), pool: targets.filter((x) => x.form === t.form) }))
  })
  const base = [...gram, ...conj]
  // Subtemas de vocabulario: enteros si van solos; mezclados, solo su parte del test
  const words = subs.flatMap((s) => s.words ?? [])
  if (!words.length) return base
  const n = base.length ? Math.ceil(base.length / subs.filter((s) => s.items.length).length) : words.length
  return [...base, ...vocabUnits(shuffle(words).slice(0, n), Math.max(...subs.map((s) => +s.id.slice(1, 3))))]
}
const conjRef = (t: ConjTarget): ConjRef => ({ src: 'conj', id: t.id, base: t.base, es: t.es, form: t.form })
/** Ítems del tipo «書きます → [書いて]»: solo sirven para conjugar, no para traducir. */
const isRule = (it: GrammarItem) => it.jp.includes('→')
/** Frases que valdrían como respuesta en lugar de otra (solo en las de viajar) */
const alike = (a: GrammarItem, b: GrammarItem) => !!a.like && !!b.like && a.like.split(' ').some((x) => b.like!.split(' ').includes(x))
/** Otras frases con ilustración que no valdrían para la misma situación */
function withPics(item: GrammarItem, pool: GrammarItem[]): GrammarItem[] {
  const out: GrammarItem[] = []
  for (const p of shuffle(pool)) if (p.pic && [item, ...out].every((x) => x !== p && x.pic !== p.pic && !alike(x, p))) out.push(p)
  return out
}
const clueOf = (it: GrammarItem) => (it.clue ? ` ${it.clue}` : '')
export function vocabUnits(words: VocabWord[], top?: number): Unit[] {
  return words.map((item) => {
    const same = VOCAB.filter((v) => v.cat === item.cat)
    return { src: 'vocab' as const, item, pool: same.length >= 6 ? same : VOCAB, top }
  })
}
export function kanaUnits(chars: KanaChar[]): Unit[] {
  return chars.map((item) => {
    const script = isKatakana(item.k) ? 'kata' : 'hira'
    return { src: 'kana' as const, item, pool: KANA.filter((k) => (isKatakana(k.k) ? 'kata' : 'hira') === script && isKnown(k.k)) }
  })
}
export function kanjiUnits(chars: KanjiChar[]): Unit[] {
  return chars.map((item) => ({ src: 'kanji' as const, item, pool: KANJI }))
}
const isKatakana = (s: string) => /[\u30a0-\u30ff]/.test(s)

export function unitsFromRefs(refs: ItemRef[]): Unit[] {
  const out: Unit[] = []
  for (const r of refs) {
    if (r.src === 'grammar') {
      const it = ITEM_BY_ID.get(r.id)
      const sub = SUB_BY_ITEM.get(r.id)
      if (it && sub) out.push(...grammarUnits([sub]).filter((u) => u.src === 'grammar' && u.item === it))
    } else if (r.src === 'vocab') {
      const v = VOCAB_BY_ID.get(r.id)
      if (v) out.push(...vocabUnits([v]))
    } else if (r.src === 'kana') {
      const k = KANA_BY_ID.get(r.id)
      if (k) out.push(...kanaUnits([k]))
    } else if (r.src === 'jlpt') {
      if (jlptActivity(r.id)) out.push({ src: 'jlpt', id: r.id })
    } else if (r.src === 'text') {
      if (textActivity(r.id)) out.push({ src: 'text', id: r.id })
    } else if (r.src === 'scene') {
      if (sceneById(r.id)) out.push({ src: 'scene', item: { id: r.id } })
    } else if (r.src === 'conj') {
      if (conjugateTo(r.base, r.form)) out.push({ src: 'conj', ref: r })
    } else if (r.src === 'word') {
      if (!r.es) { out.push({ src: 'loose', ref: r }); continue }
      const kind = kindOf(r.jp)
      const same = /\(\d+\)$/.test(r.es) ? VOCAB.filter((v) => v.cat === 'numeros') : kind ? VOCAB.filter((v) => v.cat !== 'expresiones' && kindOf(v.jp) === kind) : VOCAB.filter((v) => !kindOf(v.jp) && v.jp.length < 20)
      out.push({ src: 'vocab', item: toVocab(r), pool: same })
    } else {
      const k = KANJI_BY_ID.get(r.id)
      if (k) out.push(...kanjiUnits([k]))
    }
  }
  return out
}

// ---------- Generadores ----------
type Gen = (u: any) => Activity | null
/** Cuántas respuestas falsas, donde están escritas y no se pueden elegir más fáciles: una menos al bajar la dificultad */
const fewer = () => (hardness() < 0 ? 2 : 3)

const gGrammar: Record<string, Gen> = {
  blank(u: Unit & { src: 'grammar' }) {
    const { item, sub } = u
    const ans = blankOf(item.jp)
    if (!ans || !item.blank?.length) return null
    const opts: ChoiceOption[] = shuffle([
      { text: ans, lang: 'ja', correct: true },
      ...item.blank.slice(0, fewer()).map((d) => ({ text: d.t, lang: 'ja' as const, correct: false, why: d.why })),
    ])
    return {
      kind: 'choice', label: item.base ? 'Completa con la forma que tiene sentido' : 'Completa la frase', prompt: item.jp, promptLang: 'ja',
      ...(item.hide ? { hint: item.es } : { context: item.es }), options: opts,
      explanation: `La frase correcta es «${fillBlank(item.jp, ans)}» (${item.es}).${clueOf(item)} Repasa: ${sub.title}.`,
      refs: [{ src: 'grammar', id: item.id }],
    }
  },
  esToJp(u: Unit & { src: 'grammar' }) {
    const { item, pool, sub } = u
    if (isRule(item)) return null
    // En las frases de conjugar, las trampas son la misma frase con otra forma del verbo
    const traps = item.traps ?? (item.clue ? item.blank?.map((b) => ({ jp: fillBlank(item.jp, b.t), why: b.why })) : undefined) ?? []
    // Al bajar la dificultad, frases que no se parecen en lugar de trampas, si hay para todas
    const plain = (p: GrammarItem) => p.id !== item.id && !isRule(p) && !alike(p, item) && toPlain(p.jp) !== toPlain(item.jp)
    let wrong: ChoiceOption[] = (hardness() < 0 && pool.filter(plain).length >= 3 ? [] : traps).map((t) => ({ text: t.jp, lang: 'ja' as const, correct: false, why: t.why }))
    if (wrong.length < 3)
      wrong = wrong.concat(
        ranked(pool.filter(plain), (p) => toPlain(p.jp), toPlain(item.jp))
          .slice(0, 3 - wrong.length)
          .map((p) => ({ text: fillBlank(p.jp, blankOf(p.jp) ?? ''), lang: 'ja' as const, correct: false, why: `Esa frase significa «${p.es}».` })),
      )
    return {
      kind: 'choice', label: 'Elige la traducción correcta', prompt: item.es, promptLang: 'es',
      options: shuffle([{ text: fillBlank(item.jp, blankOf(item.jp) ?? ''), lang: 'ja', correct: true }, ...wrong.slice(0, 3)]),
      explanation: `«${item.es}» se dice «${fillBlank(item.jp, blankOf(item.jp) ?? '')}».${clueOf(item)} Repasa: ${sub.title}.`,
      refs: [{ src: 'grammar', id: item.id }],
    }
  },
  jpToEs(u: Unit & { src: 'grammar' }) {
    const { item, pool, sub } = u
    if (isRule(item) || item.clue) return null // las frases de conjugar se practican por la forma
    const plain = (p: GrammarItem) => p.id !== item.id && !isRule(p) && !alike(p, item) && p.es !== item.es
    let wrong: ChoiceOption[] = (hardness() < 0 && pool.filter(plain).length >= 3 ? [] : item.esTraps ?? []).map((t) => ({ text: t.es, lang: 'es' as const, correct: false, why: t.why }))
    if (wrong.length < 3)
      wrong = wrong.concat(
        ranked(pool.filter(plain), (p) => p.es, item.es)
          .slice(0, 3 - wrong.length)
          .map((p) => ({ text: p.es, lang: 'es' as const, correct: false, why: `Esa es la traducción de «${fillBlank(p.jp, blankOf(p.jp) ?? '')}».` })),
      )
    return {
      kind: 'choice', label: '¿Qué significa?', prompt: fillBlank(item.jp, blankOf(item.jp) ?? ''), promptLang: 'ja',
      options: shuffle([{ text: item.es, lang: 'es', correct: true }, ...wrong.slice(0, 3)]),
      explanation: `«${fillBlank(item.jp, blankOf(item.jp) ?? '')}» significa «${item.es}». Repasa: ${sub.title}.`,
      refs: [{ src: 'grammar', id: item.id }],
    }
  },
  /** Qué se dice en una situación (frases para viajar) */
  say(u: Unit & { src: 'grammar' }) {
    const { item } = u
    const a = item.when ? gGrammar.esToJp(u) : null
    if (!a || a.kind !== 'choice') return null
    return { ...a, label: '¿Qué dices?', prompt: item.when!, explanation: `Se dice «${fillBlank(item.jp, blankOf(item.jp) ?? '')}»: «${item.es}»`, means: [{ jp: fillBlank(item.jp, blankOf(item.jp) ?? ''), es: item.es }] }
  },
  /** Lo mismo con la situación dibujada; si no la hay, es lo que te dicen a ti */
  picSay(u: Unit & { src: 'grammar' }) {
    const { item } = u
    const a = item.pic ? gGrammar.say(u) ?? gGrammar.esToJp(u) : null
    if (!a || a.kind !== 'choice') return null
    return { ...a, images: [item.pic!], ...(!item.when && { label: '¿Qué te dicen?' }) }
  },
  /** Frase → la ilustración de cuándo se dice */
  toPic(u: Unit & { src: 'grammar' }) {
    const { item, pool } = u, others = item.pic ? withPics(item, pool).slice(0, 3) : []
    if (others.length < 3) return null
    const jp = (x: GrammarItem) => fillBlank(x.jp, blankOf(x.jp) ?? '')
    return {
      kind: 'choice', label: '¿Cuándo se dice?', prompt: jp(item), promptLang: 'ja',
      options: shuffle([item, ...others].map((x) => ({ text: jp(x), lang: 'ja' as const, img: x.pic, correct: x === item, why: x === item ? undefined : `Ahí se dice «${jp(x)}»: «${x.es}»` }))),
      explanation: `«${jp(item)}» = «${item.es}»`, means: [{ jp: jp(item), es: item.es }], refs: [{ src: 'grammar', id: item.id }],
    }
  },
  /** Varias frases → sus ilustraciones en orden */
  picOrder(u: Unit & { src: 'grammar' }) {
    const { item, pool } = u, others = item.pic ? withPics(item, pool).slice(0, 3) : []
    if (others.length < 3) return null
    const list = shuffle([item, ...others]), text = list.map((x) => fillBlank(x.jp, blankOf(x.jp) ?? ''))
    return {
      kind: 'sequence', label: 'Lee las frases y pon las ilustraciones en orden', list: text, prompt: text.join(' '), es: list.map((x) => x.es).join(' · '),
      steps: list.map((x) => x.pic!), images: shuffle(list.map((x) => x.pic!)), explanation: list.map((x, i) => `«${text[i]}» = «${x.es}»`).join('. ') + '.', means: list.map((x, i) => ({ jp: text[i], es: x.es })), refs: list.map((x) => ({ src: 'grammar' as const, id: x.id })),
    }
  },
  listen(u: Unit & { src: 'grammar' }) {
    const a = gGrammar.jpToEs(u)
    if (!a || a.kind !== 'choice') return null
    return { ...a, label: 'Escucha y elige lo que has oído', speak: a.prompt, hidePrompt: true }
  },
  write(u: Unit & { src: 'grammar' }) {
    const { item, sub } = u
    const ans = blankOf(item.jp)
    // Para viajar no hace falta escribir en japonés
    if (!ans || sub.id.startsWith(TRAVEL) || toPlain(ans).length > (item.base ? 11 : 8)) return null
    return {
      kind: 'write', label: item.base ? 'Escribe la palabra en la forma correcta' : 'Escribe la parte que falta (en kana)', prompt: item.jp, promptLang: 'ja', context: item.es, base: item.base,
      answerLang: 'ja', answers: [toKana(ans), toPlain(ans)], shown: ans,
      explanation: `Faltaba «${ans}»: «${fillBlank(item.jp, ans)}».${clueOf(item)} Repasa: ${sub.title}.`,
      refs: [{ src: 'grammar', id: item.id }],
    }
  },
  pairs(u: Unit & { src: 'grammar' }) {
    const ok = (p: GrammarItem) => !isRule(p) && !p.clue // las de conjugar se practican por la forma, no por el significado
    if (!ok(u.item)) return null
    const set = uniqBy([u.item, ...shuffle(u.pool.filter((p) => p.id !== u.item.id && ok(p)))], (p) => p.es).slice(0, 4)
    if (set.length < 3) return null
    return {
      kind: 'pairs', label: 'Une cada frase con su traducción',
      pairs: set.map((p) => ({ left: fillBlank(p.jp, blankOf(p.jp) ?? ''), leftLang: 'ja' as const, right: p.es, rightLang: 'es' as const, ref: { src: 'grammar' as const, id: p.id }, note: `«${fillBlank(p.jp, blankOf(p.jp) ?? '')}» = «${p.es}»` })),
      explanation: 'Fíjate en las partículas y en la forma del verbo de cada frase.',
      refs: set.map((p) => ({ src: 'grammar' as const, id: p.id })),
    }
  },
  order(u: Unit & { src: 'grammar' }) {
    const { item, sub } = u
    const chunks = chunksOf(item.jp)
    if (!chunks) return null
    // Pieza que sobra: el mismo verbo en otra forma
    const ans = blankOf(item.jp)
    const at = item.jp.replace(/[。？！]$/, '').replace(/、/g, '、 ').split(/\s+/).find((c) => /\[[^\]]*\]/.test(c))
    const decoys = item.base && ans && at && !ans.includes(' ')
      ? shuffle(item.blank ?? []).map((b) => at.replace(/\[[^\]]*\]/, b.t)).filter((d) => !d.includes(' ') && !chunks.includes(d)).slice(0, chunks.length > 5 ? 1 : 2)
      : []
    const full = fillBlank(item.jp, ans ?? '')
    return {
      kind: 'order', label: decoys.length ? 'Ordena la frase (sobran piezas)' : 'Ordena la frase', prompt: item.es, chunks, decoys,
      explanation: `La frase es «${full}».${clueOf(item)} Repasa: ${sub.title}.`, refs: [{ src: 'grammar', id: item.id }],
    }
  },
}

/* Los mismos ejercicios con el dibujo de algo que se nombra en la frase, que nunca es lo que se pregunta (lib/pictured.ts) */
const illustrate = (gen: string, label: string): Gen => (u: Unit & { src: 'grammar' }) => {
  const pic = sentencePic(u.item.jp), a = pic ? gGrammar[gen](u) : null
  return a && (a.kind === 'choice' || a.kind === 'write' || a.kind === 'order') ? { ...a, label: u.item.base ? a.label : label, images: [pic!] } : null
}
Object.assign(gGrammar, {
  picBlank: illustrate('blank', 'Mira el dibujo y completa la frase'),
  picTranslate: illustrate('esToJp', '¿Cómo se dice en japonés?'),
  picSort: illustrate('order', 'Ordena la frase del dibujo'),
  picWrite: illustrate('write', 'Mira el dibujo y escribe lo que falta (en kana)'),
  /** Frase → el dibujo de lo que se nombra en ella. Solo si es una cosa: con dos valdría cualquiera */
  picAbout({ item }: Unit & { src: 'grammar' }) {
    const jp = fillBlank(item.jp, blankOf(item.jp) ?? ''), drawn = drawnWords(jp), wrong = drawn.length === 1 && toPlain(jp).length <= 24 ? otherPics(jp, drawn[0]) : null
    return wrong && {
      kind: 'choice', label: '¿Qué imagen va con la frase?', prompt: jp, promptLang: 'ja',
      options: shuffle([{ text: drawn[0].jp, lang: 'ja', img: drawn[0].pic, correct: true }, ...wrong.map((x) => ({ text: x.jp, lang: 'ja' as const, img: x.pic, correct: false, why: `Eso es «${x.jp}» (${x.es}), y en la frase no sale.` }))]),
      explanation: `«${jp}» = «${item.es}»`, means: [{ jp, es: item.es }], refs: [{ src: 'grammar', id: item.id }],
    }
  },
  picHear(u: Unit & { src: 'grammar' }) {
    const a = gGrammar.picAbout(u)
    return a?.kind === 'choice' ? { ...a, label: 'Escucha y elige la imagen', speak: a.prompt, hidePrompt: true, alt: a } : null
  },
} satisfies Record<string, Gen>)

/** De dónde salen las respuestas falsas de una palabra: de su categoría; al subir la dificultad, también las que se parecen al leerlas, y al bajarla, las de otras categorías */
export function trapPool(w: VocabWord, pool: VocabWord[], all = VOCAB): VocabWord[] {
  const h = hardness()
  if (!h) return pool
  const mine = toKana(w.jp), free = all.filter((x) => x.src !== 'N4' || w.src === 'N4')
  if (h > 0) return [...new Set([...pool, ...free.filter((x) => alikeness(toKana(x.jp), mine) >= .55)])]
  const far = free.filter((x) => x.cat !== w.cat && !/[〜~…]/.test(x.jp) && x.cat !== 'expresiones')
  return far.length < 12 ? pool : far
}
const trapsOf = ({ item, pool, fixed }: Unit & { src: 'vocab' }) => (fixed ? pool : trapPool(item, pool))
function vocabDistractors(w: VocabWord, pool: VocabWord[], n = 3) {
  // Ni sinónimos de la respuesta ni dos opciones que se lean o se traduzcan igual
  const mine = meanings(w)
  const seen = new Set([w.es, toPlain(w.jp), w.jp])
  const out: VocabWord[] = []
  for (const p of ranked(pool, (x) => toKana(x.jp), toKana(w.jp))) {
    if (out.length === n) break
    if (p.id === w.id || seen.has(p.es) || seen.has(toPlain(p.jp)) || meanings(p).some((m) => mine.includes(m))) continue
    seen.add(p.es).add(toPlain(p.jp))
    out.push(p)
  }
  return out
}
/** «profesor/a; maestro» → profesor, profesora, maestro */
const esAnswers = (es: string) =>
  es.split(/\s*[,;]\s*|\s+\/\s+/).flatMap((x) => (/\/a\b/.test(x) ? [x.replace(/\/a\b/g, ''), x.replace(/(\S+)\/a\b/g, '$1a')] : x.split(/\s*\/\s*/)))
const vref = (w: VocabWord): ItemRef => (VOCAB_BY_ID.has(w.id) ? { src: 'vocab', id: w.id } : { src: 'word', id: w.id, jp: w.jp, es: w.es })

/* ---------- Sinónimos: otra palabra con el mismo significado también vale al escribir ---------- */
const normMeaning = (x: string) =>
  x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(el|la|los|las|un|una)\s+/, '').replace(/\s+/g, ' ').replace(/[¿?¡!.]/g, '').trim()
const meanings = (w: VocabWord) => w.es.split(/\s*[,;]\s*|\s+\/\s+/).map(normMeaning).filter(Boolean)
let MEANING_INDEX: Map<string, VocabWord[]> | null = null
function synonyms(item: VocabWord): VocabWord[] {
  if (!MEANING_INDEX) {
    MEANING_INDEX = new Map()
    for (const w of VOCAB) for (const m of meanings(w)) MEANING_INDEX.set(m, [...(MEANING_INDEX.get(m) || []), w])
  }
  // Solo si coincide un significado completo, con su matiz entre paréntesis (p. ej. «noche» = 晩 / 夜; «(mi) padre» ≠ «padre (de otra persona)»)
  const out = new Map<string, VocabWord>()
  for (const m of meanings(item)) for (const w of MEANING_INDEX.get(m) || []) if (toKana(w.jp) !== toKana(item.jp)) out.set(toKana(w.jp), w)
  return [...out.values()]
}
/** Matices de los pares de sinónimos más habituales. */
const NUANCE: Record<string, string> = {
  'ばん|よる': '晩{ばん} es la noche como momento del día (今晩{こんばん}, 晩{ばん}ご飯{はん}); 夜{よる} es la noche en general, cuando está oscuro.',
  'あした|あす': '明日{あした} es lo normal al hablar; あす es más formal.',
  'いえ|うち': '家{いえ} es el edificio; うち es más «mi hogar», con un tono más cercano.',
  'ごはん|たべもの': 'ご飯{はん} es la comida como momento (desayuno, cena) o el arroz; 食{た}べ物{もの} es cualquier cosa de comer.',
  'だいどころ|りょうり': '台所{だいどころ} es la cocina como habitación; 料理{りょうり} es cocinar o el plato.',
  'となり|よこ': 'となり une cosas del mismo tipo (dos casas, dos personas); 横{よこ} vale para cualquier cosa que esté a un lado.',
  'どうして|なぜ': 'どうして es lo normal al hablar; なぜ es más serio, sobre todo por escrito.',
  'でも|しかし': 'でも es lo normal al hablar; しかし es más formal.',
  'しゅじん|おっと': '夫{おっと} y 主人{しゅじん} son tu propio marido; el de otra persona es ご主人{しゅじん}.',
  'おてあらい|トイレ': 'お手洗{てあら}い es más fino que トイレ.',
  'しつもん|もんだい': '質問{しつもん} es la pregunta que haces a alguien; 問題{もんだい}, la de un examen o un problema.',
  'かわいい|きれい': 'かわいい es «mono, adorable»; きれい es «bonito, bello» y también «limpio».',
  'おもしろい|たのしい': 'おもしろい es «interesante, gracioso»; 楽{たの}しい es «divertido, que se pasa bien».',
  'おなか|い': 'おなか es la barriga en general; 胃{い} es el órgano (estómago).',
  'いくつ|なんさい': 'いくつ sirve para cosas y para la edad; 何歳{なんさい} solo para la edad.',
  'わたし|わたくし': 'わたくし es más formal que わたし.',
  'ひと|かた': '方{かた} es la forma educada de 人{ひと}.',
  'だれ|どなた': 'どなた es la forma educada de だれ.',
  'どこ|どちら': 'どちら es la forma educada de どこ.',
  'ごはん|めし': 'めし es coloquial; ご飯{はん} es lo normal.',
  'ちち|おとうさん': '父{ちち} es tu propio padre; お父{とう}さん, el de otra persona (o al dirigirte al tuyo).',
  'はは|おかあさん': '母{はは} es tu propia madre; お母{かあ}さん, la de otra persona (o al dirigirte a la tuya).',
}
function synNote(item: VocabWord, w: VocabWord): string {
  const k = [toKana(item.jp), toKana(w.jp)]
  const nuance = NUANCE[k.join('|')] ?? NUANCE[[...k].reverse().join('|')]
  return `También es correcto: «${w.jp}» y «${item.jp}» significan «${meanings(item).find((m) => meanings(w).includes(m))}».${nuance ? ' ' + nuance : ''} Aquí se buscaba «${item.jp}».`
}
const vnote = (w: VocabWord) => `«${w.jp}» significa «${w.es}»${w.note ? ` (${w.note})` : ''}.`

/* ---------- Frases de los temas en las que sale una palabra ---------- */
interface Sentence { jp: string; plain: string; es: string; topic: number }
let SENTENCES: Sentence[] | null = null
function sentences(): Sentence[] {
  if (SENTENCES) return SENTENCES
  const list: { jp: string; es: string; topic: number }[] = []
  // Las de viajar son frases hechas, con gramática que en el N5 aún no se ha visto
  for (const t of TOPICS) if (t.id !== TRAVEL) for (const s of t.subtopics) {
    const topic = +t.id.slice(1)
    for (const it of s.items) if (!isRule(it)) list.push({ jp: it.jp.replace(/[\[\]]/g, ''), es: it.es, topic })
    for (const line of s.theory.split('\n')) {
      const [jp, es] = line.startsWith('>') ? line.slice(1).split('|').map((x) => x.trim()) : []
      if (jp && es && !/[*→[]/.test(line)) list.push({ jp, es, topic })
    }
  }
  return (SENTENCES = uniqBy(list, (x) => toPlain(x.jp)).map((x) => ({ ...x, plain: toPlain(x.jp) })))
}
const bareWord = (jp: string) => jp.replace(/^[〜~]/, '')
/** Frase con la palabra y dónde está; primero las de los temas ya vistos. */
function sentenceWith(w: VocabWord, top = 13, ok: (s: Sentence) => boolean = () => true) {
  const jp = bareWord(w.jp), plain = toPlain(jp)
  // Parte que no cambia al conjugar, para no analizar todas las frases
  const stem = kindOf(jp) && plain.length > 2 ? plain.replace(/(.ます|い)$/, '') : plain
  const near = shuffle(sentences().filter((s) => s.plain.includes(stem) && s.plain !== plain && ok(s))).sort((a, b) => +(a.topic > top) - +(b.topic > top))
  // Las coloquiales traen la suya, que no sale con otras palabras
  if (w.ex) near.unshift({ ...w.ex, plain: toPlain(w.ex.jp), topic: 0 })
  for (const s of near) {
    if (!ok(s)) continue
    const t = tokenize(s.jp).find((x) => x.entry?.jp === jp)
    if (t) return { s, t }
  }
  return null
}

const gVocab: Record<string, Gen> = {
  /** Completar con la palabra una frase de los temas */
  gap(u: Unit & { src: 'vocab' }) {
    const { item, top } = u
    const hit = sentenceWith(item, top)
    if (!hit) return null
    const { s, t } = hit
    const kind = kindOf(bareWord(item.jp))
    // Las trampas van en la misma forma que la palabra: solo cambia el significado
    const fit = (p: VocabWord) => kindOf(bareWord(p.jp)) === kind && (!kind || !p.jp.includes(' ')), traps = trapsOf(u).filter(fit)
    const wrong = vocabDistractors(item, traps.length < 12 ? u.pool.filter(fit) : traps, 12)
      .map((d) => ({ d, jp: t.form ? conjugateTo(d.jp, t.form) : bareWord(d.jp) }))
      .filter((x): x is { d: VocabWord; jp: string } => !!x.jp && !s.plain.includes(toPlain(x.jp))).slice(0, 3)
    if (wrong.length < 3) return null
    return {
      kind: 'choice', label: 'Completa la frase', prompt: `${s.jp.slice(0, t.start)}[${t.text}]${s.jp.slice(t.end)}`, promptLang: 'ja', context: s.es,
      options: shuffle([{ text: t.text, lang: 'ja', correct: true }, ...wrong.map((x) => ({ text: x.jp, lang: 'ja' as const, correct: false, why: vnote(x.d) }))]),
      explanation: `La frase es «${s.jp}» (${s.es}). ${vnote(item)}`, refs: [vref(item)],
    }
  },
  /** Ordenar una frase de los temas en la que sale la palabra */
  order({ item, top }: Unit & { src: 'vocab' }) {
    const hit = sentenceWith(item, top, (s) => !!chunksOf(s.jp))
    if (!hit) return null
    return {
      kind: 'order', label: 'Ordena la frase', prompt: hit.s.es, chunks: chunksOf(hit.s.jp)!, decoys: [],
      explanation: `La frase es «${hit.s.jp}». ${vnote(item)}`, refs: [vref(item)],
    }
  },
  jpToEs(u: Unit & { src: 'vocab' }) {
    const { item } = u, pool = trapsOf(u)
    return {
      kind: 'choice', label: '¿Qué significa?', prompt: item.jp, promptLang: 'ja',
      options: shuffle([{ text: item.es, lang: 'es', correct: true }, ...vocabDistractors(item, pool).map((d) => ({ text: d.es, lang: 'es' as const, correct: false, why: vnote(d) }))]),
      explanation: vnote(item), refs: [vref(item)],
    }
  },
  esToJp(u: Unit & { src: 'vocab' }) {
    const { item } = u, pool = trapsOf(u)
    return {
      kind: 'choice', label: '¿Cómo se dice en japonés?', prompt: item.es, promptLang: 'es',
      options: shuffle([{ text: item.jp, lang: 'ja', correct: true }, ...vocabDistractors(item, pool).map((d) => ({ text: d.jp, lang: 'ja' as const, correct: false, why: vnote(d) }))]),
      explanation: vnote(item), refs: [vref(item)],
    }
  },
  listen(u: Unit & { src: 'vocab' }) {
    const { item } = u, pool = trapsOf(u)
    return {
      kind: 'choice', label: 'Escucha y elige lo que has oído', prompt: item.jp, promptLang: 'ja', speak: item.jp, hidePrompt: true,
      options: shuffle([{ text: item.es, lang: 'es', correct: true }, ...vocabDistractors(item, pool).map((d) => ({ text: d.es, lang: 'es' as const, correct: false, why: `Has oído «${toKana(item.jp)}». ${vnote(d)}` }))]),
      explanation: `Se oía «${toKana(item.jp)}»: ${vnote(item)}`, refs: [vref(item)],
    }
  },
  writeJa({ item }: Unit & { src: 'vocab' }) {
    if (toPlain(item.jp).length > 10) return null // las frases largas no se piden escritas
    return {
      kind: 'write', label: 'Escríbelo en japonés', prompt: item.es, promptLang: 'es', answerLang: 'ja',
      answers: [toKana(item.jp), toPlain(item.jp)], shown: item.jp, explanation: vnote(item), refs: [vref(item)],
      alts: synonyms(item).map((w) => ({ answers: [toKana(w.jp), toPlain(w.jp)], note: synNote(item, w) })),
    }
  },
  writeEs({ item }: Unit & { src: 'vocab' }) {
    if (item.es.length > 28) return null
    return {
      kind: 'write', label: 'Escríbelo en español', prompt: item.jp, promptLang: 'ja', answerLang: 'es',
      answers: esAnswers(item.es), shown: item.es, explanation: vnote(item), refs: [vref(item)],
    }
  },
  pairs(u: Unit & { src: 'vocab' }) {
    const { item } = u, pool = trapsOf(u)
    const set = [item, ...vocabDistractors(item, pool, 4)]
    const flip = random() < 0.5
    return {
      kind: 'pairs', label: 'Une las parejas',
      pairs: set.map((w) => flip
        ? { left: w.es, leftLang: 'es' as const, right: w.jp, rightLang: 'ja' as const, ref: vref(w), note: vnote(w) }
        : { left: w.jp, leftLang: 'ja' as const, right: w.es, rightLang: 'es' as const, ref: vref(w), note: vnote(w) }),
      explanation: 'Repasa las parejas que has fallado.', refs: set.map(vref),
    }
  },
  picToWord: ({ item }: Unit & { src: 'vocab' }) => wordVisuals(item, VOCAB, vref, vnote)?.acts.picToWord() ?? null,
  picDrag: ({ item }: Unit & { src: 'vocab' }) => wordVisuals(item, VOCAB, vref, vnote)?.acts.picDrag() ?? null,
  wordToPic: ({ item }: Unit & { src: 'vocab' }) => wordVisuals(item, VOCAB, vref, vnote)?.acts.wordToPic() ?? null,
  picMatch: ({ item }: Unit & { src: 'vocab' }) => wordVisuals(item, VOCAB, vref, vnote)?.acts.picMatch() ?? null,
  picHear: ({ item }: Unit & { src: 'vocab' }) => wordVisuals(item, VOCAB, vref, vnote)?.acts.picHear() ?? null,
  picOrder: ({ item }: Unit & { src: 'vocab' }) => wordVisuals(item, VOCAB, vref, vnote)?.acts.picOrder() ?? null,
  /** Completar la frase con lo que se ve, sin leer antes la traducción */
  picGap(u: Unit & { src: 'vocab' }) {
    // El dibujo de un verbo o un adjetivo enseña una situación concreta, que puede no ser la de la frase
    const v = kindOf(u.item.jp) ? null : wordVisuals(u.item, VOCAB, vref, vnote), a = v && gVocab.gap({ ...u, fixed: true, pool: trapsOf(u).filter((p) => !clash(toPlain(p.jp), v.me.key)) })
    return a?.kind === 'choice' ? { ...a, label: 'Mira el dibujo y completa la frase', images: [v!.me.img], context: undefined, hint: a.context, muted: true } : null
  },
  picWrite(u: Unit & { src: 'vocab' }) {
    const v = wordVisuals(u.item, VOCAB, vref, vnote)
    const a = v && gVocab.writeJa(u)
    return a && a.kind === 'write' ? { ...a, label: 'Escribe en japonés lo que ves', images: [v.me.img] } : null
  },
}

const kref = (k: KanaChar): ItemRef => ({ src: 'kana', id: k.k })
function kanaDistractors(k: KanaChar, pool: KanaChar[], n = 3) {
  const look = (LOOKALIKES[k.k] ?? []).map((c) => KANA_BY_ID.get(c)).filter((x): x is KanaChar => !!x && x.r !== k.r && isKnown(x.k))
  const r0 = (x: KanaChar) => x.r.split('/')[0]
  const rest = ranked(pool.filter((p) => p.k !== k.k && r0(p) !== r0(k) && !look.includes(p)), r0, r0(k))
  if (hardness() < 0) return uniqBy(rest, r0).slice(0, n)
  return uniqBy([...look.filter((p) => r0(p) !== r0(k)), ...rest], r0).slice(0, n)
}
const knote = (k: KanaChar) => `«${k.k}» se lee «${k.r.split('/')[0]}».`
const gKana: Record<string, Gen> = {
  read({ item, pool }: Unit & { src: 'kana' }) {
    return {
      kind: 'choice', label: '¿Cómo se lee?', prompt: item.k, promptLang: 'ja',
      options: shuffle([{ text: item.r.split('/')[0], lang: 'romaji', correct: true }, ...kanaDistractors(item, pool).map((d) => ({ text: d.r.split('/')[0], lang: 'romaji' as const, correct: false, why: `«${d.r}» se escribe «${d.k}».` }))]),
      explanation: knote(item), refs: [kref(item)],
    }
  },
  find({ item, pool }: Unit & { src: 'kana' }) {
    return {
      kind: 'choice', label: `¿Cuál es «${item.r.split('/')[0]}»?`, prompt: item.r.split('/')[0], promptLang: 'romaji',
      options: shuffle([{ text: item.k, lang: 'ja', correct: true }, ...kanaDistractors(item, pool).map((d) => ({ text: d.k, lang: 'ja' as const, correct: false, why: knote(d) }))]),
      explanation: knote(item), refs: [kref(item)],
    }
  },
  listen({ item, pool }: Unit & { src: 'kana' }) {
    return {
      kind: 'choice', label: 'Escucha y elige el carácter', prompt: item.k, promptLang: 'ja', speak: item.k, hidePrompt: true,
      options: shuffle([{ text: item.k, lang: 'ja', correct: true }, ...kanaDistractors(item, pool).map((d) => ({ text: d.k, lang: 'ja' as const, correct: false, why: knote(d) }))]),
      explanation: `Se oía «${item.r.split('/')[0]}». ${knote(item)}`, refs: [kref(item)],
    }
  },
  write({ item }: Unit & { src: 'kana' }) {
    return {
      kind: 'write', label: 'Escribe cómo se lee (en rōmaji)', prompt: item.k, promptLang: 'ja', answerLang: 'romaji',
      answers: item.r.split('/'), shown: item.r, explanation: knote(item), refs: [kref(item)],
    }
  },
  pairs({ item, pool }: Unit & { src: 'kana' }) {
    const set = [item, ...kanaDistractors(item, pool, 4)]
    return {
      kind: 'pairs', label: 'Une cada carácter con su lectura',
      pairs: set.map((k) => ({ left: k.k, leftLang: 'ja' as const, right: k.r.split('/')[0], rightLang: 'romaji' as const, ref: kref(k), note: knote(k) })),
      explanation: 'Fíjate en los caracteres parecidos.', refs: set.map(kref),
    }
  },
}

/* Palabras y frases enteras: la que se elige lleva el carácter que toca, y las trampas cambian uno por otro parecido */
const tnote = (t: KanaText) => `«${t.kana}» se lee «${t.romaji}» y significa «${t.es}».`
const tmeans = (t: KanaText) => ({ jp: t.kana, es: t.es })
const SCRIPT_NAME = { hira: 'hiragana', kata: 'katakana' }
const kanaText = (sentence: boolean): Record<'read' | 'find' | 'listen' | 'write' | 'spell', Gen> => {
  const what = sentence ? 'frase' : 'palabra'
  const choose = (item: KanaChar, by: 'kana' | 'romaji') => {
    const t = textsWith(item.k, sentence)[0], wrong = t ? lookalikes(t, item.k) : []
    if (wrong.length < 3) return null
    const lang = by === 'kana' ? 'ja' as const : 'romaji' as const
    const options: ChoiceOption[] = shuffle([{ text: t[by], lang, correct: true }, ...wrong.map((w) => ({ text: w[by], lang, correct: false, why: `«${w.kana}» se lee «${w.romaji}».` }))])
    return { t, base: { kind: 'choice' as const, options, explanation: tnote(t), means: [tmeans(t)], images: t.pics, refs: [kref(item)] } }
  }
  return {
    read({ item }: Unit & { src: 'kana' }) {
      const x = choose(item, 'romaji')
      return x && { ...x.base, label: `¿Cómo se lee esta ${what}?`, prompt: x.t.kana, promptLang: 'ja', muted: true }
    },
    find({ item }: Unit & { src: 'kana' }) {
      const x = choose(item, 'kana')
      return x && { ...x.base, label: `¿Cómo se escribe esta ${what} en ${SCRIPT_NAME[x.t.script]}?`, prompt: x.t.romaji, promptLang: 'romaji' }
    },
    listen({ item }: Unit & { src: 'kana' }) {
      const x = choose(item, 'kana')
      if (!x) return null
      const { t, base } = x
      return { ...base, label: `Escucha y elige la ${what}`, prompt: t.kana, promptLang: 'ja', speak: t.kana, hidePrompt: true, alt: { ...base, label: `¿Cómo se escribe esta ${what} en ${SCRIPT_NAME[t.script]}?`, prompt: t.romaji, promptLang: 'romaji' } }
    },
    write({ item }: Unit & { src: 'kana' }) {
      const t = textsWith(item.k, sentence)[0]
      return t && {
        kind: 'write', label: `Escribe qué pone (en rōmaji)`, prompt: t.kana, promptLang: 'ja', answerLang: 'romaji',
        answers: [t.romaji], reads: t.kana, shown: t.romaji, images: t.pics, explanation: tnote(t), means: [tmeans(t)], refs: [kref(item)],
      }
    },
    spell({ item }: Unit & { src: 'kana' }) {
      const t = textsWith(item.k, sentence).find(typedForm)
      return t ? {
        kind: 'write', label: `Escríbelo en ${SCRIPT_NAME[t.script]}`, images: t.pics, prompt: t.romaji, promptLang: 'es', context: t.kana.includes('ー') ? `${t.es} · ${DASH}` : t.es,
        answerLang: 'ja', script: t.script, answers: [t.kana], shown: t.kana, explanation: tnote(t), refs: [kref(item)],
      } : null
    },
  }
}
const KW = kanaText(false), KS = kanaText(true)
/** Los tipos de cada parte de un test de kana */
const KANA_KINDS = { char: Object.keys(gKana), word: ['wordRead', 'wordFind', 'wordListen', 'wordWrite', 'wordSpell'], sentence: ['textRead', 'textFind', 'textListen', 'textWrite'] }
Object.assign(gKana, { wordRead: KW.read, wordFind: KW.find, wordListen: KW.listen, wordWrite: KW.write, wordSpell: KW.spell, textRead: KS.read, textFind: KS.find, textListen: KS.listen, textWrite: KS.write })

/* Con ilustración: la palabra que se busca lleva el carácter que toca, es del N5 y no se ve escrita ni se oye antes de responder */
const picWhy = (t: { kana: string; romaji: string }) => `«${t.kana}» se lee «${t.romaji}».`
const DASH = 'la raya ー se escribe con el guion (-)'
function kanaMatch(item: KanaChar, items: KanaPic[], label: string, dish?: { text: string; img?: string }): Activity | null {
  const extra = othersFor(items, item.k, 2)
  // De una palabra fallada va a Repaso el carácter que se practica o, si no lo lleva, el primero suyo
  const ref = (t: KanaPic) => kref(t.units.some((u) => u.k === item.k) ? item : KANA_BY_ID.get(t.units.find((u) => KANA_BY_ID.has(u.k))!.k)!)
  return extra.length < 2 ? null : {
    kind: 'match', numbered: true, label, ...(dish && { dish }),
    items: items.map((t) => ({ img: t.imgs[0], answer: t.kana, ref: ref(t), note: tnote(t) })),
    cards: shuffle([...items, ...extra].map((t) => t.kana)), cardLang: 'ja', explanation: '', means: items.map(tmeans), refs: [kref(item)],
  }
}
const gKanaPic: Record<string, Gen> = {
  /** Imagen → la palabra bien escrita entre otras parecidas */
  picFind({ item }: Unit & { src: 'kana' }) {
    const t = picsWith(item.k)[0], wrong = t ? lookalikes(t, item.k) : []
    return wrong.length < 3 ? null : {
      kind: 'choice', label: `¿Cómo se escribe en ${SCRIPT_NAME[t.script]}?`, images: [pick(t.imgs)], prompt: '', promptLang: 'es', context: t.es,
      options: shuffle([{ text: t.kana, lang: 'ja', correct: true }, ...wrong.map((w) => ({ text: w.kana, lang: 'ja' as const, correct: false, why: picWhy(w) }))]),
      explanation: tnote(t), refs: [kref(item)],
    }
  },
  /** Palabra → su ilustración */
  picRead({ item }: Unit & { src: 'kana' }) {
    const t = picsWith(item.k)[0], others = t ? othersFor([t], item.k, 3) : []
    return others.length < 3 ? null : {
      kind: 'choice', label: PICK_PIC, prompt: t.kana, promptLang: 'ja',
      options: shuffle([t, ...others].map((x) => ({ text: x.kana, lang: 'ja' as const, img: pick(x.imgs), caption: shortEs(x.es), correct: x === t, why: x === t ? undefined : tnote(x) }))),
      explanation: tnote(t), refs: [kref(item)],
    }
  },
  /** Escena → la palabra que falta en la frase */
  picGap({ item }: Unit & { src: 'kana' }) {
    const g = gapsWith(item.k)[0]
    // «はし» también es puente, y no se debe poder cruzar
    const others = g ? othersFor([g.t], item.k, 3, ['はし']) : []
    return others.length < 3 ? null : {
      kind: 'choice', label: 'Mira la escena y completa la frase', images: [g.pic], prompt: `[${g.word}]${g.rest}`, promptLang: 'ja', muted: true,
      options: shuffle([g.t, ...others].map((x) => ({ text: x.kana, lang: 'ja' as const, correct: x === g.t, why: x === g.t ? undefined : tnote(x) }))),
      explanation: tnote(g.line), means: [tmeans(g.line)], refs: [kref(item)],
    }
  },
  /** Receta: a cada ilustración, en orden, su ingrediente */
  picRecipe({ item }: Unit & { src: 'kana' }) {
    const r = recipeWith(item.k)
    return r && kanaMatch(item, r.items, 'Pon los ingredientes de la receta en orden', { text: `${r.dish.text} (${r.dish.es})`, img: r.dish.img })
  },
  /** Lo mismo con una lista de cosas */
  picList({ item }: Unit & { src: 'kana' }) {
    const l = listWith(item.k)
    return l && kanaMatch(item, l.items, l.shop ? 'Pon la lista de la compra en orden' : 'Pon las palabras en el orden de las ilustraciones')
  },
  /** Minijuego: meter en la cesta lo que pone en la lista */
  picDrag({ item }: Unit & { src: 'kana' }) {
    const t = picsWith(item.k).find((x) => homeOf(x.word, x.imgs)), home = t && homeOf(t.word, t.imgs)
    if (!t || !home) return null
    const { read, more } = gameMates(t, item.k, home.box)
    if (read.length + more.length < 2) return null
    const pic = (x: KanaPic) => ({ text: x.kana, img: homeOf(x.word, x.imgs)!.img, es: x.es, note: tnote(x) }), mine = [t, ...(read.length + more.length > 2 ? read.slice(0, 1) : [])]
    return sortGame(home.box, mine.map(pic), [t, ...read, ...more].map(pic), 'ja', { means: mine.map(tmeans), refs: [kref(item)] })
  },
  /** Lista escrita → sus ilustraciones en orden */
  picOrder({ item }: Unit & { src: 'kana' }) {
    const t = picsWith(item.k)[0], others = t ? othersFor([t], item.k, 3) : []
    if (others.length < 3) return null
    const list = shuffle([t, ...others])
    return {
      kind: 'sequence', label: 'Lee la lista y pon las ilustraciones en orden', list: list.map((x) => x.kana), prompt: list.map((x) => x.kana).join('、'), es: list.map((x) => x.es).join(' · '),
      steps: list.map((x) => x.imgs[0]), images: shuffle(list.map((x) => x.imgs[0])), explanation: list.map(tnote).join(' '), means: list.map(tmeans), refs: [kref(item)],
    }
  },
  picSpell({ item }: Unit & { src: 'kana' }) {
    const t = picsWith(item.k).find(typedForm)
    return t ? {
      kind: 'write', label: `Escribe en ${SCRIPT_NAME[t.script]} lo que ves`, images: [pick(t.imgs)], prompt: '', promptLang: 'es', context: t.kana.includes('ー') ? `${t.es} · ${DASH}` : t.es,
      answerLang: 'ja', script: t.script, answers: [t.kana], shown: t.kana, explanation: tnote(t), refs: [kref(item)],
    } : null
  },
}
Object.assign(gKana, gKanaPic)

const jref = (k: KanjiChar): ItemRef => ({ src: 'kanji', id: k.k })
const jnote = (k: KanjiChar) => `«${k.k}» significa «${k.es}» (on: ${k.on || '—'}; kun: ${k.kun || '—'}).`
function kanjiDistractors(k: KanjiChar, pool: KanjiChar[], n = 3) {
  const same = shuffle(pool.filter((p) => p.k !== k.k && p.group === k.group))
  const rest = shuffle(pool.filter((p) => p.k !== k.k && p.group !== k.group))
  if (hardness() < 0) return [...rest, ...same].slice(0, n)
  const look = hardness() > 0 ? shuffle(pool.filter((p) => kanjiAlike(k.k).has(p.k))) : []
  return [...new Set([...look, ...same, ...rest])].slice(0, n)
}
const gKanji: Record<string, Gen> = {
  meaning({ item, pool }: Unit & { src: 'kanji' }) {
    return {
      kind: 'choice', label: '¿Qué significa este kanji?', prompt: item.k, promptLang: 'ja',
      options: shuffle([{ text: item.es, lang: 'es', correct: true }, ...kanjiDistractors(item, pool).map((d) => ({ text: d.es, lang: 'es' as const, correct: false, why: jnote(d) }))]),
      explanation: jnote(item), refs: [jref(item)],
    }
  },
  reading({ item, pool }: Unit & { src: 'kanji' }) {
    const ex = pick(item.ex)
    const others = uniqBy(kanjiDistractors(item, pool, 6).flatMap((d) => d.ex).filter((e) => toKana(e.jp) !== toKana(ex.jp)), (e) => toKana(e.jp))
    return {
      kind: 'choice', label: `¿Cómo se lee «${toPlain(ex.jp)}»?`, prompt: toPlain(ex.jp), promptLang: 'es', context: ex.es,
      options: shuffle([{ text: toKana(ex.jp), lang: 'ja', correct: true }, ...shuffle(others).slice(0, 3).map((o) => ({ text: toKana(o.jp), lang: 'ja' as const, correct: false, why: `«${toKana(o.jp)}» es la lectura de «${toPlain(o.jp)}» (${o.es}).` }))]),
      explanation: `«${toPlain(ex.jp)}» se lee «${toKana(ex.jp)}» y significa «${ex.es}». ${jnote(item)}`, refs: [jref(item)],
    }
  },
  write({ item }: Unit & { src: 'kanji' }) {
    const ex = pick(item.ex)
    return {
      kind: 'write', label: `Escribe la lectura de «${toPlain(ex.jp)}» en kana`, prompt: toPlain(ex.jp), promptLang: 'es', context: ex.es,
      answerLang: 'ja', answers: [toKana(ex.jp)], shown: toKana(ex.jp),
      explanation: `«${toPlain(ex.jp)}» se lee «${toKana(ex.jp)}» (${ex.es}). ${jnote(item)}`, refs: [jref(item)],
    }
  },
  listen({ item, pool }: Unit & { src: 'kanji' }) {
    const ex = pick(item.ex)
    const others = uniqBy(kanjiDistractors(item, pool, 6).map((d) => ({ d, e: pick(d.ex) })).filter((o) => toKana(o.e.jp) !== toKana(ex.jp)), (o) => toKana(o.e.jp))
    return {
      kind: 'choice', label: 'Escucha y elige la palabra', prompt: ex.jp, promptLang: 'ja', speak: ex.jp, hidePrompt: true,
      options: shuffle([{ text: toPlain(ex.jp), lang: 'es', correct: true }, ...others.slice(0, 3).map((o) => ({ text: toPlain(o.e.jp), lang: 'es' as const, correct: false, why: `«${toPlain(o.e.jp)}» se lee «${toKana(o.e.jp)}» (${o.e.es}).` }))]),
      explanation: `Se oía «${toKana(ex.jp)}», que se escribe «${toPlain(ex.jp)}» (${ex.es}).`, means: [{ jp: ex.jp, es: ex.es }], refs: [jref(item)],
    }
  },
  pairs({ item, pool }: Unit & { src: 'kanji' }) {
    const set = [item, ...kanjiDistractors(item, pool, 4)]
    return {
      kind: 'pairs', label: 'Une cada kanji con su significado',
      pairs: set.map((k) => ({ left: k.k, leftLang: 'romaji' as const, right: k.es, rightLang: 'es' as const, ref: jref(k), note: jnote(k) })),
      explanation: 'Repasa los kanji que has confundido.', refs: set.map(jref),
    }
  },
  picToWord: ({ item }: Unit & { src: 'kanji' }) => kanjiVisuals(item, KANJI, jref, jnote)?.picToWord() ?? null,
  picDrag: ({ item }: Unit & { src: 'kanji' }) => kanjiVisuals(item, KANJI, jref, jnote)?.picDrag() ?? null,
  wordToPic: ({ item }: Unit & { src: 'kanji' }) => kanjiVisuals(item, KANJI, jref, jnote)?.wordToPic() ?? null,
  picMatch: ({ item }: Unit & { src: 'kanji' }) => kanjiVisuals(item, KANJI, jref, jnote)?.picMatch() ?? null,
  picHear: ({ item }: Unit & { src: 'kanji' }) => kanjiVisuals(item, KANJI, jref, jnote)?.picHear() ?? null,
  picOrder: ({ item }: Unit & { src: 'kanji' }) => kanjiVisuals(item, KANJI, jref, jnote)?.picOrder() ?? null,
  picGap: ({ item }: Unit & { src: 'kanji' }) => kanjiGap(item, KANJI, jref, jnote),
}

const gJlpt: Record<string, Gen> = {
  question: ({ id }: Unit & { src: 'jlpt' }) => jlptActivity(id),
}

// Dos claves con el mismo generador: `buildTest` no repite el mismo tipo dos veces seguidas
const gText: Record<string, Gen> = { question: ({ id }: Unit & { src: 'text' }) => textActivity(id) }
const gScene: Record<string, Gen> = { a: (u) => sceneById(u.item.id), b: (u) => sceneById(u.item.id) }
/* ---------- formas conjugadas marcadas ---------- */
const cnote = (r: ConjRef, jp: string, form = r.form) => `«${jp}» es la ${formTitle(form)} de «${r.base}» (${r.es}): ${FORM_BY_ID.get(form)?.es}.`
/** Otras formas de la misma palabra que se escriben distinto. */
function otherForms(r: ConjRef, model: string, n = fewer()) {
  const all = uniqBy(conjugate(r.base).filter((f) => f.id !== r.form && f.jp !== model), (f) => f.id)
  return uniqBy(shuffle(all), (f) => f.jp).slice(0, n)
}
const gConj: Record<string, Gen> = {
  /** Elegir entre la forma buena y otras que aplican mal la regla */
  build({ ref: r }: Unit & { src: 'conj' }) {
    const model = conjugateTo(r.base, r.form)!
    const wrong = shuffle(wrongForms(r.base, r.form)).slice(0, fewer())
    if (wrong.length < fewer()) return null
    return {
      kind: 'choice', label: `Conjuga: ${formTitle(r.form)}`, prompt: r.base, promptLang: 'ja', hint: r.es,
      options: shuffle([{ text: model, lang: 'ja', correct: true }, ...wrong.map((w) => ({ text: w, lang: 'ja' as const, correct: false, why: `«${w}» no sigue la regla.` }))]),
      explanation: `«${r.base}» → «${model}». ${ruleOf(r.base, r.form)}`, refs: [r],
    }
  },
  /** Unir cada verbo con su forma */
  pairs({ ref: r, pool }: Unit & { src: 'conj' }) {
    const list = pool ?? VOCAB.filter((v) => v.g && !v.limited && toPlain(v.jp).length <= 6).map((v) => ({ base: v.jp, es: v.es, form: r.form, id: `${v.id}|${r.form}` }))
    const model = (t: { base: string }) => conjugateTo(t.base, r.form)
    const others = shuffle(list.filter((t) => t.id !== r.id && kindOf(t.base) === kindOf(r.base) && model(t)))
    const set = uniqBy(uniqBy([r as ConjTarget, ...others], (t) => toKana(model(t)!)), (t) => t.base).slice(0, 5)
    if (set.length < 4) return null
    return {
      kind: 'pairs', label: `Une cada palabra con su ${formTitle(r.form)}`,
      pairs: set.map((t) => ({ left: t.base, leftLang: 'ja' as const, right: model(t)!, rightLang: 'ja' as const, ref: conjRef(t), note: `«${t.base}» (${t.es}) → «${model(t)}». ${ruleOf(t.base, r.form)}` })),
      explanation: 'Fíjate en la última sílaba antes de ます.', means: set.map((t) => ({ jp: t.base, es: t.es })), refs: set.map(conjRef),
    }
  },
  form({ ref: r }: Unit & { src: 'conj' }) {
    const model = conjugateTo(r.base, r.form)!
    return {
      kind: 'choice', label: `Elige la ${formTitle(r.form)}`, prompt: r.base, promptLang: 'ja', context: r.es,
      options: shuffle([{ text: model, lang: 'ja', correct: true }, ...otherForms(r, model).map((f) => ({ text: f.jp, lang: 'ja' as const, correct: false, why: cnote(r, f.jp, f.id) }))]),
      explanation: cnote(r, model), refs: [r],
    }
  },
  /** Sin decir de qué palabra viene hasta corregir: al compararlas se ve la forma */
  name({ ref: r }: Unit & { src: 'conj' }) {
    const model = conjugateTo(r.base, r.form)!
    return {
      kind: 'choice', label: '¿Qué forma es?', prompt: model, promptLang: 'ja',
      options: shuffle([{ text: formTitle(r.form), lang: 'es', correct: true }, ...otherForms(r, model).map((f) => ({ text: formTitle(f.id), lang: 'es' as const, correct: false, why: cnote(r, f.jp, f.id) }))]),
      explanation: cnote(r, model), refs: [r],
    }
  },
  base({ ref: r }: Unit & { src: 'conj' }) {
    const model = conjugateTo(r.base, r.form)!
    const wrong = shuffle(VOCAB.filter((v) => v.cat !== 'expresiones' && v.jp !== r.base && v.es !== r.es && kindOf(v.jp) === kindOf(r.base))).slice(0, 3)
    if (kindOf(r.base) === 'copula' || wrong.length < 3) return null
    return {
      kind: 'choice', label: '¿De qué palabra viene?', prompt: model, promptLang: 'ja',
      options: shuffle([{ text: r.base, lang: 'ja', correct: true }, ...wrong.map((v) => ({ text: v.jp, lang: 'ja' as const, correct: false, why: vnote(v) }))]),
      explanation: cnote(r, model), means: [{ jp: r.base, es: r.es }], refs: [r],
    }
  },
  write({ ref: r }: Unit & { src: 'conj' }) {
    const model = conjugateTo(r.base, r.form)!
    const same = conjugate(r.base).filter((f) => f.id === r.form).slice(0, 2).map((f) => f.jp) // también 食べられる, なきゃ…
    const answers = ['pot', 'pas', 'cau', 'janai', 'janakatta', 'nakereba', 'kunai'].includes(r.form) ? same : [model]
    return {
      kind: 'write', label: `Escribe la ${formTitle(r.form)}`, prompt: r.base, promptLang: 'ja', context: r.es, answerLang: 'ja',
      answers: answers.flatMap((a) => [toKana(a), toPlain(a)]), shown: model, explanation: cnote(r, model), refs: [r],
    }
  },
}

/* Conjugar con el dibujo de la acción */
const conjPic = (gen: string): Gen => (u: Unit & { src: 'conj' }) => {
  const pics = WORD_PICS[toPlain(u.ref.base)], a = pics ? gConj[gen](u) : null
  return a && (a.kind === 'choice' || a.kind === 'write') ? { ...a, images: [pick(pics)] } : null
}
Object.assign(gConj, { picBuild: conjPic('build'), picWrite: conjPic('write'), picForm: conjPic('form') })

/* ---------- palabras marcadas sin significado ---------- */
const gLoose: Record<string, Gen> = {
  gap({ ref: r }: Unit & { src: 'loose' }) {
    if (!r.ctx || !r.ctx.jp.includes(r.jp)) return null
    const wrong = shuffle(VOCAB.filter((v) => !kindOf(v.jp) && toPlain(v.jp).length <= 6 && !r.ctx!.jp.includes(v.jp))).slice(0, 3)
    return {
      kind: 'choice', label: '¿Qué palabra falta?', prompt: r.ctx.jp.replace(/\[|\]/g, '').replace(r.jp, `[${r.jp}]`), promptLang: 'ja', context: r.ctx.es,
      options: shuffle([{ text: r.jp, lang: 'ja', correct: true }, ...wrong.map((v) => ({ text: v.jp, lang: 'ja' as const, correct: false, why: vnote(v) }))]),
      explanation: `La frase completa es «${r.ctx.jp}» (${r.ctx.es}).`, refs: [r],
    }
  },
  reading({ ref: r }: Unit & { src: 'loose' }) {
    if (toPlain(r.jp) === toKana(r.jp)) return null
    return {
      kind: 'write', label: `Escribe la lectura de «${toPlain(r.jp)}» en kana`, prompt: toPlain(r.jp), promptLang: 'es', answerLang: 'ja',
      answers: [toKana(r.jp)], shown: toKana(r.jp), explanation: `«${toPlain(r.jp)}» se lee «${toKana(r.jp)}».`, refs: [r],
    }
  },
}

/* ---------- letreros (lib/signs.ts) ---------- */
/** Los que son palabras del vocabulario del N5, con la suya */
let vocabSigns: Map<Sign, VocabWord> | null = null
const wordOfSign = () => (vocabSigns ??= new Map(VOCAB.filter((w) => w.src !== 'N4').flatMap((w) => signsOf(w.jp, w.es).map((s) => [s, w] as const)).reverse()))
export const hasSign = (w: VocabWord) => signsOf(w.jp, w.es).length > 0
const kanjiOfSign = (s: Sign) => KANJI.filter((k) => k.ex.some((e) => toPlain(e.jp) === s.word))
for (const kind of SIGN_KINDS) {
  const act = signActs[kind];
  (gVocab as Record<string, Gen>)[kind] = ({ item }: Unit & { src: 'vocab' }) => {
    const me = shuffle(signsOf(item.jp, item.es))[0]
    return me ? act({ me, pool: [...wordOfSign().keys()].filter((s) => s.kanji === me.kanji && s.kana.script === me.kana.script), ref: (s) => vref(s === me ? item : wordOfSign().get(s)!) }) : null
  };
  (gKana as Record<string, Gen>)[kind] = ({ item }: Unit & { src: 'kana' }) => {
    // Hay letras sin letrero (ぬ sí, ヲ no): entonces, cualquiera que ya se pueda leer
    const me = signsWithKana(item.k)[0] ?? shuffle(readableSigns(item.k))[0]
    return me ? act({ me, pool: readableSigns(item.k), focus: item.k, ref: (s) => kref(s.kana.units.some((u) => u.k === item.k) ? item : KANA_BY_ID.get(s.kana.units.find((u) => KANA_BY_ID.has(u.k))!.k)!) }) : null
  };
  (gKanji as Record<string, Gen>)[kind] = ({ item, pool }: Unit & { src: 'kanji' }) => {
    const mine = signs().filter((s) => s.kanji), me = shuffle(mine.filter((s) => kanjiOfSign(s).includes(item)))[0]
    return me ? act({ me, pool: mine.filter((s) => s === me || kanjiOfSign(s).some((k) => pool.includes(k))), ref: (s) => jref(s === me ? item : kanjiOfSign(s)[0]) }) : null
  }
}

const GENS = { grammar: gGrammar, vocab: gVocab, kana: gKana, kanji: gKanji, conj: gConj, loose: gLoose, scene: gScene, jlpt: gJlpt, text: gText }
/** Los letreros y los minijuegos salen los justos: los pone cada test */
const FEW = Object.fromEntries([...SIGN_KINDS, 'picDrag'].map((k) => [k, 0.1]))
/** Gramática y formas con ilustración: también las pone cada test, hasta la mitad (minPics) */
const DRAWN = Object.fromEntries(['picBlank', 'picTranslate', 'picSort', 'picWrite', 'picAbout', 'picHear', 'picBuild', 'picForm'].map((k) => [k, 0.3]))
/** Cuánto sale cada tipo de actividad: en gramática mandan conjugar y hacer frases, no traducir. */
const WEIGHT: Partial<Record<Unit['src'], Record<string, number>>> = {
  grammar: { blank: 5, write: 3, order: 3, esToJp: 2, jpToEs: 0.7, listen: 0.7, pairs: 0.4, ...DRAWN },
  conj: { pairs: 3, build: 3, write: 2, base: 0.7, form: 0.7, name: 0.5, ...DRAWN },
  vocab: FEW, kana: FEW, kanji: FEW,
}
/** Los tipos que ya han salido en el test pierden peso, para que haya variedad. */
function byWeight(names: string[], w: Record<string, number> | undefined, times: Map<string, number>): string[] {
  return names.map((n) => ({ n, k: random() ** ((1 + (times.get(n) ?? 0)) ** 2 / (w?.[n] ?? 1)) })).sort((a, b) => b.k - a.k).map((x) => x.n)
}
/** Dificultad de una actividad: reconocer, elegir, producir. */
const tier = (a: Activity) => (a.kind === 'pairs' ? 0 : a.kind === 'choice' ? (a.hint && a.refs[0]?.src === 'grammar' ? 2 : 1) : 3)
/** Generador sin audio que sustituye a cada listening */
const ALT: Record<Unit['src'], string> = { grammar: 'jpToEs', vocab: 'jpToEs', kana: 'read', kanji: 'meaning', conj: 'form', loose: 'gap', scene: 'a', jlpt: 'question', text: 'question' }


/** Lo que ya se ha preguntado en un test, para no repetirlo. */
export class Asked {
  /** Veces que ha salido cada palabra o frase */
  private seen = new Map<string, number>()
  private questions = new Set<string>()
  /** Viñetas que ya se han visto */
  private pictures = new Set<string>()
  /** Veces que ha salido cada tipo de actividad */
  readonly times = new Map<string, number>()

  /** Unidades al azar, primero las que menos han salido. */
  sort(units: Unit[]): Unit[] {
    return shuffle(units).map((u) => ({ u, n: this.seen.get(keyOfUnit(u)) ?? 0 })).sort((a, b) => a.n - b.n).map((x) => x.u)
  }
  isNew(u: Unit): boolean {
    return !this.seen.has(keyOfUnit(u))
  }
  /** Añade la actividad y devuelve true, salvo que sea una pregunta que ya ha salido o repita una viñeta. Con `fresh`, tampoco vale otra pregunta sobre la misma frase. */
  add(a: Activity, u?: Unit, gen?: string, fresh = false): boolean {
    const own = questionOf(a)
    const sig = u && gen ? `${u.src}:${gen}:${keyOfUnit(u)}` : own
    if (this.questions.has(own) || this.questions.has(sig)) return false
    const pictures = picturesOf(a)
    if (pictures.some((p) => this.pictures.has(p))) return false
    const keys = new Set([...(u ? [keyOfUnit(u)] : []), ...a.refs.map(keyOfRef), ...sentencesOf(a).map(sentenceKey)])
    if (fresh && [...keys].some((k) => this.seen.has(k))) return false
    this.questions.add(own).add(sig)
    for (const p of pictures) this.pictures.add(p)
    if (gen) this.times.set(gen, (this.times.get(gen) ?? 0) + 1)
    for (const k of keys) this.seen.set(k, (this.seen.get(k) ?? 0) + 1)
    return true
  }
}
/** Frases o palabras que se ven en la pregunta */
const sentencesOf = (a: Activity): string[] => (a.kind === 'order' ? [a.chunks.join('')] : a.kind === 'choice' || a.kind === 'write' ? [a.prompt, a.refs[0]?.src !== 'kana' ? '' : a.kind === 'write' ? a.shown : a.options.find((o) => o.correct)!.text].filter(Boolean) : [])
const sentenceKey = (x: string) => toPlain(x).replace(/[\[\]\s。、？！]/g, '')
/** Una palabra y sus formas cuentan como lo mismo: 食べます y 食べて. */
function keyOfRef(r: ItemRef): string {
  if (r.src === 'grammar') return sentenceKey(ITEM_BY_ID.get(r.id)?.jp ?? r.id)
  if (r.src === 'vocab') return sentenceKey(VOCAB_BY_ID.get(r.id)?.jp ?? r.id)
  return sentenceKey(r.src === 'conj' ? r.base : r.src === 'word' ? r.jp : r.id)
}
const keyOfUnit = (u: Unit): string =>
  u.src === 'grammar' || u.src === 'vocab' ? sentenceKey(u.item.jp) : u.src === 'kana' || u.src === 'kanji' ? u.item.k : u.src === 'scene' ? u.item.id : u.src === 'jlpt' || u.src === 'text' ? u.id : keyOfRef(u.ref)
/** Dos actividades con la misma clave preguntan lo mismo. */
export function questionOf(a: Activity): string {
  switch (a.kind) {
    case 'pairs': return 'pairs:' + a.pairs.map((p) => sentenceKey(p.left)).sort().join('|')
    case 'match': return 'match:' + a.items.map((x) => x.answer).sort().join('|')
    case 'sequence': return 'sequence:' + a.steps.join('|')
    case 'order': return 'order:' + a.chunks.join('|')
    case 'song': return `song:${a.song.id}:${a.find.by}:${a.find.key}`
    case 'talk': return `talk:${a.talk}`
    case 'manga': return `manga:${a.manga}`
    case 'comic': return `comic:${a.story}`
    case 'game': return `game:${a.refs[0]?.src === 'scene' ? a.refs[0].id : a.prompt}`
    default: return [a.kind, a.label, a.prompt, (a.images ?? []).join()].join(':')
  }
}

/** Saca una actividad que no se haya hecho ya; `kinds` limita los tipos por origen y `fresh`, a frases y palabras que no hayan salido. */
export function drawOne(units: Unit[], asked: Asked, kinds: (src: Unit['src']) => string[] | undefined, avoid: string[] = [], fresh = false): Activity | null {
  for (const u of asked.sort(fresh ? units.filter((x) => asked.isNew(x)) : units)) {
    const gens = GENS[u.src] as Record<string, Gen>
    const only = kinds(u.src)
    for (const g of byWeight(Object.keys(gens).filter((x) => (!only || only.includes(x)) && !avoid.includes(x)), WEIGHT[u.src], asked.times)) {
      const a = gens[g](u)
      if (!a || !asked.add(a, u, g, fresh)) continue
      if (a.kind === 'choice' && a.speak && !a.alt) a.alt = gens[ALT[u.src]](u) ?? undefined
      return a
    }
  }
  return null
}

/** `n` actividades variadas; menos si no hay más preguntas distintas. */
export function draw(units: Unit[], n: number, asked = new Asked(), only?: string[]): Activity[] {
  const out: Activity[] = []
  let last = ''
  while (out.length < n) {
    const before = new Map(asked.times)
    const pairs = ['pairs', 'picMatch', 'picOrder'].filter((g) => (asked.times.get(g) ?? 0) >= Math.ceil(n / 12))
    const a = drawOne(units, asked, () => only, [...pairs, last], true) ?? drawOne(units, asked, () => only, [...pairs, last]) ?? drawOne(units, asked, () => only)
    if (!a) break
    out.push(a)
    last = [...asked.times].find(([g, t]) => t !== (before.get(g) ?? 0))?.[0] ?? ''
  }
  return out
}

/** Crea un test de `n` actividades variadas a partir de las unidades; `only` limita los tipos de actividad. */
export function buildTest(units: Unit[], n: number, only?: string[], asked = new Asked()): Activity[] {
  const out = draw(units, n, asked, only)
  const subs = [...new Set(units.flatMap((u) => (u.src === 'grammar' ? [u.sub.id] : [])))]
  if (!subs.length) return out
  // En gramática la dificultad va subiendo
  return addVisuals(out, subs, (a) => asked.add(a)).map((a, i) => ({ a, i })).sort((x, y) => tier(x.a) - tier(y.a) || x.i - y.i).map((x) => x.a)
}

/** En los alfabetos, donde más ayudan, dos letreros (uno en los tests cortos); además, una secuencia y el resto, imágenes sueltas, sin repetir tipo. El primero de `single` sale más que los otros. */
const drawPics = (units: Unit[], n: number, asked: Asked, single: string[], series: string[], pics = minPics(n), more: Unit[] = []) => {
  const [first, ...others] = single, rest = shuffle(others)
  const signs = Array.from({ length: n < 10 ? 1 : 2 }, () => 'sign')
  // Y un minijuego, aparte de las ilustradas
  const kinds = ['picDrag', ...[...signs, ...(random() < 0.5 ? [first, ...rest] : shuffle(single)).slice(0, Math.max(0, pics - 1 - signs.length)), pick(series)].slice(0, pics)]
  return kinds.flatMap((kind) => { const k = kind === 'sign' ? SIGN_KINDS : [kind], a = drawOne(units, asked, () => k, [], true) ?? drawOne(units, asked, () => k) ?? (kind === 'picDrag' ? drawOne(more, asked, () => k) : null) ?? drawOne(units, asked, () => [...single, ...series]) ?? drawOne(more, asked, () => single); return a ? [a] : [] })
}

/** Test de kanji: siempre lleva imágenes y una secuencia, repartidas entre las demás preguntas. */
export function buildKanjiTest(chars: KanjiChar[], n: number): Activity[] {
  const units = kanjiUnits(chars), asked = new Asked()
  const pics = drawPics(units, n, asked, ['wordToPic', 'picToWord', 'picGap', 'picHear'], ['picMatch', 'picOrder'], minPics(n), kanjiUnits(KANJI))
  const rest = draw(units, n - pics.length, asked, Object.keys(gKanji).filter((k) => !/pic|sign/i.test(k)))
  return spread(rest, pics)
}
/** Reparte las ilustradas por el test, sin empezar por ellas */
function spread(rest: Activity[], pics: Activity[]): Activity[] {
  const out = [...rest], step = (rest.length + pics.length) / pics.length
  pics.forEach((p, i) => out.splice(Math.round(step * (i + 1)) - 1, 0, p))
  return out
}

/** Tipos de actividad con ilustración */
export const PIC_KINDS = [...Object.keys(gKanaPic), ...Object.keys(DRAWN), 'picToWord', 'wordToPic', 'picMatch', 'picDrag', 'picSay', 'toPic', ...SIGN_KINDS]

/** Test de lo pendiente en Repaso. Si no llega al mínimo de ilustradas, se completa: con lo pendiente que tenga ilustración y, si no hay, con algo parecido de su nivel. */
export function buildReviewTest(refs: ItemRef[], n: number): Activity[] {
  const units = unitsFromRefs(refs), asked = new Asked(), acts = buildTest(units, n, undefined, asked)
  const from = (list: Unit[]) => { const k = sign ? SIGN_KINDS : PIC_KINDS.filter((x) => !SIGN_KINDS.includes(x)); return drawOne(list, asked, () => k, [], true) ?? drawOne(list, asked, () => k) }
  const words = () => vocabUnits(VOCAB.filter((w) => w.src !== 'N4' && (sign ? hasSign(w) : hasPic(w))))
  const near = (): Unit[] => {
    const u = shuffle(units.filter((x) => x.src === 'kana' || x.src === 'kanji'))[0]
    if (u?.src === 'kana') return kanaUnits(KANA.filter((k) => k.group === u.item.group))
    if (u?.src === 'kanji') return kanjiUnits(KANJI.filter((k) => k.group === u.item.group))
    return words()
  }
  const added: Activity[] = []
  let sign = false
  const missing = () => minPics(acts.length + added.length) - [...acts, ...added].filter(isIllustrated).length
  const signless = () => [...acts, ...added].filter(isSign).length < minSigns(n)
  while (acts.length && (missing() > 0 || signless())) {
    sign = signless()
    // Con ilustradas de sobra, el letrero solo entra si es de algo pendiente
    const a = from(units) ?? (missing() > 0 ? from(near()) ?? from(words()) : null)
    if (!a) break
    if (acts.length + added.length < n) { added.push(a); continue }
    // Con el test lleno, ocupa el sitio de otra pregunta: de lo mismo, si la hay
    const plain = acts.map((x, i) => ({ x, i })).filter(({ x }) => !isIllustrated(x))
    if (!plain.length) break
    const same = plain.find(({ x }) => x.refs.some((r) => a.refs.some((q) => q.src === r.src && q.id === r.id)))
    acts[(same ?? pick(plain)).i] = a
  }
  // Y un minijuego: de algo pendiente o parecido; con el test lleno, en el sitio de una sin dibujo o, si no hay, de la última
  if (acts.length && ![...acts, ...added].some((a) => a.kind === 'game')) {
    sign = false
    const drag = () => ['picDrag'], a = drawOne(units, asked, drag) ?? drawOne(near(), asked, drag) ?? drawOne(words(), asked, drag)
    if (a && acts.length + added.length < n) added.push(a)
    else if (a) {
      const i = acts.findIndex((x) => !isIllustrated(x))
      acts[i < 0 ? acts.length - 1 : i] = a
    }
  }
  return added.length ? spread(acts, added) : acts
}

/** Test de hiragana o katakana, con más de la mitad ilustradas porque las palabras y las frases también llevan su dibujo: primero caracteres sueltos, después palabras (una de cada tipo), las que llevan ilustración (una, una secuencia) y, al final, dos frases. En los tests cortos, menos de cada y una sola frase. */
export function buildKanaTest(chars: KanaChar[], n: number): Activity[] {
  const units = kanaUnits(chars), asked = new Asked()
  const sentences = n < 10 ? 1 : 2, pics = Math.ceil(n * 0.4), some = Math.floor((n - sentences - pics) / 2)
  const words = shuffle(KANA_KINDS.word).slice(0, some)
  const drawn = drawPics(units, n, asked, ['picRead', 'picFind', 'picGap', 'picSpell'], ['picRecipe', 'picList', 'picOrder'], pics)
  // Hay caracteres sin palabra ilustrada: el minijuego sale entonces de otros de su grupo o de su alfabeto
  if (!drawn.some((a) => a.kind === 'game')) {
    const near = (same: (a: string, b: string) => boolean) => kanaUnits(KANA.filter((k) => chars.some((c) => same(k.group, c.group))))
    const game = drawOne(near((a, b) => a === b), asked, () => ['picDrag']) ?? drawOne(near((a, b) => a.slice(0, 4) === b.slice(0, 4)), asked, () => ['picDrag'])
    if (game) drawn.splice(0, drawn.length <= pics ? 0 : 1, game)
  }
  // Cada palabra sale al azar: si su ilustración ya se ha visto en el test, se prueba con otra
  const one = (kinds: string[]) => { for (let i = 0; i < 8; i++) { const a = drawOne(units, asked, () => kinds); if (a) return [a] } return [] }
  const chosen = KANA_KINDS.word.filter((k) => words.includes(k)).flatMap((k) => one([k]))
  const texts = shuffle(KANA_KINDS.sentence).slice(0, sentences).flatMap((k) => one([k]))
  const singles = draw(units, n - sentences - some - drawn.length, asked, KANA_KINDS.char)
  const missing = n - singles.length - chosen.length - drawn.length - texts.length
  const others = Array.from({ length: missing }, () => one([...KANA_KINDS.word, ...KANA_KINDS.sentence])).flat()
  // Con pocas letras no hay palabras para todo: lo que falta, con letras sueltas
  const rest = draw(units, n - singles.length - others.length - chosen.length - drawn.length - texts.length, asked, KANA_KINDS.char)
  return [...singles, ...rest, ...others, ...chosen, ...drawn, ...texts]
}
/** El de una lección de las rutas 1 y 2: solo con las letras que ya se han visto */
export const buildKanaLesson = (chars: string[], known: Set<string>, n: number): Activity[] => onlyWith(known, () => buildKanaTest(KANA.filter((k) => chars.includes(k.k)), n))

export const vocabByCats = (cats: string[]) => VOCAB.filter((v) => cats.includes(v.cat))
export { VOCAB_CATS }
