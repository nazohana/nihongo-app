/** Lo que practica cada ficha de teoría: las dos preguntas que van detrás de ella, en los tests y en «En ruta», son justo de lo que acaba de explicar. Cada ficha dice con qué se practica en content/teoria.txt */
import { KANA } from '../data/kana'
import { knownAt } from '../data/kanaRoute'
import { KANJI } from '../data/kanji'
import { TOPICS, topicsOf } from '../data/topics'
import { TRAVEL } from '../data/topics/t00'
import { VOCAB } from '../data/vocab'
import { Asked, drawOne, kanaUnits, kanjiUnits, PIC_KINDS, vocabUnits, type Unit } from './engine'
import { toPlain } from './furigana'
import { onlyWith } from './kanaWords'
import { conjTargets } from './practice'
import { shuffle } from './random'
import { isSign, SIGN_KINDS } from './signs'
import { getState } from './store'
import type { Theory } from './theory'
import { isTorii, toriiTopics } from './torii'
import type { Activity, GrammarItem, Topic, VocabWord } from './types'
import { isIllustrated } from './visual'

/** Cuántas van detrás de cada ficha */
export const DRILLS = 2

interface Use { re: RegExp; cats?: string[] }
interface Spec { jp: RegExp[]; words: Use[]; letters: RegExp[]; forms: string[] }
const specs = new Map<string, Spec>()
/** «>» y, separado por espacios: lo que lleva la frase, v: la palabra (v@casa: de esa categoría), l: la letra o f: la forma del verbo. «/» hace de «o» */
function specOf({ id, drill }: Theory): Spec {
  let s = specs.get(id)
  if (s) return s
  specs.set(id, s = { jp: [], words: [], letters: [], forms: [] })
  for (const x of drill?.replaceAll('/', '|').split(' ').filter(Boolean) ?? []) {
    const [, kind, cats, text] = /^(?:([vlf])(?:@([\w,]+))?:)?(.*)$/.exec(x)!
    if (kind === 'f') s.forms.push(...text.split(','))
    else if (kind === 'v') s.words.push({ re: new RegExp(text), cats: cats?.split(',') })
    else (kind === 'l' ? s.letters : s.jp).push(new RegExp(text))
  }
  return s
}

/** De qué temas pueden ser las frases en un test: del suyo y de los anteriores, para no sacar lo que aún no se ha visto */
function topicsIn(scope: string): Topic[] {
  const own = /^t\d\d/.exec(scope)?.[0]
  if (own) return own === TRAVEL ? TOPICS.filter((t) => t.id === own) : TOPICS.filter((t) => t.id !== TRAVEL && t.id <= own)
  if (isTorii(scope)) return toriiTopics(scope)
  return scope === 'exam-N4' || (getState().unlocked.N4 && scope !== 'exam-N5') ? [...topicsOf('N5'), ...topicsOf('N4')] : topicsOf('N5')
}
const isN4 = (t: Topic) => t.level === 'N4'

/** Dónde está en la frase lo que explica la ficha, y si es lo que va entre corchetes: entonces también vale completarla */
function inItem(s: Spec, it: GrammarItem): 'gap' | 'whole' | undefined {
  const raw = toPlain(it.jp).replace(/\s/g, ''), from = raw.indexOf('['), to = raw.indexOf(']') - 1, text = raw.replace(/[[\]]/g, '')
  const hits = s.jp.flatMap((re) => { const m = re.exec(text); return m ? [[m.index, m.index + m[0].length]] : [] })
  return !hits.length ? undefined : from >= 0 && hits.some(([a, b]) => a < to && b > from) ? 'gap' : 'whole'
}
const wordFits = (s: Spec, w: VocabWord) => s.words.some(({ re, cats }) => (!cats || cats.includes(w.cat)) && re.test(toPlain(w.jp).replace(/\s/g, '')))
const letterFits = (note: Theory, s: Spec, k: string) => !!note.letters?.some((x) => x.k === k) || s.letters.some((re) => re.test(k))

/** Las que preguntan por el hueco de la frase y las que preguntan por la frase entera. Las demás, como elegir el dibujo de algo que se nombra en ella, no valen. En las de conjugar, las respuestas falsas solo cambian el verbo: si no es lo que se explica, solo ordenarla */
const GAPS = ['blank', 'write', 'picBlank', 'picWrite']
const ORDER = ['order', 'picSort']
const SENTENCE = ['order', 'esToJp', 'jpToEs', 'listen', 'picTranslate', 'picSort', 'picSay', 'toPic', 'say']
/** Varias palabras a la vez, o un cartel entero: no practican una en concreto */
const MANY = ['pairs', 'picMatch', 'picOrder', 'picList', ...SIGN_KINDS]

/** Las que no caben en un reel */
const TYPED = ['order', 'write', 'picSort', 'picWrite', 'writeJa', 'writeEs', 'picSpell']

interface Pool { units: Unit[]; kinds?: string[] }
/** Con qué se practica, de lo más cercano a lo demás */
function poolsOf(note: Theory, scope: string): Pool[] {
  const s = specOf(note), script = /^k\d/.test(scope), known = script ? knownAt(scope) : undefined
  const letters: Unit[] = [...kanaUnits(KANA.filter((k) => letterFits(note, s, k.k) && (!known || known.has(k.k)))), ...kanjiUnits(KANJI.filter((k) => !script && letterFits(note, s, k.k)))]
  if (script) return [{ units: letters }]
  const topics = topicsIn(scope), n4 = topics.some(isN4)
  const three = (): Pool[] => [[...GAPS, ...SENTENCE], SENTENCE, ORDER].map((kinds) => ({ units: [], kinds })), near = three(), far = three()
  for (const t of topics) for (const sub of t.subtopics) for (const item of sub.items) {
    const fit = !item.jp.includes('→') && inItem(s, item)
    if (fit) (note.tags.includes(sub.id) ? near : far)[fit === 'gap' ? 0 : item.clue ? 2 : 1].units.push({ src: 'grammar', item, pool: sub.items.length >= 4 ? sub.items : t.subtopics.flatMap((x) => x.items), sub })
  }
  // De una lección de gramática, sus formas; las demás solo si no hay
  const forms: Unit[] = s.forms.length ? topics.flatMap((t) => t.subtopics).filter((x) => note.tags.includes(x.id) || !note.tags.some((y) => /^t\d\ds/.test(y))).flatMap((x) => {
    const all = conjTargets(x.id).filter((c) => s.forms.includes(c.form))
    return shuffle(all).slice(0, 10).map((c): Unit => ({ src: 'conj', ref: { src: 'conj', id: c.id, base: c.base, es: c.es, form: c.form }, pool: all.filter((y) => y.form === c.form) }))
  }) : []
  const words: Pool = { units: vocabUnits(VOCAB.filter((w) => (n4 || w.src !== 'N4') && wordFits(s, w))) }, signs: Pool = { units: letters }, conj: Pool = { units: forms }
  return (/^t\d\ds/.test(note.tags[0]) ? [near[0], conj, near[1], near[2], words, ...far, signs] : [words, signs, ...near, conj, ...far]).filter((p) => p.units.length)
}

/** ¿Esta pregunta, ya hecha, practica lo que explica la ficha? */
export function drills(note: Theory, a: Activity, scope: string): boolean {
  // En un minijuego se llevan varias cosas a su sitio: vale con que una lo sea
  if (a.kind === 'game' && a.refs.length > 1) return a.refs.some((r) => drills(note, { ...a, refs: [r] }, scope))
  if (a.refs.length !== 1 || !['choice', 'write', 'order', 'pairs', 'game'].includes(a.kind)) return false
  const [r] = a.refs, s = specOf(note)
  if (r.src === 'conj') return s.forms.includes(r.form)
  if (r.src === 'kana' || r.src === 'kanji') return !isSign(a) && letterFits(note, s, r.id)
  if (/^k\d/.test(scope)) return false
  if (r.src === 'vocab') return VOCAB.some((w) => w.id === r.id && wordFits(s, w))
  if (r.src !== 'grammar') return false
  const item = TOPICS.flatMap((t) => t.subtopics).flatMap((x) => x.items).find((x) => x.id === r.id), fit = item && !item.jp.includes('→') && inItem(s, item)
  // Elegir el dibujo de algo que sale en la frase, o llenar un hueco que no es el suyo, no lo practica
  if (a.kind === 'order') return !!fit
  const other = a.kind === 'choice' && a.options.some((o) => o.img) && a.label !== '¿Cuándo se dice?'
  return fit === 'gap' ? !other : fit === 'whole' && a.kind === 'choice' && !other && !item!.clue && !a.prompt.includes('[')
}

/** Hace otra pregunta de lo que explica. Primero con frases y palabras que no hayan salido y, si no quedan, preguntando de otra forma. `pics`: mejor con dibujo. `ok`: si vale en un reel; sin él, es para un test */
export function makeDrill(note: Theory, scope: string, asked: Asked, pics = false, ok?: (a: Activity) => boolean): Activity | undefined {
  const pools = poolsOf(note, scope), known = /^k\d/.test(scope) ? knownAt(scope) : undefined
  const make = () => {
    for (const fresh of [true, false]) for (const only of pics ? [true, false] : [false]) for (const { units, kinds } of pools) {
      // Las que no valen quedan apuntadas en `asked`, así que no vuelven a salir
      for (let i = 0; i < TRIES; i++) {
        const a = drawOne(units, asked, () => (only ? (kinds ?? PIC_KINDS).filter((k) => PIC_KINDS.includes(k)) : kinds), ok ? [...MANY, ...TYPED] : MANY, fresh)
        if (!a) break
        if (drills(note, a, scope) && (!ok || ok(a))) return a
      }
    }
  }
  return known ? onlyWith(known, make) : make()
}
const TRIES = 8

/** Pone detrás de la ficha, en `at` y la siguiente, dos preguntas que la practican: las que ya lleve el test, cambiadas de sitio, o nuevas en lugar de otras tantas. `open`: las que se pueden mover. Nulo si no se puede: entonces toca otra ficha */
export function placeDrills(acts: Activity[], at: number, note: Theory, scope: string, open: (i: number) => boolean, swapOnly = false): Activity[] | null {
  const out = [...acts], asked = new Asked(), set = (i: number) => i >= at && i < at + DRILLS
  for (const a of out) asked.add(a)
  for (let to = at; to < at + DRILLS; to++) {
    if (!open(to)) return null
    const mine = (i: number) => open(i) && !(set(i) && i < to)
    const have = [to, ...out.keys()].find((i) => mine(i) && drills(note, out[i], scope))
    if (have !== undefined) { [out[to], out[have]] = [out[have], out[to]]; continue }
    if (swapOnly) return null
    // Se quita una corriente: ni las que se escuchan, ni los letreros, ni lo que solo sale una vez si hay algo repetido
    const free = [...out.keys()].filter((i) => mine(i) && ['choice', 'write', 'order', 'pairs', 'match'].includes(out[i].kind) && !isSign(out[i])), kinds = (i: number) => free.filter((k) => out[k].kind === out[i].kind).length
    const quiet = free.filter((i) => { const a = out[i]; return !(a.kind === 'choice' && a.speak) && (/^k\d|^(hira|kata|kanji)/.test(scope) || !['kana', 'kanji'].includes(a.refs[0]?.src)) })
    const gone = [...(quiet.length ? quiet : free)].sort((a, b) => +isIllustrated(out[a]) - +isIllustrated(out[b]) || kinds(b) - kinds(a))[0]
    const a = gone === undefined ? undefined : makeDrill(note, scope, asked, isIllustrated(out[gone]))
    if (!a) return null
    out[gone] = out[to]; out[to] = a
  }
  return out
}
