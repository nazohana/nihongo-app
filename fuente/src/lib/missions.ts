/**
 * Misiones semanales de Home: cada lunes, tres al azar entre siete tipos (KINDS). Lo que se lleva hecho sale de los tests y los duelos de la semana, se hagan desde la misión o desde su apartado.
 * Completarla da el premio de lo semanal: el test que la completa vale por WEEKLY_TIMES y sale un omamori dorado, que se apunta con su clave (weeklyPrize). En el duelo, el test se multiplica al hacerlo y el omamori llega al ganar.
 * Una vez por semana se pueden sumar otras tres, con perlas (unlockKeys): son de los demás tipos, dan los mismos premios y acaban también el lunes. Solo cuenta lo hecho desde que se desbloquean.
 */
import type { QuizSpec } from '../components/Quiz'
import type { CardProps } from '../components/Weekly'
import { ZONES } from '../data/route'
import { KANA, KANA_GROUPS } from '../data/kana'
import { KANJI, KANJI_GROUPS } from '../data/kanji'
import { ROUTE_TOPICS } from '../data/kanaRoute'
import { VOCAB, VOCAB_CATS } from '../data/vocab'
import { addDays, weekOf } from './badges'
import { aceRate } from './bots'
import { outcome, type Duel } from './duels'
import { buildKanaTest, buildKanjiTest } from './engine'
import { DONE_PCT, dueOf } from './lesson'
import { buildVocabTest } from './mix'
import { visibleTopics } from './modules'
import { testLength } from './pace'
import { giveGoldOmamori, weeklyPrize } from './pearls'
import { currentTopic, isDone, stepsOf, toriiIn, type Step, openRoutes } from './route'
import { getState, level, studyDay, totalXp, type State } from './store'
import type { Topic } from './types'
import { songId, storyId, weeklySong, weeklyStories, weekScore } from './weekly'

const KINDS = ['alfabeto', 'practicas', 'zona', 'duelo', 'karaoke', 'historietas', 'vocabulario'] as const
export type Kind = (typeof KINDS)[number]
export interface Mission {
  kind: Kind
  /** Lo que hay que hacer: el `scope` de su test, el tema de la ruta que hay que superar o, si no es una cosa concreta, el propio tipo */
  id: string
  now: number
  goal: number
  done: boolean
  /** Su mejor nota de la semana, si es un solo test */
  pct?: number
  /** De las desbloqueadas con perlas: cuándo */
  since?: number
}
/** Cuántas hay cada semana */
const MISSIONS = 3
/** Prácticas de la Ruta que pide una de ellas */
export const PRACTICES = 3
/** Actividades de las que tienen sus propias preguntas (buildSong y comicQuiz) */
const LENGTH: Partial<Record<Kind, number>> = { karaoke: 8, historietas: 5 }
/** Desde qué semana hay misiones de estas */
const SINCE = '2026-12-28'

/** El orden al azar de cada semana, siempre el mismo para el mismo lunes */
const dice = (x: string) => { let h = 2166136261; for (const c of x) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return Math.imul(h, 2246822507) >>> 0 }

const dayOf = (at: number) => studyDay(new Date(at))
const inWeek = (at: number, week: string) => { const day = dayOf(at); return day >= week && day < addDays(week, 7) }
const testsOf = (s: State, week: string, since = 0) => s.tests.filter((t) => t.at >= since && inWeek(t.at, week))
const prizeKey = (id: string, week: string) => weeklyPrize(weekScore(id, week))
/** De unas cuantas cosas, la que ya ha dado el premio esta semana: la misión no cambia hasta el lunes aunque se siga avanzando */
const claimed = <T extends { id: string }>(s: State, week: string, list: T[]) => list.find((x) => prizeKey(x.id, week) in s.pearls)

/* ---------- alfabeto y vocabulario ---------- */
/** Los grupos de alfabeto, en orden: el katakana y después los kanji. Se empieza con dos y se abre otro cada dos niveles. */
const SCRIPTS = [...KANA_GROUPS.filter((g) => g.id.startsWith('kata')), ...KANJI_GROUPS.map((g) => ({ id: 'kanji-' + g.id, title: 'Kanji: ' + g.title }))]
/** El de esta semana: el primero de su nivel sin completar y, con todos completados, uno al azar */
export function weeklyScript(s: State, week: string) {
  const open = SCRIPTS.slice(0, 2 + Math.floor((level(totalXp(s)).lv - 1) / 2))
  return claimed(s, week, SCRIPTS) ?? open.find((g) => (s.completed[g.id] ?? 0) < DONE_PCT) ?? open[dice(week + 'grupo') % open.length]
}
export const scriptSpec = ({ id, title }: { id: string; title: string }): QuizSpec => ({ title, scope: id, completes: [id],
  activities: id.startsWith('kanji-') ? buildKanjiTest(KANJI.filter((k) => 'kanji-' + k.group === id), testLength()) : buildKanaTest(KANA.filter((k) => k.group === id), testLength()) })

const CATS = VOCAB_CATS.map((c) => ({ ...c, cat: c.id, id: 'voc-' + c.id }))
/** Las palabras de una categoría, por el id de su test («voc-casa») */
export const wordsOf = (id: string) => VOCAB.filter((w) => 'voc-' + w.cat === id)
export const catSpec = ({ id, title }: { id: string; title: string }): QuizSpec => ({ title, scope: id, activities: buildVocabTest(wordsOf(id)), completes: [id] })
/** La categoría que toca */
export const catNow = (s: Pick<State, 'completed'>) => dueOf(CATS, s.completed)
export const weeklyCat = (s: State, week: string) => claimed(s, week, CATS) ?? catNow(s)

/* ---------- la Ruta ---------- */
const stepsIn = (topic: Topic) => stepsOf(topic, ZONES.find((z) => z.topic === topic.id)!)
const ROUTE_IDS = new Set(ROUTE_TOPICS.flatMap((t) => [...stepsIn(t), toriiIn(t)].map((x) => x.id)))
/** La ruta que hay que superar: aquella en la que se está o la que ya se ha superado con la misión. No hay con todo lo abierto superado. */
export const zoneTopic = (s: State, week: string) => claimed(s, week, ROUTE_TOPICS) ?? currentTopic(s)
/** La zona que viene después, si ya está abierta */
export function zoneAfter(s: State, topic: Topic) {
  const next = ZONES[ZONES.findIndex((z) => z.topic === topic.id) + 1]
  return next && openRoutes(s).some((t) => t.id === next.topic) ? next : undefined
}
/** Con toda la Ruta hecha, para repasar: la lección abierta de peor nota */
export function worstStep(s: State): Step {
  const all = visibleTopics(s, 'N5').flatMap(stepsIn), mark = (x: Step) => s.completed[x.id] ?? 0
  return all.reduce((a, b) => (mark(b) < mark(a) ? b : a))
}

/* ---------- duelos ---------- */
/** Duelos en los que he retado yo y que cuentan esta semana, del último al primero. `since`: solo los de desde entonces */
export const myDuels = (s: State, week: string, since = 0): Duel[] => Object.values(s.duels).filter((d) => d.by === 'yo' && d.at >= since && inWeek(d.end?.at ?? d.at, week)).sort((a, b) => b.at - a.at)
/** Ganado de verdad: si el rival rechaza el reto no cuenta */
const isWon = (d: Duel) => !!d.end && !d.declined && outcome(d) > 0
function duelSteps(list: Duel[]) {
  if (list.some(isWon)) return 3
  // Con varios en marcha, el que va más avanzado
  return Math.max(0, ...list.filter((d) => !d.end).map((d) => (d.mine ? 2 : 1)))
}

/* ---------- las de la semana ---------- */
function missionOf(kind: Kind, s: State, week: string, since?: number): Mission | undefined {
  if (kind === 'zona') {
    const topic = zoneTopic(s, week), steps = topic && stepsIn(topic)
    if (!steps) return
    const done = prizeKey(topic.id, week) in s.pearls
    return { kind, since, id: topic.id, now: done ? steps.length : steps.filter((x) => isDone(s.completed, x.id)).length, goal: steps.length, done }
  }
  const many = (id: string, now: number, goal: number): Mission => { const done = now >= goal || prizeKey(id, week) in s.pearls; return { kind, since, id, now: done ? goal : now, goal, done } }
  if (kind === 'practicas') return many(kind, testsOf(s, week, since).filter((t) => ROUTE_IDS.has(t.scope)).length, PRACTICES)
  if (kind === 'duelo') return many(kind, duelSteps(myDuels(s, week, since)), 3)
  const id = kind === 'alfabeto' ? weeklyScript(s, week).id : kind === 'vocabulario' ? weeklyCat(s, week).id : kind === 'karaoke' ? songId(weeklySong(week)) : storyId(weeklyStories(s, week).story)
  const marks = testsOf(s, week, since).filter((t) => t.scope === id).map((t) => Math.round((t.correct / t.total) * 100))
  const one = many(id, marks.length ? 1 : 0, 1)
  return { ...one, pct: marks.length ? Math.max(...marks) : undefined }
}
/** Hasta la v499 se podía cambiar una misión por otra. Lo ya cambiado se conserva: la quitada no vuelve en las REST semanas siguientes. */
const REST = 3
const SWAP = 'compra/mision/'
/** Los cambios de esa semana, en orden: qué tipo se quitó y cuál lo sustituye */
const swapsOf = (s: State, week: string) => Object.keys(s.pearls).filter((k) => k.startsWith(`${SWAP}${week}/`)).sort().map((k) => k.split('/').slice(4) as [Kind, Kind])
/** Las quitadas en las semanas anteriores que aún descansan */
const resting = (s: State, week: string) => new Set(Array.from({ length: REST }, (_, i) => swapsOf(s, addDays(week, -7 * (i + 1)))).flat().map(([from]) => from))
const ROUTE: readonly Kind[] = ['practicas', 'zona']
/** Las dos de la Ruta no coinciden, porque se hacen con las mismas lecciones */
const fits = (kind: Kind, list: Kind[]) => !list.includes(kind) && !(ROUTE.includes(kind) && list.some((k) => ROUTE.includes(k)))

const UNLOCK = 'compra/misiones/'
/** Las claves de desbloquear otras tres: la que se paga y la que dice cuándo. Una sola vez por semana, aunque se haga en dos dispositivos. */
export const unlockKeys = (week: string) => ({ key: UNLOCK + week, mark: `misiones/${week}/${Date.now()}` })
/** Cuándo se desbloquearon las de esa semana */
function unlockedAt(s: State, week: string) {
  const pre = `misiones/${week}/`
  return UNLOCK + week in s.pearls ? Math.min(...Object.keys(s.pearls).filter((k) => k.startsWith(pre)).map((k) => +k.slice(pre.length))) : undefined
}

/** Las de esa semana: tres y, si se han desbloqueado, otras tres detrás, con `since` */
export function missionsOf(s: State, week: string): Mission[] {
  const order = KINDS.map((kind) => ({ kind, n: dice(`${week}|${kind}`) })).sort((a, b) => a.n - b.n).map((x) => x.kind)
  const rest = resting(s, week), swaps = swapsOf(s, week), gone = new Set(swaps.map(([from]) => from))
  const exists = (kind: Kind) => kind !== 'zona' || !!missionOf(kind, s, week)
  const list: Kind[] = []
  const fill = (ok: (kind: Kind) => boolean) => { for (const kind of order) if (list.length < MISSIONS && ok(kind) && fits(kind, list)) list.push(kind) }
  // Las quitadas también ocupan su sitio, hasta que se cambian justo debajo
  fill((kind) => !rest.has(kind) && (gone.has(kind) || exists(kind)))
  // Se repiten en orden, porque uno puede partir de otro. De dos dispositivos sin conexión pueden llegar dos iguales: el segundo trae otra
  for (let left = swaps; left.length;) {
    const next = left.find(([from]) => list.includes(from))
    if (!next) break
    left = left.filter((x) => x !== next)
    const at = list.indexOf(next[0]), others = list.filter((_, i) => i !== at), ok = (kind: Kind) => fits(kind, others) && exists(kind)
    const to = ok(next[1]) ? next[1] : order.find((kind) => ok(kind) && !rest.has(kind) && !gone.has(kind))
    if (to) list[at] = to
  }
  // Siempre tres, aunque la Ruta se haya acabado con las demás descansando
  if (list.length < MISSIONS) fill(exists)
  const at = unlockedAt(s, week), more: Kind[] = []
  // De los demás tipos quedan siempre tres que no chocan entre sí. Los cambiados, solo si no hay otros.
  if (at !== undefined) for (const ok of [(kind: Kind) => !rest.has(kind) && !gone.has(kind), () => true])
    for (const kind of order) if (more.length < MISSIONS && ok(kind) && exists(kind) && fits(kind, [...list, ...more])) more.push(kind)
  return [...list.map((kind) => missionOf(kind, s, week)), ...more.map((kind) => missionOf(kind, s, week, at))].flatMap((m) => m ?? [])
}
/** Cuántos aciertan todo, en %. El número de preguntas es el que tocaba al empezar la semana, para que no cambie hasta el lunes. */
export const aceOf = (s: State, week: string, { id, kind }: Mission) => aceRate(id, week, LENGTH[kind] ?? testLength(s, week))

/* ---------- premios ---------- */
/** Las misiones que completa este test, antes de apuntarlo. `boost`: su experiencia se multiplica. */
export function missionsBy({ scope, duel }: Pick<QuizSpec, 'scope' | 'duel'>, pct: number): { keys: string[]; boost: boolean } {
  const s = getState(), week = weekOf(), list = missionsOf(s, week).filter((m) => !m.done)
  const keys = list.filter((m) => (m.kind === 'practicas' ? ROUTE_IDS.has(scope) && m.now + 1 >= m.goal : m.kind === 'zona' ? scope === m.id && pct >= DONE_PCT : m.kind !== 'duelo' && scope === m.id)).map((m) => prizeKey(m.id, week))
  // El primero de la semana, se gane o no: al terminar el test aún no se sabe
  const fight = !!duel && s.duels[duel]?.by === 'yo' && list.some((m) => m.kind === 'duelo' && s.duels[duel].at >= (m.since ?? 0) && !myDuels(s, week, m.since).some((d) => d.mine))
  return { keys, boost: keys.length > 0 || fight }
}

/* ---------- lo que se celebra ---------- */
/** Su dibujo y su título, para celebrarla fuera de Home. Los pone views/Media.tsx, donde se decide cómo se presenta cada una: importarlo desde las pantallas del test cambiaría el orden de los estilos de toda la app. */
export const looks = {} as { card: (mission: Mission, week: string) => Pick<CardProps, 'img' | 'art' | 'tag' | 'title' | 'text'> }
/** Una misión que ha avanzado o se ha completado, con lo que llevaba antes (`from`) y cuántas van hechas de las de la semana, o todas las de una tanda ya completadas (`left`, las que quedan de la otra) */
export type MissionNews = { week: string } & ({ mission: Mission; from: number; done: number; total: number } | { all: Mission[]; left: number })
/** `party`: también la celebración de la tanda, si con esto se completa: las tres primeras, las tres desbloqueadas o, con todo hecho, las seis */
function newsOf(week: string, moved: { mission: Mission; from: number }[], party = true): MissionNews[] {
  const list = missionsOf(getState(), week), done = list.filter((m) => m.done).length, last = moved.find((x) => x.mission.done)?.mission
  const batch = last && list.filter((m) => (m.since === undefined) === (last.since === undefined))
  return [...moved.map((x) => ({ week, ...x, done, total: list.length })),
    ...(party && batch?.every((m) => m.done) ? [{ week, all: done === list.length ? list : batch, left: list.length - done }] : [])]
}
/** Lo que ha cambiado en las misiones con un test. `before`: cómo estaban. Hay que llamarla con el test y sus premios ya apuntados. El duelo no avanza aquí: se celebra al ganarlo (claimMissions). */
export function missionNews(before: Mission[], week: string): MissionNews[] {
  const moved = missionsOf(getState(), week).flatMap((mission) => {
    const old = before.find((m) => m.kind === mission.kind && m.id === mission.id)
    return old && !old.done && mission.kind !== 'duelo' && (mission.done || mission.now > old.now) ? [{ mission, from: old.now }] : []
  })
  return newsOf(week, moved)
}

/** Da el omamori de las completadas que aún no lo han dado: el duelo ganado mientras la app estaba cerrada, también el del domingo, o lo hecho antes de que hubiera estas misiones */
export function claimMissions() {
  const week = weekOf(), last = addDays(week, -7)
  for (const [w, kinds] of [[last, ['duelo']], [week, KINDS]] as [string, readonly Kind[]][]) {
    if (w < SINCE) continue
    const list = missionsOf(getState(), w).filter((m) => m.done && kinds.includes(m.kind) && !(prizeKey(m.id, w) in getState().pearls))
    list.forEach((m, i) => giveGoldOmamori({ weekly: prizeKey(m.id, w), news: newsOf(w, [{ mission: m, from: m.now }], i === list.length - 1) }))
  }
}
