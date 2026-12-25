/**
 * Duelos del ranking: dos jugadores hacen el mismo test y quien acierte más gana puntos y el otro los pierde.
 * Cada duelo es una entrada de State.duels que solo va ganando datos: reto, aceptado, mi resultado, el del rival y el final (end).
 * Los puntos se cuentan desde `end` (periodXp, en store.ts) y no se suman a State.xp, así que al sincronizar no se repiten.
 * Los rivales inventados aceptan y juegan solos: refreshDuels apunta lo que ya han hecho, con las horas y los aciertos fijados por el id del duelo.
 * Con personas de verdad, esos mismos datos (accepted, theirs) llegarían de sus dispositivos.
 */
import { TOPICS, topicsOf } from '../data/topics'
import type { QuizSpec } from '../components/Quiz'
import { addDays, weekOf } from './badges'
import { botScore, botsNow, chance } from './bots'
import { loadTest, saveTest } from './jlpt'
import { hasContent } from './lesson'
import { giveLevelPrizes } from './levels'
import { buildSubsTest } from './mix'
import { MAX_LENGTH, testLength } from './pace'
import { giveDuelOmamori } from './pearls'
import { withSeed } from './random'
import { entryOf, ME, standings } from './ranking'
import { getState, level, monthXp, notifyTestRecorded, studyDay, update, yearXp, type State } from './store'

/** Puntos que pierde quien pierde, y los que se lleva quien gana: el triple, aunque el otro tuviera menos que perder */
export const DUEL_LOSS = 100, DUEL_WIN = 3 * DUEL_LOSS
/** Horas para hacer el test desde que se acepta */
export const DUEL_HOURS = 24
const MIN = 60_000, HOUR = 60 * MIN
/** Los duelos aceptados antes de este momento conservan el plazo de entonces, 48 horas */
const OLD_HOURS = 48, OLD_UNTIL = Date.UTC(2026, 11, 25, 0, 30)

export interface Rival { id: string; name: string; photo: string }
interface Score { correct: number; total: number; at: number }
export interface Duel {
  rival: Rival
  /** Quién retó */
  by: 'yo' | 'rival'
  /** Cuándo se envió el reto */
  at: number
  /** Temas de los que sale el test. Con ellos y el id del duelo, los dos reciben el mismo. */
  topics: string[]
  /** Preguntas del test: las que tocaban al jugador al crear el duelo. Sin valor, MAX_LENGTH */
  n?: number
  accepted?: number
  declined?: number
  mine?: Score
  theirs?: Score
  /** Al terminar: cuándo, y los puntos que gano o pierdo yo y el rival */
  end?: { at: number; xp: number; rivalXp: number }
}
type Duels = State['duels']
/** Un duelo y su id */
export type DuelEntry = Duel & { id: string }

export const duelSave = (id: string) => `duelo-${id}`
export const deadline = (d: Duel) => d.accepted! + (d.accepted! < OLD_UNTIL ? OLD_HOURS : DUEL_HOURS) * HOUR
/** El que está en marcha o a la espera de respuesta: solo hay uno a la vez */
export function liveDuel(duels: Duels): DuelEntry | undefined {
  const hit = Object.entries(duels).find(([, d]) => !d.end && !d.declined)
  return hit && { ...hit[1], id: hit[0] }
}
/** Si hay un duelo aceptado con el test por hacer: se avisa en la pestaña Perfil */
export const duelWaits = (duels: Duels) => { const d = liveDuel(duels); return !!d?.accepted && !d.mine }
/** Lo que un rival ha ganado o perdido conmigo ese mes */
export const rivalXp = (duels: Duels, id: string, month: string) =>
  Object.values(duels).reduce((n, d) => n + (d.rival.id === id && d.end && studyDay(new Date(d.end.at)).startsWith(month) ? d.end.rivalXp : 0), 0)

/** Los temas de N5 y N4 que se han empezado; si no hay ninguno, el primero */
function studiedTopics({ completed }: State) {
  const ids = Object.keys(completed)
  const list = [...topicsOf('N5'), ...topicsOf('N4')]
  const mine = list.filter((t) => ids.some((id) => id.startsWith(t.id))).map((t) => t.id)
  return mine.length ? mine : [list[0].id]
}

/* ---------- retar ---------- */
const week = (t: number) => weekOf(studyDay(new Date(t)))
const metThisWeek = (duels: Duels, id: string, now: number) => Object.values(duels).some((d) => d.rival.id === id && !d.declined && week(d.at) === week(now))
/** Por qué no se puede retar ahora a ese rival */
export function whyNot(duels: Duels, rival: Rival, now = Date.now()): string | null {
  const live = liveDuel(duels)
  if (live) return `Ya tienes un duelo con ${live.rival.name}. Cuando termine podrás retar a otro rival.`
  return metThisWeek(duels, rival.id, now) ? `Ya has tenido un duelo con ${rival.name} esta semana. Podrás volver a retarle el lunes.` : null
}
export function sendDuel({ id, name, photo }: Rival) {
  const s = getState(), at = Date.now()
  if (whyNot(s.duels, { id, name, photo }, at)) return
  update((x) => { x.duels[`yo-${at}`] = { rival: { id, name, photo }, by: 'yo', at, topics: studiedTopics(s), n: testLength(s) } })
  queueMicrotask(notifyTestRecorded)
}

/** Retos de los rivales en una semana: uno cada uno y WEEK_CALLS entre todos. El último de la clasificación puede repetir, y el suyo va aparte. */
export const WEEK_CALLS = 3
/** Días de la semana (0 es el lunes) en los que puede llegar un reto. Cada uno espera hasta el siguiente, así que no se acumulan. */
const CALL_DAYS = [0, 2, 4, 6]
/** Descanso desde que se rechaza un reto o termina un duelo hasta el siguiente reto */
const REST = 12 * HOUR

/** El reto de un rival que está por responder: solo retan los que voy superando en el ranking del mes. No se guarda hasta que se responde. */
export function challengeNow(s: State, now = Date.now()): DuelEntry | null {
  if (!s.days.length || liveDuel(s.duels)) return null
  const past = Object.values(s.duels)
  if (past.some((d) => now < (d.end?.at ?? d.declined ?? 0) + REST)) return null
  const monday = week(now)
  const call = CALL_DAYS.map((day, i) => {
    const id = `reto-${monday}-${i}`
    return { id, at: new Date(`${addDays(monday, day)}T09:00`).getTime() + Math.floor(chance(`${id}|hora`) * 6 * 60) * MIN }
  }).filter((c) => c.at <= now).pop()
  if (!call || call.id in s.duels) return null
  const calls = past.filter((d) => d.by === 'rival' && week(d.at) === monday).map((d) => d.rival.id)
  const times = (id: string) => calls.filter((c) => c === id).length
  const repeated = calls.some((id) => times(id) > 1)
  const rows = standings(entryOf(s, studyDay(new Date(now)).slice(0, 7)), s.duels, [], new Date(now))
  const mine = rows.find((r) => r.id === ME)!.place
  const below = rows.filter((r) => r.place > mine)
  const last = below[below.length - 1]
  const fresh = calls.length - (repeated ? 1 : 0) < WEEK_CALLS ? below.filter((r) => !times(r.id)) : []
  const free = fresh.length ? fresh : last && times(last.id) === 1 && !repeated ? [last] : []
  if (!free.length) return null
  const { id, name, photo } = free[Math.floor(chance(`${call.id}|quien`) * free.length)]
  return { ...call, rival: { id, name, photo }, by: 'rival', topics: studiedTopics(s), n: testLength(s, studyDay(new Date(now))) }
}
export function answerChallenge({ id, ...duel }: DuelEntry, yes: boolean) {
  update((s) => { s.duels[id] ??= { ...duel, [yes ? 'accepted' : 'declined']: Date.now() } })
  queueMicrotask(notifyTestRecorded)
}

/* ---------- jugar ---------- */
/** El test de un duelo, el mismo para los dos; si se dejó a medias, sigue por la misma pregunta */
export function duelTest({ id, rival, topics, n = MAX_LENGTH }: DuelEntry): QuizSpec {
  const saved = loadTest(duelSave(id))
  const subs = TOPICS.filter((t) => topics.includes(t.id)).flatMap((t) => t.subtopics.filter(hasContent))
  return { title: `Duelo con ${rival.name}`, scope: 'duelo', activities: saved?.activities ?? withSeed(id, () => buildSubsTest(subs, n)), completes: [], duel: id, saved }
}
export function playDuel(id: string, correct: number, total: number) {
  update((s) => { const d = s.duels[id]; if (d && !d.end) d.mine ??= { correct, total, at: Date.now() } })
}

/** Cuándo acepta un rival inventado y cuándo hace su test: a veces enseguida y, casi siempre, unas horas después */
const acceptsAt = (id: string, d: Duel) => d.at + chance(`${id}|acepta`) * 20 * MIN
const playsAt = (id: string, d: Duel) => d.accepted! + (chance(`${id}|pronto`) < .3 ? 10 + chance(`${id}|tarda`) * 40 : 120 + chance(`${id}|tarda`) * 18 * 60) * MIN

/** 1 si gano, -1 si pierdo y 0 si hay empate. Si al acabar el plazo solo lo ha hecho uno, gana ese; si no lo ha hecho nadie, nadie gana ni pierde. */
export const outcome = ({ mine, theirs }: Duel) => Math.sign((mine?.correct ?? -1) - (theirs?.correct ?? -1))

/** Pone los duelos al día: lo que ha hecho el rival y, si ya han jugado los dos o se ha acabado el tiempo, los puntos y el omamori por participar. */
export function refreshDuels(now = Date.now()) {
  const before = getState()
  const live = liveDuel(before.duels)
  if (!live) return
  const { id, ...old } = live
  const d: Duel = { ...old }
  if (!d.accepted && now >= acceptsAt(id, d)) d.accepted = Math.round(acceptsAt(id, d))
  if (d.accepted) {
    const at = Math.round(playsAt(id, d))
    const total = d.n ?? MAX_LENGTH
    if (!d.theirs && now >= at) d.theirs = { correct: botScore(d.rival.id, id, studyDay(new Date(at)), total), total, at }
    const done = d.mine && d.theirs ? Math.max(d.mine.at, d.theirs.at) : now >= deadline(d) ? deadline(d) : null
    if (done) {
      const won = outcome(d), month = studyDay(new Date(done)).slice(0, 7)
      // Nadie baja de cero en el mes: se quita lo que haya. Quien gana recibe siempre lo mismo.
      const lose = (xp: number) => 0 - Math.min(DUEL_LOSS, Math.max(0, xp))
      const bot = botsNow(new Date(done)).find((b) => b.id === d.rival.id)
      d.end = {
        at: done,
        xp: won > 0 ? DUEL_WIN : won < 0 ? lose(monthXp(before, month)) : 0,
        rivalXp: won < 0 ? DUEL_WIN : won > 0 ? lose((bot?.xp ?? 0) + rivalXp(before.duels, d.rival.id, month)) : 0,
      }
    }
  }
  if (d.accepted === old.accepted && d.theirs === old.theirs && !d.end) return
  update((s) => { s.duels[id] = d })
  if (d.end) {
    saveTest(duelSave(id), null)
    giveLevelPrizes(level(yearXp(before)).lv, level(yearXp(getState())).lv)
    if (d.mine) giveDuelOmamori(id)
  }
  queueMicrotask(notifyTestRecorded)
}

/* ---------- avisos ---------- */
/** Aviso sin ver: que ha terminado un duelo o que han aceptado mi reto. «duelo/final/<id>» o «duelo/aceptado/<id>», que se apunta en State.seen. */
export function duelNews({ duels, seen }: State): string | null {
  for (const [id, d] of Object.entries(duels)) {
    const key = `duelo/${d.end ? 'final' : 'aceptado'}/${id}`
    if ((d.end || (d.by === 'yo' && d.accepted && !d.mine)) && !seen.includes(key)) return key
  }
  return null
}

/* ---------- sincronizar ---------- */
const first = <T extends { at: number }>(a?: T, b?: T) => (a && b ? (b.at < a.at ? b : a) : a ?? b)
/** Une los duelos de dos dispositivos: de cada dato, el que ocurrió antes */
export function mergeDuels(R: Duels = {}, L: Duels = {}): Duels {
  const out: Duels = { ...R }
  for (const [id, l] of Object.entries(L)) {
    const r = R[id]
    if (!r) { out[id] = l; continue }
    const accepted = r.accepted && l.accepted ? Math.min(r.accepted, l.accepted) : r.accepted ?? l.accepted
    const mine = first(r.mine, l.mine), theirs = first(r.theirs, l.theirs)
    let end = first(r.end, l.end)
    // Uno lo dio por perdido sin saber que en el otro sí se había jugado: se vuelve a calcular
    if (end && mine && theirs && end.at !== Math.max(mine.at, theirs.at)) end = undefined
    out[id] = {
      rival: r.rival, by: r.by, at: r.at, topics: r.topics, ...(r.n && { n: r.n }),
      ...(accepted ? { accepted } : { declined: r.declined ?? l.declined }), ...(mine && { mine }), ...(theirs && { theirs }), ...(end && { end }),
    }
  }
  return out
}
