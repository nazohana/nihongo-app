/** Fichas de teoría (content/teoria.txt): un párrafo para leer entre las preguntas de los Reels y de los tests (components/Theory.tsx). No se responden, no dan experiencia ni cuentan para ningún progreso. Siempre tienen que ver con lo que se practica: sin ninguna que encaje, no sale */
import raw from '../../content/teoria.txt?raw'
import type { QuizSpec } from '../components/Quiz'
import { KANA } from '../data/kana'
import { groupsOf, KANA_TOPICS, kanaOf } from '../data/kanaRoute'
import { TOPICS, topicsOf } from '../data/topics'
import { TRAVEL } from '../data/topics/t00'
import { VOCAB_CATS } from '../data/vocab'
import { DRILLS, placeDrills } from './drills'
import { SUB_BY_ITEM, VOCAB_BY_ID } from './engine'
import { isLegend } from './legends'
import { lessonSection, sectionName } from './pillTests'
import { pick, shuffle } from './random'
import type { ReelFilter } from './reelFilters'
import { getState } from './store'
import { isTorii, toriiTopics } from './torii'
import type { Activity, Example, ItemRef, KanaChar } from './types'

/** `tags`: de qué es, y la primera decide su sección */
export interface Theory { id: string; tags: string[]; title: string; text: string; examples: Example[]; /** Las letras que se enseñan, para tocarlas y oírlas */ letters?: KanaChar[]; /** Con qué se practica (lib/drills.ts) */ drill?: string }

/** Una de cada tantas, contando la propia teoría. En los Reels, la primera sale antes */
export const THEORY_EVERY = 8, THEORY_FIRST = 4

let all: Theory[] | undefined
export function theories(): Theory[] {
  if (all) return all
  all = []
  let tags: string[] = []
  for (const line of raw.split('\n')) {
    if (!line.trim() || line.startsWith('//')) continue
    if (line[0] === '@') { tags = line.slice(1).trim().split(/\s+/); continue }
    const [title, text, ...rest] = line.split('|').map((x) => x.trim()), examples = rest.filter((x) => x[0] !== '>')
    all.push({ id: `${tags[0]}/${title}`, tags, title, text, drill: rest.find((x) => x[0] === '>')?.slice(1), examples: examples.map((x) => { const [jp, es] = x.split('='); return { jp, es } }) })
  }
  return all
}

const isN4 = (tag: string) => /^t(1[4-9]|2\d)/.test(tag)
/** Solo del N4: no sale a quien aún no lo ha abierto */
const onlyN4 = (t: Theory) => { const topics = t.tags.filter((x) => /^t\d\d/.test(x)); return topics.length > 0 && topics.every(isN4) }

const NAMES: Record<string, string> = { escucha: 'Escucha', historia: 'Historia y cultura', cultura: 'Cultura japonesa', cancion: 'Canciones', expresion: 'Expresiones', adjetivos: 'Adjetivos', verbos: 'Verbos', contadores: 'Contadores' }
/** Encima del título: que es teoría, para que se vea que no hay nada que hacer, y de qué. `zone`: en una carta de la Ruta, su zona */
export const theorySection = (t: Theory, zone?: string) => (zone ? `${zone} · Teoría` : `Teoría · ${sectionOf(t).split(' · ').pop()}`)
function sectionOf({ tags: [tag] }: Theory): string {
  if (tag.startsWith(TRAVEL)) return 'Frases para viajar'
  if (tag.startsWith('voc-')) return sectionName('Vocabulario', VOCAB_CATS.find((c) => c.id === tag.slice(4))?.title)
  const script = { hira: 'Hiragana', kata: 'Katakana', kanj: 'Kanji' }[tag.slice(0, 4)], sub = TOPICS.flatMap((t) => t.subtopics).find((s) => s.id === tag)
  return script ?? (sub ? lessonSection(sub) : NAMES[tag])
}

/** Las últimas que se han leído en este dispositivo, de la más antigua a la más nueva */
const KEY = 'nihongo-teoria'
const seen = (): string[] => { try { const x = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(x) ? x : [] } catch { return [] } }
export const markTheory = ({ id }: Theory) => { try { localStorage.setItem(KEY, JSON.stringify([...seen().filter((x) => x !== id), id])) } catch { /* sin espacio: puede repetirse */ } }
/** En qué orden probar: al azar, primero las que no se han leído y después las que hace más tiempo. Lista a lista, sin las que están en `used` */
function inOrder(tiers: Theory[][], used: Theory[]): Theory[] {
  const read = seen()
  return [...new Set(tiers.flatMap((t) => {
    const list = shuffle(t.filter((x) => !used.some((y) => y.id === x.id))), old = list.filter((x) => read.includes(x.id)).sort((a, b) => read.indexOf(a.id) - read.indexOf(b.id)), few = Math.ceil(list.length / 3)
    return [...list.filter((x) => !read.includes(x.id)), ...shuffle(old.slice(0, few)), ...old.slice(few)]
  }))]
}
const draw = (tiers: Theory[][], used: Theory[]): Theory | undefined => inOrder(tiers, used)[0]
const having = (ok: (tag: string) => boolean) => theories().filter((t) => t.tags.some(ok))

/** La de un filtro de «Libre» */
const ofFilter = (id: ReelFilter) => having(
  id === 'palabra' ? (t) => t.startsWith('voc-') : id === 'gramatica' ? (t) => /^t\d\ds/.test(t) && !t.startsWith(TRAVEL)
    : id === 'hira' || id === 'kata' || id === 'kanji' ? (t) => t.startsWith(id) : (t) => t === id)
/** Para «Libre»: de los filtros elegidos o, sin ninguno, de cualquier cosa */
export function theoryOf(picked: ReelFilter[], used: Theory[]): Theory | undefined {
  const open = (list: Theory[]) => (getState().unlocked.N4 ? list : list.filter((t) => !onlyN4(t)))
  return draw([open(picked.length ? ofFilter(pick(picked)) : theories())], used)
}
/** Letras que caben en una ficha */
const PER_NOTE = 18
const chunks = <T,>(list: T[], n: number) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, (i + 1) * n))
/** Las de una lección de las rutas 1 y 2: sus letras, con cómo se leen. Van antes de la primera pregunta. En el test de un alfabeto, ninguna: ahí ya se saben */
export function letterNotes(id: string): Theory[] {
  const sub = KANA_TOPICS.flatMap((t) => t.subtopics).find((s) => s.id === id)
  if (!sub) return []
  const list = KANA.filter((k) => kanaOf(id).includes(k.k)), parts = list.length > 25 ? [...new Set(list.map((k) => k.group))].flatMap((g) => chunks(list.filter((k) => k.group === g), PER_NOTE)) : [list]
  return parts.map((letters, i) => ({ id: `${id}/${i}`, tags: [groupsOf(id)[0]], title: parts.length > 1 ? `${sub.title.replace(/:.*/, '')} (${i + 1} de ${parts.length})` : sub.title.replace(/:.*/, ''), text: 'Toca cada letra para escucharla y repítela en voz alta.', examples: [], letters }))
}
const ofKana = (id: string) => [having((t) => groupsOf(id).includes(t)), having((t) => t.startsWith(id.startsWith('k01') ? 'hira' : 'kata'))]
/** Las de una lección o, si ya han salido todas, las de su tema */
const ofSub = (id: string) => [having((t) => t === id), having((t) => t.startsWith(id.slice(0, 3)))]
/** Para una carta de la Ruta, en el orden en que probar. Las letras de la lección, lo primero */
export const stepTheories = (id: string, used: Theory[]) => [...letterNotes(id).filter((x) => !used.some((y) => y.id === x.id)), ...inOrder(/^k\d/.test(id) ? ofKana(id) : isTorii(id) ? [ofTopics(toriiTopics(id))] : ofSub(id), used)]
const ofTopics = (topics: { id: string }[]) => having((t) => topics.some((x) => t.startsWith(x.id)))

/** De lo que más se pregunta: las lecciones, categorías y alfabetos de sus actividades. Lo que sale suelto, de relleno, no cuenta */
function ofActs(acts: Activity[]): Theory[] {
  const tags = new Map<string, number>()
  const tagOf = (r: ItemRef) => {
    if (r.src === 'grammar') return SUB_BY_ITEM.get(r.id)?.id
    if (r.src === 'vocab') { const w = VOCAB_BY_ID.get(r.id); return w && 'voc-' + w.cat }
    return r.src === 'conj' ? 'verbos' : r.src === 'kana' ? (/[ァ-ヶ]/.test(r.id) ? 'kata' : 'hira') : r.src === 'kanji' ? 'kanji' : undefined
  }
  for (const a of acts) for (const tag of new Set(a.refs.map(tagOf))) if (tag) tags.set(tag, (tags.get(tag) ?? 0) + 1)
  const most = Math.max(0, ...tags.values())
  return having((t) => (tags.get(t) ?? 0) * 2 >= Math.max(1, most))
}
function ofTest({ scope, activities, mission, comic, exam }: QuizSpec): Theory[][] {
  if (/^t\d\d[sv]/.test(scope)) return ofSub(scope)
  if (/^k\d/.test(scope)) return ofKana(scope)
  if (/^voc-/.test(scope)) return [having((t) => t === scope)]
  if (/^t\d\d$/.test(scope)) return [ofTopics([{ id: scope }])]
  if (isTorii(scope)) return [ofTopics(toriiTopics(scope))]
  if (exam) return [ofTopics(topicsOf(exam))]
  if (isLegend(scope)) return [having((t) => t === 'historia')]
  if (mission) return [having((t) => t === 'cultura')]
  if (/^(hira|kata|kanji)/.test(scope)) return [having((t) => t === scope), having((t) => t.startsWith(/^[a-z]+/.exec(scope)![0]))]
  if (!comic && activities.some((a) => a.kind === 'song')) return [having((t) => t === 'cancion')]
  return [ofActs(activities)]
}

/** Lo que mide: la prueba de nivel, el Test JLPT y los duelos, sin teoría en medio */
const measures = (s: QuizSpec) => !!(s.placement || s.jlpt || s.duel)
/** Con menos preguntas no hay sitio en medio */
const SHORTEST = 4
/** Lo que no practica la lengua: sus fichas solo cuentan algo del tema, así que detrás va lo que ya lleve el test */
const tells = ({ scope, mission, comic, activities }: QuizSpec) => !!mission || !!comic || isLegend(scope) || activities.some((a) => a.kind === 'song')
/** Las fichas de un test, repartidas entre sus preguntas: nunca delante de la primera, salvo las letras de una lección de las rutas 1 y 2, ni detrás de la última. `at`: la pregunta que va detrás. Y las preguntas, con las dos que siguen a cada ficha practicando lo que explica (lib/drills.ts): si no puede ser con una ficha, se pone otra. En uno a medias, lo respondido no se toca. En Repaso no se cambia ninguna pregunta, solo su orden */
export function withTheory(spec: QuizSpec): { activities: Activity[]; notes: { at: number; note: Theory }[] } {
  let activities = spec.activities
  const total = activities.length
  if (measures(spec) || spec.ended || total < SHORTEST) return { activities, notes: [] }
  const n = Math.max(1, Math.floor(total / (THEORY_EVERY - 1))), tiers = ofTest(spec), notes: { at: number; note: Theory }[] = letterNotes(spec.scope).map((note) => ({ at: 0, note }))
  const { saved } = spec, from = saved?.results.some(Boolean) ? saved.idx + 1 : 0, busy = new Set<number>()
  for (let i = 0; i < n; i++) {
    const at = Math.min(Math.round((total * (i + 1)) / (n + 1)), total - DRILLS)
    if (at < Math.max(1, from) || busy.has(at)) continue
    const list = inOrder(tiers, notes.map((x) => x.note))
    if (tells(spec)) { if (list[0]) notes.push({ at, note: list[0] }); continue }
    for (const note of list) {
      const next = placeDrills(activities, at, note, spec.scope, (k) => k >= from && !saved?.results[k] && !busy.has(k), !!spec.review)
      if (!next) continue
      activities = next
      notes.push({ at, note })
      for (let k = at; k < at + DRILLS; k++) busy.add(k)
      break
    }
  }
  return { activities, notes }
}
