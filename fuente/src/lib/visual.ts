// Actividades con ilustraciones: historietas, secuencias y palabras o kanji con viñeta.
import { CHAINS, KANJI_CONFLICTS, KANJI_GAPS, KANJI_PICS, PLACE_STORIES, SCENES, STORIES, TEXTS, WORD_CONFLICTS, WORD_PICS, type Phrase, type Scene, type Story } from '../data/scenes'
import { VOCAB } from '../data/vocab'
import { conflictsIn, homeOf } from '../data/games'
import { describeGame, gamePics, gameById, sortGame } from './games'
import { toKana, toPlain } from './furigana'
import { mangaSrc } from './mangas'
import { pick, pickFresh, random, shuffle } from './random'
import { tokenize } from './words'
import type { Activity, Focus, ItemRef, KanjiChar, VocabWord } from './types'

const SCENE_BY_ID = new Map(SCENES.map((s) => [s.id, s]))
const sref = (id: string): ItemRef => ({ src: 'scene', id })
const join = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(' ')

/** ます en los primeros temas y 〜て います a partir de la forma て (tema 11) */
type Form = 'masu' | 'teiru'
const say = (p: Phrase, f: Form) => join(p.o, f === 'masu' ? `${p.m}ます` : `${p.t} います`)
const sayEs = (p: Phrase, f: Form) => (f === 'masu' ? p.es : p.ger)
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

// ---------- ¿Qué está ocurriendo? ----------
function sceneAct(s: Scene, form: Form, write: boolean): Activity {
  const q = form === 'masu' ? 'クコさんは 何{なに}を しますか。' : 'クコさんは 何{なに}を して いますか。'
  const right = say(s, form)
  const explanation = `«${right}。» = «${cap(sayEs(s, form))}».`
  const means = [{ jp: `${right}。`, es: cap(sayEs(s, form)) }]
  if (write) {
    const ends = form === 'masu' ? [`${s.m}ます`] : [`${s.t}います`, `${s.t}ます`]
    const obj = s.o ? toKana(s.o) : ''
    // También vale solo la última parte del complemento: «ボールを あげて います»
    const objs = [...new Set(['', obj, obj.split(' ').slice(-1)[0]])]
    return {
      kind: 'write', label: 'Mira la viñeta y escribe qué está ocurriendo', images: [s.id], prompt: q, promptLang: 'ja',
      context: form === 'masu' ? `Pista: ${s.es}` : `Pista: ${s.o ? s.o.replace(/[をにでへ]$/, '') + ' · ' : ''}${s.m}ます`,
      answerLang: 'ja', answers: ends.flatMap((e) => objs.flatMap((o) => [`${o}${toKana(e)}`, `クコさんは${o}${toKana(e)}`])),
      shown: `${right}。`, explanation, means, refs: [sref(s.id)],
    }
  }
  const others = shuffle(SCENES.filter((x) => x.id !== s.id && (!s.g || x.g !== s.g) && x.m !== s.near.m)).slice(0, 2)
  return {
    kind: 'choice', label: '¿Qué está ocurriendo?', images: [s.id], prompt: q, promptLang: 'ja',
    options: shuffle([
      { text: `${right}。`, lang: 'ja' as const, correct: true },
      ...[s.near, ...others].map((x) => ({ text: `${say(x, form)}。`, lang: 'ja' as const, correct: false, why: `«${say(x, form)}» significa «${sayEs(x, form)}».` })),
    ]),
    explanation, means, refs: [sref(s.id)],
  }
}

/** Con dos o tres preguntas, se hacen todas, en forma de chat. Las de posiciones van de una en una: cada pregunta es otro ejercicio */
const inChat = (st: Story) => st.questions.length > 1 && !PLACE_STORIES.includes(st)
const CHAT_MAX = 3
function comicAct(st: Story): Activity {
  const asks = st.questions.slice(0, CHAT_MAX)
  return {
    kind: 'comic', label: `${st.title}: mira la historieta y responde`, story: st.id, images: st.panels,
    steps: asks.map((q) => ({ to: 0, q: q.q, es: q.qEs, focus: q.focus, why: '', options: shuffle([{ text: q.a, es: q.aEs, correct: true }, ...q.wrong.map((w) => ({ text: w.jp, why: w.why, correct: false }))]) })),
    explanation: asks.map((q) => `«${q.a}» = «${q.aEs}»`).join(' '), refs: [sref(st.id)],
  }
}
function storyAct(st: Story, write: boolean): Activity {
  if (inChat(st)) return comicAct(st)
  const pool = write ? st.questions.filter((q) => q.write) : st.questions
  const from = pool.length ? pool : st.questions
  const q = pickFresh('story-' + st.id, [from], (x) => x.q, from.length - 1)!
  const explanation = `«${q.q}» = «${q.qEs}» → «${q.a}» = «${q.aEs}»`
  const means = [{ jp: q.q, es: q.qEs }, { jp: q.a, es: q.aEs }]
  const base = { images: st.panels, focus: st.panels.length > 1 ? q.focus : undefined, prompt: q.q, promptLang: 'ja' as const, explanation, means, refs: [sref(st.id)] }
  if (write && q.write)
    return { kind: 'write', label: `${st.title}: responde en japonés`, ...base, context: `Pista: ${q.write.hint}`, answerLang: 'ja', answers: q.write.answers, shown: q.a }
  return {
    kind: 'choice', label: st.label ?? `${st.title}: mira la historieta y responde`, ...base,
    options: shuffle([{ text: q.a, lang: 'ja' as const, correct: true }, ...q.wrong.map((w) => ({ text: w.jp, lang: 'ja' as const, correct: false, why: w.why }))]),
  }
}

// ---------- Ordenar la secuencia ----------
/** Solo las 4 viñetas del texto: es el máximo por ejercicio y no sobra ninguna. */
function orderAct(id: string, jp: string, es: string, steps: string[]): Activity {
  return {
    kind: 'sequence', label: 'Lee el texto y pon las viñetas en orden', prompt: jp, es, steps, images: shuffle(steps),
    explanation: es, means: [{ es }], refs: [sref(id)],
  }
}
function chainAct(c: (typeof CHAINS)[number], form: 'masu' | 'te', from = Math.floor(random() * (c.steps.length - 3))): Activity {
  const n = 4
  const steps = c.steps.slice(from, from + n)
  const ph = steps.map((id) => SCENE_BY_ID.get(id)!)
  const last = (p: Phrase) => join(p.o, `${p.m}ました。`)
  const jp = form === 'masu'
    ? `${c.when}、クコさんは ${ph.map(last).join('')}`
    : `${c.when}、クコさんは ${join(ph[0].o, ph[0].t)}、${last(ph[1])}${join(ph[2].o, ph[2].t)}、${last(ph[3])}`
  const es = `${c.whenEs}, Cuco: ${ph.map((p, i) => `${i + 1}) ${p.es}`).join('; ')}.`
  return orderAct(c.id, jp, es, steps)
}

// ---------- Selección por tema ----------
const topicOf = (sub: string) => +sub.slice(1, 3)
/** Actividad ilustrada que encaja con los subtemas del test, o null si todavía no toca. */
function forSubs(subs: string[], kind: 'story' | 'order', used: Set<string>): Activity | null {
  const top = Math.max(...subs.map(topicOf))
  const has = (list: string[]) => list.some((x) => subs.includes(x))
  const free = <T extends { id: string }>(l: T[]) => l.filter((x) => !used.has(x.id))
  if (kind === 'story') {
    const st = free(STORIES.filter((x) => has(x.subs)))
    if (st.length) { const x = pick(st); used.add(x.id); return storyAct(x, random() < 0.4) }
    const masu = subs.includes('t04s2') || subs.includes('t06s2'), te = subs.some((x) => ['t11s1', 't11s2', 't16s2'].includes(x))
    if (!masu && !te) return null
    const x = pick(free(SCENES)); used.add(x.id)
    return sceneAct(x, te ? 'teiru' : 'masu', random() < 0.4)
  }
  const tx = free(TEXTS.filter((x) => has(x.subs)))
  if (tx.length && (top > 11 || random() < 0.5)) { const x = pick(tx); used.add(x.id); return orderAct(x.id, x.jp, x.es, x.steps) }
  const te = subs.some((x) => ['t11s1', 't11s4'].includes(x))
  if (!te && !subs.some((x) => ['t06s2', 't10s4'].includes(x))) return null
  const x = pick(free(CHAINS)); used.add(x.id)
  return chainAct(x, te ? 'te' : 'masu')
}

// ---------- Para los tests mezclados: siempre una historieta y una secuencia ----------
/** ¿Sale en la viñeta alguna palabra del test? */
const sceneHits = (s: Scene, f: Focus) => f.words.has(`${s.m}ます`) || (!!s.o && s.o.split(' ').some((o) => f.words.has(o.replace(/[をにでへ]$/, ''))))
const textHits = (jp: string, f: Focus) => tokenize(jp).some((t) => t.entry && f.words.has(t.entry.jp))

/** Historieta o viñeta con pregunta: la del subtema, una con sus palabras o una de su nivel. `places`: también los dibujos de posiciones. */
export function storyFor(f: Focus, places = true): Activity | null {
  const form: Form = f.top >= 11 ? 'teiru' : 'masu'
  const all = places ? STORIES : STORIES.filter((x) => !PLACE_STORIES.includes(x))
  const level = all.filter((x) => x.subs.some((s) => topicOf(s) <= f.top))
  const write = f.top > 3 && random() < 0.3
  type Item = { id: string; make: () => Activity }
  const st = (l: Story[]) => l.map((x): Item => ({ id: x.id, make: () => storyAct(x, write) }))
  const sc = (l: Scene[]) => l.map((x): Item => ({ id: x.id, make: () => sceneAct(x, form, write) }))
  const hits = [...st(level.filter((x) => x.questions.some((q) => textHits(`${q.q}${q.a}`, f)))), ...sc(SCENES.filter((x) => sceneHits(x, f)))]
  return pickFresh('story', [st(all.filter((x) => x.subs.some((s) => f.subs.includes(s)))), hits, [...st(level), ...sc(SCENES)]], (x) => x.id, 8)?.make() ?? null
}

/** El tema 5 enseña las posiciones: sus tests llevan siempre un dibujo con varios elementos en el que hay que decir dónde está uno. */
export const teachesPlace = (f: Focus) => f.top === 5 && f.subs.includes('t05s2')
export const placeStory = (): Activity => storyAct(pickFresh('place', [PLACE_STORIES], (x) => x.id, PLACE_STORIES.length - 1)!, false)

/** Secuencia: un texto del subtema o un tramo de acciones, mejor si sale alguna palabra del test. */
export function sequenceFor(f: Focus): Activity | null {
  type Item = { id: string; hit: boolean; make: () => Activity }
  const tx = (l: typeof TEXTS) => l.map((x): Item => ({ id: x.id, hit: textHits(x.jp, f), make: () => orderAct(x.id, x.jp, x.es, x.steps) }))
  const chains = CHAINS.flatMap((c) => c.steps.slice(3).map((_, from): Item => ({
    id: `${c.id}-${from}`, hit: c.steps.slice(from, from + 4).some((s) => sceneHits(SCENE_BY_ID.get(s)!, f)), make: () => chainAct(c, f.top >= 11 ? 'te' : 'masu', from),
  })))
  const level = [...chains, ...tx(TEXTS.filter((x) => x.subs.some((s) => topicOf(s) <= f.top)))]
  return pickFresh('sequence', [tx(TEXTS.filter((x) => x.subs.some((s) => f.subs.includes(s)))), level.filter((x) => x.hit), level], (x) => x.id, 8)?.make() ?? null
}

/** Cambia hasta dos actividades de un test de gramática por otras ilustradas del mismo tema. */
export function addVisuals(acts: Activity[], subs: string[], isNew: (a: Activity) => boolean): Activity[] {
  if (acts.length < 5 || !subs.length) return acts
  const out = [...acts]
  const used = new Set<string>()
  const slots = shuffle(out.map((_, i) => i).slice(1)).slice(0, 2)
  ;(['story', 'order'] as const).forEach((k, i) => { const a = forSubs(subs, k, used); if (a && isNew(a)) out[slots[i]] = a })
  return out
}

/** Actividad de repaso a partir de una viñeta, historieta o secuencia fallada. */
export function sceneById(id: string): Activity | null {
  const game = gameById(id)
  if (game) return game
  const s = SCENE_BY_ID.get(id)
  if (s) return sceneAct(s, 'teiru', random() < 0.4)
  const st = STORIES.find((x) => x.id === id)
  if (st) return storyAct(st, random() < 0.4)
  const c = CHAINS.find((x) => x.id === id)
  if (c) return chainAct(c, random() < 0.5 ? 'te' : 'masu')
  const t = TEXTS.find((x) => x.id === id)
  return t ? orderAct(t.id, t.jp, t.es, t.steps) : null
}
export function describeScene(id: string): { jp: string; es: string } {
  const game = describeGame(id)
  if (game) return game
  const s = SCENE_BY_ID.get(id)
  if (s) return { jp: say(s, 'teiru'), es: cap(s.ger) }
  const st = STORIES.find((x) => x.id === id)
  if (st) return { jp: st.questions[0].a, es: `Historieta: ${st.title}` }
  const c = CHAINS.find((x) => x.id === id)
  if (c) return { jp: `${c.when}、クコさんは…`, es: `Secuencia: ${c.whenEs.toLowerCase()}` }
  const t = TEXTS.find((x) => x.id === id)
  return { jp: t ? t.jp.split('。')[0] + '。' : id, es: 'Secuencia' }
}

// ---------- Palabras y kanji ----------
type Pic = { key: string; text: string; img: string; ref: ItemRef; note: string; group: string; es: string }
/** Significado corto, para ponerlo debajo de una viñeta: «(mi) padre» → padre */
export const shortEs = (es: string) => es.replace(/\([^)]*\)/g, '').split(/[,;]/)[0].trim()
const meansOf = (x: Pic) => ({ jp: x.text, es: x.es })
const clash = (sets: string[][], a: string, b: string) => sets.some((s) => s.includes(a) && s.includes(b))

/** Elige `n` compañeros con ilustración que no se puedan confundir ni con la palabra ni entre ellos. */
function mates(me: Pic, all: Pic[], sets: string[][], n: number): Pic[] {
  const out: Pic[] = []
  const rest = all.filter((x) => x.key !== me.key)
  for (const x of [...shuffle(rest.filter((r) => r.group === me.group)), ...shuffle(rest.filter((r) => r.group !== me.group))]) {
    if (out.length === n) break
    if ([me, ...out].every((o) => o.key !== x.key && o.img !== x.img && shortEs(o.es) !== shortEs(x.es) && !clash(sets, o.key, x.key))) out.push(x)
  }
  return out
}

/** Palabra o kanji arriba, y debajo cuatro cards con su ilustración y su nombre en español */
export const PICK_PIC = 'Selecciona la imagen correcta'
function picActs(me: Pic, all: Pic[], sets: string[][], cardLang: 'ja' | 'romaji', what: string): Record<string, () => Activity | null> {
  return {
    picToWord() {
      const m = mates(me, all, sets, 3)
      return m.length < 3 ? null : {
        kind: 'choice', label: `¿Qué ${what} es?`, images: [me.img], prompt: '', promptLang: 'es', hidePrompt: true,
        options: shuffle([{ text: me.text, lang: cardLang, correct: true }, ...m.map((x) => ({ text: x.text, lang: cardLang, correct: false, why: x.note }))]),
        explanation: me.note, means: [meansOf(me)], refs: [me.ref],
      }
    },
    wordToPic() {
      const m = mates(me, all, sets, 3)
      return m.length < 3 ? null : {
        kind: 'choice', label: PICK_PIC, prompt: me.text, promptLang: cardLang,
        options: shuffle([me, ...m].map((x) => ({ text: x.text, lang: cardLang, img: x.img, caption: shortEs(x.es), correct: x === me, why: x === me ? undefined : x.note }))),
        explanation: me.note, refs: [me.ref],
      }
    },
    /** Lo mismo de oído y sin el nombre en español: lo dice el dibujo */
    picHear() {
      const a = this.wordToPic()
      if (a?.kind !== 'choice') return null
      return { ...a, label: 'Escucha y elige la imagen', speak: a.prompt, hidePrompt: true, options: a.options.map((o) => ({ ...o, caption: undefined })), means: [meansOf(me)], alt: a }
    },
    picMatch() {
      const m = mates(me, all, sets, 4)
      if (m.length < 4) return null
      const items = shuffle([me, m[0], m[1]])
      return {
        kind: 'match', label: `Mira las viñetas y elige ${what === 'kanji' ? 'el kanji' : 'la palabra'} de cada una`,
        items: items.map((x) => ({ img: x.img, answer: x.text, ref: x.ref, note: x.note })),
        cards: shuffle([me, ...m].map((x) => x.text)), cardLang, explanation: '', means: items.map(meansOf), refs: items.map((x) => x.ref),
      }
    },
    /** Minijuego: llevar a su sitio los dibujos de una o dos palabras */
    picDrag() {
      const home = homeOf(me.key, [me.img])
      // Todas las piezas, del mismo sitio: así no delata la respuesta
      const m = home ? mates(me, all.filter((x) => homeOf(x.key, [x.img])?.box === home.box), conflictsIn(home.box, sets), 4) : [], mine = m.length > 2 ? [me, m[0]] : [me]
      return !home || m.length < 2 ? null : sortGame(home.box, mine, [me, ...m], cardLang, { means: mine.map(meansOf), refs: mine.map((x) => x.ref) })
    },
    picOrder() {
      const m = mates(me, all, sets, 3)
      if (m.length < 3) return null
      const list = shuffle([me, ...m])
      return {
        kind: 'sequence', label: `Lee ${what === 'kanji' ? 'los kanji' : 'las palabras'} y pon las ilustraciones en orden`, list: list.map((x) => x.text), prompt: list.map((x) => x.text).join('、'), es: '',
        steps: list.map((x) => x.img), images: shuffle(list.map((x) => x.img)), explanation: list.map((x) => x.note).join(' '), means: list.map(meansOf), refs: list.map((x) => x.ref),
      }
    },
  }
}

/** Generadores visuales de una palabra; vacío si no tiene ilustración. */
export function wordVisuals(word: VocabWord, all: VocabWord[], ref: (w: VocabWord) => ItemRef, note: (w: VocabWord) => string) {
  const toPic = (w: VocabWord): Pic | null => {
    const key = toPlain(w.jp), imgs = WORD_PICS[key]
    return imgs ? { key, text: w.jp, img: pick(imgs), ref: ref(w), note: note(w), group: w.cat, es: w.es } : null
  }
  const me = toPic(word)
  if (!me) return null
  return { me, acts: picActs(me, all.map(toPic).filter((x): x is Pic => !!x), WORD_CONFLICTS, 'ja', 'palabra') }
}
export function kanjiVisuals(k: KanjiChar, all: KanjiChar[], ref: (k: KanjiChar) => ItemRef, note: (k: KanjiChar) => string) {
  const toPic = (x: KanjiChar): Pic | null => {
    const imgs = KANJI_PICS[x.k]
    return imgs ? { key: x.k, text: x.k, img: pick(imgs), ref: ref(x), note: note(x), group: x.group, es: x.es } : null
  }
  const me = toPic(k)
  return me ? picActs(me, all.map(toPic).filter((x): x is Pic => !!x), KANJI_CONFLICTS, 'romaji', 'kanji') : null
}
/** Ilustración con una frase a la que le falta su kanji */
export function kanjiGap(k: KanjiChar, all: KanjiChar[], ref: (k: KanjiChar) => ItemRef, note: (k: KanjiChar) => string): Activity | null {
  const g = shuffle(KANJI_GAPS.filter((x) => x.k === k.k))[0]
  if (!g) return null
  const free = shuffle(all.filter((x) => x.k !== k.k && !g.jp.includes(x.k) && KANJI_PICS[x.k] && !clash(KANJI_CONFLICTS, x.k, k.k)))
  const wrong = [...free.filter((x) => x.group === k.group), ...free.filter((x) => x.group !== k.group)].slice(0, 3)
  return {
    kind: 'choice', label: 'Mira la ilustración y elige el kanji que falta', images: [g.pic], prompt: g.jp, promptLang: 'ja', muted: true, hint: g.es,
    options: shuffle([k, ...wrong].map((x) => ({ text: x.k, lang: 'romaji' as const, correct: x === k, why: x === k ? undefined : note(x) }))),
    explanation: `«${g.jp.replace(/[\[\]]/g, '')}» = «${g.es}» ${note(k)}`, refs: [ref(k)],
  }
}
/** ¿Cuenta para la mitad con imagen de cada test? Lleva alguna ilustración o viñeta y no es un minijuego: esos van aparte. El karaoke se escucha con el dibujo de la canción en la cabecera. */
export const isIllustrated = (a: Activity) =>
  a.kind === 'match' || a.kind === 'sequence' || a.kind === 'talk' || a.kind === 'manga' || a.kind === 'comic' || (a.kind === 'song' && a.listenFirst) || ((a.kind === 'write' || a.kind === 'order') && !!a.images) || (a.kind === 'choice' && !!(a.images || a.panel || a.options.some((o) => o.img)))
/** Ilustradas que lleva todo test: la mitad, contando los letreros (lib/signs.ts) y sin contar el minijuego. En el Test JLPT, una de cada tres, y las reparte PIC_PLAN (data/jlpt/pics.ts). */
export const minPics = (n: number) => Math.ceil(n * 0.5)
/** Viñetas que se ven en una actividad, con las de las opciones */
export const picturesOf = (a: Activity): string[] => [...new Set([
  ...('images' in a && a.images ? a.images : []), ...(a.kind === 'game' ? gamePics(a) : []), ...(a.kind === 'match' ? a.items.map((x) => x.img) : []), ...(a.kind === 'talk' ? [a.pic, ...a.steps.flatMap((s) => s.options.map((o) => o.img))] : []), ...(a.kind === 'manga' ? [mangaSrc(a.manga)] : []), ...(a.kind === 'choice' ? [a.panel?.src, ...a.options.map((o) => o.img)] : []),
].filter((x): x is string => !!x))]
/** Con esta palabra sale siempre el minijuego de llevar cosas a su sitio */
export const hasHome = (plain: string) => !!WORD_PICS[plain]?.every((img) => homeOf(plain, [img]))
/** Minijuego de llevar a su sitio el dibujo de una palabra del vocabulario (hasHome), escrita sin lecturas, y el de otra: para la misión y el karaoke */
export function pickPicture(plain: string): Activity {
  const w = VOCAB.find((x) => toPlain(x.jp) === plain)
  const a = w && wordVisuals(w, VOCAB, (x) => ({ src: 'vocab', id: x.id }), (x) => `«${x.jp}» significa «${x.es}».`)?.acts.picDrag()
  if (!a) throw new Error(`Sin ilustración: ${plain}`)
  return a
}
export const hasPic = (w: VocabWord) => !!WORD_PICS[toPlain(w.jp)]
