import { conjugate, conjugateTo, formTitle, FORM_BY_ID, kindOf } from './conjugate'
import { toVocab } from './words'
import { blankOf, fillBlank, toKana, toPlain } from './furigana'
import type { Activity, ChoiceOption, GrammarItem, ItemRef, KanaChar, KanjiChar, Subtopic, VocabWord } from './types'
import { TOPICS } from '../data/topics'
import { VOCAB, VOCAB_CATS } from '../data/vocab'
import { KANA, LOOKALIKES } from '../data/kana'
import { KANJI } from '../data/kanji'

export const shuffle = <T,>(a: T[]): T[] => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]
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
  | { src: 'vocab'; item: VocabWord; pool: VocabWord[] }
  | { src: 'kana'; item: KanaChar; pool: KanaChar[] }
  | { src: 'kanji'; item: KanjiChar; pool: KanjiChar[] }
  | { src: 'conj'; ref: ConjRef }
  /** Palabra marcada sin significado conocido: se practica con su frase */
  | { src: 'loose'; ref: WordRef }
type ConjRef = Extract<ItemRef, { src: 'conj' }>
type WordRef = Extract<ItemRef, { src: 'word' }>

export function grammarUnits(subs: Subtopic[]): Unit[] {
  const pool = subs.flatMap((s) => s.items)
  return subs.flatMap((s) => s.items.map((item) => ({ src: 'grammar' as const, item, pool: s.items.length >= 4 ? s.items : pool, sub: s })))
}
export function vocabUnits(words: VocabWord[]): Unit[] {
  return words.map((item) => {
    const same = VOCAB.filter((v) => v.cat === item.cat)
    return { src: 'vocab' as const, item, pool: same.length >= 6 ? same : VOCAB }
  })
}
export function kanaUnits(chars: KanaChar[]): Unit[] {
  return chars.map((item) => {
    const script = isKatakana(item.k) ? 'kata' : 'hira'
    return { src: 'kana' as const, item, pool: KANA.filter((k) => (isKatakana(k.k) ? 'kata' : 'hira') === script) }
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
    } else if (r.src === 'conj') {
      if (conjugateTo(r.base, r.form)) out.push({ src: 'conj', ref: r })
    } else if (r.src === 'word') {
      if (!r.es) { out.push({ src: 'loose', ref: r }); continue }
      const kind = kindOf(r.jp)
      const same = kind ? VOCAB.filter((v) => v.cat !== 'expresiones' && kindOf(v.jp) === kind) : VOCAB.filter((v) => !kindOf(v.jp) && v.jp.length < 20)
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

const gGrammar: Record<string, Gen> = {
  blank(u: Unit & { src: 'grammar' }) {
    const { item, sub } = u
    const ans = blankOf(item.jp)
    if (!ans || !item.blank?.length) return null
    const opts: ChoiceOption[] = shuffle([
      { text: ans, lang: 'ja', correct: true },
      ...item.blank.slice(0, 3).map((d) => ({ text: d.t, lang: 'ja' as const, correct: false, why: d.why })),
    ])
    return {
      kind: 'choice', label: 'Completa la frase', prompt: item.jp, promptLang: 'ja', context: item.es, options: opts,
      explanation: `La frase correcta es «${fillBlank(item.jp, ans)}» (${item.es}). Repasa: ${sub.title}.`,
      refs: [{ src: 'grammar', id: item.id }],
    }
  },
  esToJp(u: Unit & { src: 'grammar' }) {
    const { item, pool, sub } = u
    let wrong: ChoiceOption[] = (item.traps ?? []).map((t) => ({ text: t.jp, lang: 'ja' as const, correct: false, why: t.why }))
    if (wrong.length < 3)
      wrong = wrong.concat(
        shuffle(pool.filter((p) => p.id !== item.id && toPlain(p.jp) !== toPlain(item.jp)))
          .slice(0, 3 - wrong.length)
          .map((p) => ({ text: fillBlank(p.jp, blankOf(p.jp) ?? ''), lang: 'ja' as const, correct: false, why: `Esa frase significa «${p.es}».` })),
      )
    return {
      kind: 'choice', label: 'Elige la traducción correcta', prompt: item.es, promptLang: 'es',
      options: shuffle([{ text: fillBlank(item.jp, blankOf(item.jp) ?? ''), lang: 'ja', correct: true }, ...wrong.slice(0, 3)]),
      explanation: `«${item.es}» se dice «${fillBlank(item.jp, blankOf(item.jp) ?? '')}». Repasa: ${sub.title}.`,
      refs: [{ src: 'grammar', id: item.id }],
    }
  },
  jpToEs(u: Unit & { src: 'grammar' }) {
    const { item, pool, sub } = u
    let wrong: ChoiceOption[] = (item.esTraps ?? []).map((t) => ({ text: t.es, lang: 'es' as const, correct: false, why: t.why }))
    if (wrong.length < 3)
      wrong = wrong.concat(
        shuffle(pool.filter((p) => p.id !== item.id && p.es !== item.es))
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
  listen(u: Unit & { src: 'grammar' }) {
    const a = gGrammar.jpToEs(u)
    if (!a || a.kind !== 'choice') return null
    return { ...a, label: 'Escucha y elige lo que has oído', speak: a.prompt, hidePrompt: true }
  },
  write(u: Unit & { src: 'grammar' }) {
    const { item, sub } = u
    const ans = blankOf(item.jp)
    if (!ans || ans.length > 8) return null
    return {
      kind: 'write', label: 'Escribe la parte que falta (en kana)', prompt: item.jp, promptLang: 'ja', context: item.es,
      answerLang: 'ja', answers: [toKana(ans), toPlain(ans)], shown: ans,
      explanation: `Faltaba «${ans}»: «${fillBlank(item.jp, ans)}». Repasa: ${sub.title}.`,
      refs: [{ src: 'grammar', id: item.id }],
    }
  },
  pairs(u: Unit & { src: 'grammar' }) {
    const set = uniqBy(shuffle([u.item, ...u.pool.filter((p) => p.id !== u.item.id)]), (p) => p.es).slice(0, 4)
    if (set.length < 3) return null
    return {
      kind: 'pairs', label: 'Une cada frase con su traducción',
      pairs: set.map((p) => ({ left: fillBlank(p.jp, blankOf(p.jp) ?? ''), leftLang: 'ja' as const, right: p.es, rightLang: 'es' as const, ref: { src: 'grammar' as const, id: p.id }, note: `«${fillBlank(p.jp, blankOf(p.jp) ?? '')}» = «${p.es}»` })),
      explanation: 'Fíjate en las partículas y en la forma del verbo de cada frase.',
      refs: set.map((p) => ({ src: 'grammar' as const, id: p.id })),
    }
  },
}

function vocabDistractors(w: VocabWord, pool: VocabWord[], n = 3) {
  return shuffle(pool.filter((p) => p.id !== w.id && p.es !== w.es && toPlain(p.jp) !== toPlain(w.jp))).slice(0, n)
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

const gVocab: Record<string, Gen> = {
  jpToEs({ item, pool }: Unit & { src: 'vocab' }) {
    return {
      kind: 'choice', label: '¿Qué significa?', prompt: item.jp, promptLang: 'ja',
      options: shuffle([{ text: item.es, lang: 'es', correct: true }, ...vocabDistractors(item, pool).map((d) => ({ text: d.es, lang: 'es' as const, correct: false, why: vnote(d) }))]),
      explanation: vnote(item), refs: [vref(item)],
    }
  },
  esToJp({ item, pool }: Unit & { src: 'vocab' }) {
    return {
      kind: 'choice', label: '¿Cómo se dice en japonés?', prompt: item.es, promptLang: 'es',
      options: shuffle([{ text: item.jp, lang: 'ja', correct: true }, ...vocabDistractors(item, pool).map((d) => ({ text: d.jp, lang: 'ja' as const, correct: false, why: vnote(d) }))]),
      explanation: vnote(item), refs: [vref(item)],
    }
  },
  listen({ item, pool }: Unit & { src: 'vocab' }) {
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
  pairs({ item, pool }: Unit & { src: 'vocab' }) {
    const set = [item, ...vocabDistractors(item, pool, 4)]
    const flip = Math.random() < 0.5
    return {
      kind: 'pairs', label: 'Une las parejas',
      pairs: set.map((w) => flip
        ? { left: w.es, leftLang: 'es' as const, right: w.jp, rightLang: 'ja' as const, ref: vref(w), note: vnote(w) }
        : { left: w.jp, leftLang: 'ja' as const, right: w.es, rightLang: 'es' as const, ref: vref(w), note: vnote(w) }),
      explanation: 'Repasa las parejas que has fallado.', refs: set.map(vref),
    }
  },
}

const kref = (k: KanaChar): ItemRef => ({ src: 'kana', id: k.k })
function kanaDistractors(k: KanaChar, pool: KanaChar[], n = 3) {
  const look = (LOOKALIKES[k.k] ?? []).map((c) => KANA_BY_ID.get(c)).filter((x): x is KanaChar => !!x && x.r !== k.r)
  const r0 = (x: KanaChar) => x.r.split('/')[0]
  const rest = shuffle(pool.filter((p) => p.k !== k.k && r0(p) !== r0(k) && !look.includes(p)))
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

const jref = (k: KanjiChar): ItemRef => ({ src: 'kanji', id: k.k })
const jnote = (k: KanjiChar) => `«${k.k}» significa «${k.es}» (on: ${k.on || '—'}; kun: ${k.kun || '—'}).`
function kanjiDistractors(k: KanjiChar, pool: KanjiChar[], n = 3) {
  const same = shuffle(pool.filter((p) => p.k !== k.k && p.group === k.group))
  const rest = shuffle(pool.filter((p) => p.k !== k.k && p.group !== k.group))
  return [...same, ...rest].slice(0, n)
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
    const others = kanjiDistractors(item, pool, 6).flatMap((d) => d.ex).filter((e) => toKana(e.jp) !== toKana(ex.jp))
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
    const others = kanjiDistractors(item, pool, 6).map((d) => ({ d, e: pick(d.ex) })).filter((o) => toKana(o.e.jp) !== toKana(ex.jp))
    return {
      kind: 'choice', label: 'Escucha y elige la palabra', prompt: ex.jp, promptLang: 'ja', speak: ex.jp, hidePrompt: true,
      options: shuffle([{ text: toPlain(ex.jp), lang: 'es', correct: true }, ...others.slice(0, 3).map((o) => ({ text: toPlain(o.e.jp), lang: 'es' as const, correct: false, why: `«${toPlain(o.e.jp)}» se lee «${toKana(o.e.jp)}» (${o.e.es}).` }))]),
      explanation: `Se oía «${toKana(ex.jp)}», que se escribe «${toPlain(ex.jp)}» (${ex.es}).`, refs: [jref(item)],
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
}

/* ---------- formas conjugadas marcadas ---------- */
const cnote = (r: ConjRef, jp: string, form = r.form) => `«${jp}» es la ${formTitle(form)} de «${r.base}» (${r.es}): ${FORM_BY_ID.get(form)?.es}.`
/** Otras formas de la misma palabra que se escriben distinto. */
function otherForms(r: ConjRef, model: string, n = 3) {
  const all = uniqBy(conjugate(r.base).filter((f) => f.id !== r.form && f.jp !== model), (f) => f.id)
  return uniqBy(shuffle(all), (f) => f.jp).slice(0, n)
}
const gConj: Record<string, Gen> = {
  form({ ref: r }: Unit & { src: 'conj' }) {
    const model = conjugateTo(r.base, r.form)!
    return {
      kind: 'choice', label: `Elige la ${formTitle(r.form)}`, prompt: r.base, promptLang: 'ja', context: r.es,
      options: shuffle([{ text: model, lang: 'ja', correct: true }, ...otherForms(r, model).map((f) => ({ text: f.jp, lang: 'ja' as const, correct: false, why: cnote(r, f.jp, f.id) }))]),
      explanation: cnote(r, model), refs: [r],
    }
  },
  name({ ref: r }: Unit & { src: 'conj' }) {
    const model = conjugateTo(r.base, r.form)!
    return {
      kind: 'choice', label: '¿Qué forma es?', prompt: model, promptLang: 'ja', context: `Viene de ${toPlain(r.base)} (${r.es})`,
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
      explanation: cnote(r, model), refs: [r],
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

const GENS = { grammar: gGrammar, vocab: gVocab, kana: gKana, kanji: gKanji, conj: gConj, loose: gLoose }
/** Generador sin audio que sustituye a cada listening */
const ALT: Record<Unit['src'], string> = { grammar: 'jpToEs', vocab: 'jpToEs', kana: 'read', kanji: 'meaning', conj: 'form', loose: 'gap' }

/** Crea un test de `n` actividades variadas a partir de las unidades. */
export function buildTest(units: Unit[], n = 10): Activity[] {
  if (!units.length) return []
  const out: Activity[] = []
  let order = shuffle(units)
  let pairsCount = 0
  let lastKind = ''
  let guard = 0
  while (out.length < n && guard++ < n * 20) {
    if (!order.length) order = shuffle(units)
    const u = order.pop()!
    const gens = GENS[u.src] as Record<string, Gen>
    const names = shuffle(Object.keys(gens)).filter((g) => !(g === 'pairs' && pairsCount >= 2) && g !== lastKind)
    for (const g of names) {
      const a = gens[g](u)
      if (a && a.kind === 'choice' && a.speak) a.alt = gens[ALT[u.src]](u) ?? undefined
      if (a) {
        out.push(a)
        lastKind = g
        if (g === 'pairs') pairsCount++
        break
      }
    }
  }
  return out
}

export const vocabByCats = (cats: string[]) => VOCAB.filter((v) => cats.includes(v.cat))
export { VOCAB_CATS }

/** Examen de nivel: 30 actividades mezclando gramática de todos los temas y vocabulario. */
export function buildExam(level: 'N5' | 'N4', n = 30): Activity[] {
  const subs = TOPICS.filter((t) => t.level === level).flatMap((t) => t.subtopics).filter((s) => s.items.length)
  const g = buildTest(grammarUnits(subs), Math.round(n * 0.7))
  const v = buildTest(vocabUnits(VOCAB), n - g.length)
  return shuffle([...g, ...v])
}
