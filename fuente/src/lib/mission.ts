/**
 * Misión semanal: un test sobre un tema de la cultura japonesa propio de esas fechas.
 * Se cuenta en japonés, con frases más o menos sencillas según lo estudiado, y luego se pregunta sobre el texto.
 * Los temas están en content/cultura.txt y van dentro de la app, así que funciona sin conexión. El de cada semana sale solo de la fecha: es el mismo para todos.
 * Lo hecho se guarda en State.pearls con la clave mision/<lunes>/<tema>, con las perlas del premio.
 */
import raw from '../../content/cultura.txt?raw'
import { topicsOf } from '../data/topics'
import { VOCAB } from '../data/vocab'
import { WORD_PICS } from '../data/scenes'
import { addDays, weekOf } from './badges'
import { toKana, toPlain } from './furigana'
import { chunksOf } from './order'
import { shuffle } from './random'
import type { State } from './store'
import { hasHome, hasPic, picturesOf, pickPicture } from './visual'
import type { Activity, ItemRef } from './types'
import { phraseRefs, refsOf, registerGloss, tokenFor, tokenize } from './words'

interface Line { jp: string; es: string }
/** Página de un relato: `pic` es su dibujo, en public/relatos */
export interface TalePage extends Line { pic: string }
export interface Theme { id: string; from: string; to: string; title: string; jp: string; pic: string; /** Resumen en español */ text: string; /** El mismo relato en japonés, de más fácil a más difícil */ tales: string[]; /** Cada relato por páginas; solo en los de las zonas de la Ruta */ pages: TalePage[][]; asks: { es: string; esA: string; q: string; a: string; wrong: string[] }[]; words: Line[]; lines: Line[] }

/** Otras palabras de los textos (líneas «=» del archivo) */
const EXTRA: Line[] = []
function parse(): Theme[] {
  const out: Theme[] = []
  for (const line of raw.split('\n')) {
    if (!line.trim() || line.startsWith('//')) continue
    const f = line.slice(1).split('|').map((x) => x.trim())
    const t = out[out.length - 1]
    if (line[0] === '=') EXTRA.push({ jp: f[0], es: f[1] })
    else if (line[0] === '@') out.push({ id: f[0], from: f[1], to: f[2], title: f[3], jp: f[4], pic: f[5], text: '', tales: [], pages: [], asks: [], words: [], lines: [] })
    else if (line[0] === '>') t.text = f[0]
    else if (/[123]/.test(line[0])) {
      const i = +line[0] - 1
      t.tales[i] = (t.tales[i] ?? '') + (f.length > 1 ? f[1] : f[0])
      if (f.length > 1) (t.pages[i] ??= []).push({ pic: `${t.id}-${f[0]}`, jp: f[1], es: f[2] })
    }
    else if (line[0] === '?') t.asks.push({ es: f[0], esA: f[1], q: '', a: '', wrong: [] })
    else if (line[0] === '!') Object.assign(t.asks[t.asks.length - 1], { q: f[0], a: f[1], wrong: f.slice(2) })
    else if (line[0] === '+') t.words.push({ jp: f[0], es: f[1] })
    else if (line[0] === '*') t.lines.push({ jp: f[0], es: f[1] })
  }
  return out
}
const bare = (s: string) => s.replace(/[[\]]/g, '')
export const textsOf = (t: Theme) => [t.jp, t.title, t.text, ...t.tales, ...t.asks.flatMap((q) => [q.es, q.esA, q.q, q.a, ...q.wrong]), ...t.words.map((w) => w.jp), ...t.lines.map((l) => bare(l.jp))]
let all: Theme[] | null = null
export function themes(): Theme[] {
  if (all) return all
  all = parse()
  // Significado de las palabras que no están en el vocabulario, solo dentro de estos textos: そば aquí son fideos y en otros temas, «cerca»
  registerGloss(all.flatMap(textsOf), [...all.flatMap((t) => t.words), ...EXTRA])
  return all
}

/* ---------- qué tema toca ---------- */
const weekday = (day: string) => new Date(day + 'T12:00').getDay()
function covers(t: Theme, day: string): boolean {
  const md = day.slice(5)
  const nth = t.from.match(/^(\d\d)-([LD])(\d)$/) // 10-L2: segundo lunes de octubre
  if (!nth) return md >= t.from && md <= t.to
  return md.startsWith(nth[1]) && weekday(day) === (nth[2] === 'L' ? 1 : 0) && Math.ceil(+md.slice(3) / 7) === +nth[3]
}
/** Días que dura un tema (en un año bisiesto, para contar el 29 de febrero) */
const span = (t: Theme) => (t.to ? Math.round((Date.parse(`2028-${t.to}`) - Date.parse(`2028-${t.from}`)) / 864e5) + 1 : 1)
/** Los de más días son de temporada; los demás, fiestas con fecha */
const SEASON = 9

/** Temas que encajan en una semana: primero las fiestas, de menos a más días, y luego los de temporada, el que antes se acaba. */
function fitting(week: string): Theme[] {
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i))
  const season = (t: Theme) => span(t) > SEASON
  return themes().filter((t) => days.filter((d) => covers(t, d)).length >= Math.min(span(t), 7) / 2)
    .sort((a, b) => Number(season(a)) - Number(season(b)) || (season(a) ? a.to.localeCompare(b.to) : span(a) - span(b)))
}
const plans = new Map<string, Map<string, Theme>>()
/** El tema de esa semana (su lunes), sin repetir ninguno en el año. */
export function themeOf(week: string): Theme {
  const year = week.slice(0, 4)
  let plan = plans.get(year)
  if (!plan) {
    plans.set(year, plan = new Map())
    const used = new Set<Theme>()
    let w = weekOf(`${year}-01-01`)
    if (w < `${year}-01-01`) w = addDays(w, 7)
    for (; w.startsWith(year); w = addDays(w, 7)) {
      const fit = fitting(w)
      const t = fit.find((x) => !used.has(x)) ?? fit[0] ?? themes()[0]
      used.add(t)
      plan.set(w, t)
    }
  }
  return plan.get(week)!
}

const KEY = 'mision/'
export const missionKey = (week: string, theme: Theme) => `${KEY}${week}/${theme.id}`
/** Su clave en State.completed, con la nota: `when` es el lunes de su semana o «ruta», desde la Ruta («Conoce más de…») */
export const missionScore = (id: string, when: string) => `mision-${id}@${when}`
export const missionOnRoute = (id: string) => missionScore(id, 'ruta')
const scoredEver = (completed: State['completed'], id: string) => Object.keys(completed).some((k) => k.startsWith(missionScore(id, '')))
/** ¿Se ha hecho alguna vez, en Temas o en la Ruta? */
export const isThemeDone = ({ pearls, completed }: Pick<State, 'pearls' | 'completed'>, id: string) => scoredEver(completed, id) || Object.keys(pearls).some((k) => k.startsWith(KEY) && k.endsWith(`/${id}`))
/** El tema que enseña Temas: el de la semana o, si ya se hizo en la Ruta, otro pendiente; mejor uno de esas fechas y que no vaya a salir otra semana del año. Hechos todos, el de la semana. `skip`: los que ya salen en otras semanas del mes. */
export function weekTheme(completed: State['completed'], week: string, skip: Theme[] = []): Theme {
  const own = themeOf(week), done = (t: Theme) => skip.includes(t) || scoredEver(completed, t.id)
  if (!done(own)) return own
  const planned = new Set(plans.get(week.slice(0, 4))!.values())
  const left = [...fitting(week), ...themes()].filter((t) => !done(t))
  return left.find((t) => !planned.has(t)) ?? left[0] ?? own
}
/** El tema con el que se hizo la misión de una semana, si se hizo entonces */
const doneThen = (p: State['pearls'], week: string) => { const k = Object.keys(p).find((x) => x.startsWith(`${KEY}${week}/`)); return k ? themes().find((t) => k.endsWith(`/${t.id}`)) : undefined }
/** El tema de cada semana de una lista (`weeks`, con la de ahora, `week`). Las que aún no han llegado se saltan lo ya hecho. */
export function monthThemes({ pearls, completed }: Pick<State, 'pearls' | 'completed'>, weeks: string[], week: string): Theme[] {
  const out: Theme[] = []
  for (const w of weeks) out.push(doneThen(pearls, w) ?? (w < week ? themeOf(w) : weekTheme(completed, w, w > week ? [...out] : [])))
  return out
}
export const isMissionDone = (p: State['pearls'], week: string) => Object.keys(p).some((k) => k.startsWith(`${KEY}${week}/`))

/* ---------- el test ---------- */
const refsIn = (jp: string): ItemRef[] => phraseRefs(tokenize(jp))
const wordRef = (w: Line): ItemRef[] => refsOf(tokenFor(w.jp, w.jp, w.es)).filter((r) => r.src !== 'conj')

/** Temas del N5 terminados (80% o más en su test) para pasar de las frases más cortas a las normales de ese nivel */
export const STAGE_TOPICS = 6
/** Dificultad del relato: 0 al empezar, 1 con la mitad de los temas del N5 y 2 con el N4 abierto. */
export function stageOf({ unlocked, completed }: Pick<State, 'unlocked' | 'completed'>): number {
  if (unlocked.N4) return 2
  return topicsOf('N5').filter((t) => (completed[t.id] ?? 0) >= 80).length >= STAGE_TOPICS ? 1 : 0
}

/** Pregunta de comprensión número `i` de un tema, con el relato de esa dificultad delante */
export function missionAsk(t: Theme, stage: number, i: number): Activity {
  const { es, esA, q, a, wrong } = t.asks[i]
  return {
    kind: 'choice', label: 'Lee y responde', passage: t.tales[stage], prompt: q, promptLang: 'ja',
    options: shuffle([a, ...wrong].map((text) => ({ text, lang: 'ja' as const, correct: text === a }))),
    explanation: `${es} ${esA}.`, means: [{ es: `${es} ${esA}.` }], refs: [{ src: 'text', id: `mision:${t.id}:${stage}:${i}` }],
  }
}

/** ¿Es una palabra del vocabulario con ilustración? */
const inVocab = (plain: string) => VOCAB.some((w) => toPlain(w.jp) === plain && hasPic(w))
/** 8 actividades: 3 preguntas de comprensión con el texto delante, parejas, completar, una palabra con su ilustración, escuchar y ordenar. */
export function missionTest(t: Theme, stage: number): Activity[] {
  // La primera pregunta lleva delante el paisaje de la semana
  const asks = shuffle(t.asks.map((_, i) => missionAsk(t, stage, i))).map((a, i) => (i || a.kind !== 'choice' ? a : { ...a, panel: { src: `./mision/${t.pic}.webp`, alt: '' } }))
  const note = (w: Line) => `«${w.jp}» significa «${w.es}».`
  const pairs: Activity = {
    kind: 'pairs', label: 'Une cada palabra con su significado',
    pairs: t.words.map((w) => ({ left: w.jp, leftLang: 'ja', right: w.es, rightLang: 'es', ref: wordRef(w)[0], note: note(w) })),
    explanation: 'Repasa las parejas que has fallado.', refs: t.words.flatMap(wordRef),
  }
  const lines = shuffle(t.lines)
  const toOrder = lines.find((l) => chunksOf(l.jp))!
  const [gapLine, heard] = lines.filter((l) => l !== toOrder)
  const wordAt = (l: Line) => l.jp.match(/\[(.+)\]/)![1]
  const mine = t.words.find((w) => w.jp === wordAt(gapLine))!
  const gap: Activity = {
    kind: 'choice', label: 'Completa la frase', prompt: gapLine.jp, promptLang: 'ja', muted: true, context: gapLine.es,
    options: shuffle([mine, ...shuffle(t.words.filter((w) => w !== mine)).slice(0, 3)].map((w) => ({ text: w.jp, lang: 'ja' as const, correct: w === mine, why: w === mine ? undefined : note(w) }))),
    explanation: note(mine), refs: wordRef(mine),
  }
  // Mejor palabras propias del tema; si no hay con ilustración, del relato que se acaba de leer o de sus otras dificultades, y antes cosas que verbos o adjetivos
  const inTale = (tale: string) => tokenize(tale).flatMap((x) => (x.entry ? [toPlain(x.entry.jp)] : []))
  const thing = (jp: string) => +/ます$/.test(jp) + 2 * +/い$/.test(jp)
  const words = [t.words.map((w) => toPlain(w.jp)).filter((jp) => jp !== toPlain(mine.jp)), inTale(t.tales[stage]), t.tales.flatMap(inTale)]
    .flatMap((l) => shuffle(l.filter(inVocab)).sort((a, b) => thing(a) - thing(b)))
  const first = words.find(hasHome) ?? '神社', picture = pickPicture(first)
  // Las otras preguntas de comprensión se ilustran con algo más del relato, que no salga en sus opciones ni en otra actividad
  const used = picturesOf(picture)
  for (const [i, asked] of asks.entries()) if (i && asked.kind === 'choice') {
    const said = toPlain(asked.options.map((o) => o.text).join())
    const pic = words.filter((jp) => jp !== first && !said.includes(jp.replace(/ます$/, ''))).flatMap((jp) => WORD_PICS[jp]).find((p) => !used.includes(p))
    if (pic) { asks[i] = { ...asked, images: [pic] }; used.push(pic) }
  }
  const whole = (l: Line) => bare(l.jp)
  const base = {
    kind: 'choice' as const, prompt: whole(heard), promptLang: 'ja' as const,
    options: shuffle(t.lines.map((l) => ({ text: l.es, lang: 'es' as const, correct: l === heard, why: l === heard ? undefined : `Eso se dice «${whole(l)}»` }))),
    explanation: `«${whole(heard)}» significa «${heard.es}»`, refs: refsIn(whole(heard)),
  }
  const listen: Activity = { ...base, label: 'Escucha y elige la traducción', speak: whole(heard), hidePrompt: true, alt: { ...base, label: '¿Qué significa?' } }
  const order: Activity = { kind: 'order', label: 'Ordena la frase', prompt: toOrder.es, chunks: chunksOf(toOrder.jp)!, decoys: [], explanation: `La frase es «${whole(toOrder)}».`, refs: refsIn(whole(toOrder)) }
  return [...asks, pairs, gap, picture, listen, order]
}
