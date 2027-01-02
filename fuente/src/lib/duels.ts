/**
 * Duelos del ranking: dos jugadores hacen un test, cada uno de lo que ha estudiado y con las mismas preguntas, y quien acierte más gana puntos y el otro los pierde.
 * El test de quien reta empieza al enviar el reto, sin esperar respuesta; el del otro, al aceptar. Los dos pueden salir y acabarlo más tarde, dentro del plazo. Si el retado rechaza, quien reta gana DUEL_DECLINED y el omamori.
 * Con un duelo en marcha no se puede retar, pero otros rivales sí pueden retarme: así puede haber varios a la vez, uno como mucho con cada rival.
 * Cada duelo es una entrada de State.duels que solo va ganando datos: reto, aceptado o rechazado, mi resultado, el del rival y el final (end).
 * A un reto de un rival se puede responder «Ahora no» (later): desde entonces hay DUEL_HOURS para aceptarlo y hacer el test, y a las REMIND_HOURS se recuerda. Sin respuesta, cuenta como rechazado.
 * Los puntos se cuentan desde `end` (periodXp, en store.ts) y no se suman a State.xp, así que al sincronizar no se repiten.
 * Los rivales inventados responden y juegan solos: refreshDuels apunta lo que ya han hecho, con las horas y los aciertos fijados por el id del duelo.
 * Con personas de verdad, esos mismos datos (accepted, declined, theirs) llegarían de sus dispositivos.
 */
import { TOPICS, topicsOf } from '../data/topics'
import type { QuizSpec } from '../components/Quiz'
import { addDays, weekOf } from './badges'
import { botScore, botsNow, chance } from './bots'
import { saveTest } from './jlpt'
import { hasContent } from './lesson'
import { giveLevelPrizes } from './levels'
import { buildSubsTest } from './mix'
import { neutral } from './traps'
import { MAX_LENGTH, testLength } from './pace'
import { dropUnfinished, duelKey, resume, unfinishedOf } from './unfinished'
import { giveDuelOmamori } from './pearls'
import { entryOf, ME, standings } from './ranking'
import { getState, level, monthXp, notifyTestRecorded, studyDay, update, totalXp, type State } from './store'

/** Puntos que pierde quien pierde, y los que se lleva quien gana: el triple, aunque el otro tuviera menos que perder */
export const DUEL_LOSS = 100, DUEL_WIN = 3 * DUEL_LOSS
/** Puntos de cada uno si empatan. Si nadie ha hecho el test, no hay empate que premiar */
export const DUEL_DRAW = 100
/** Puntos de quien reta si el otro rechaza el duelo */
export const DUEL_DECLINED = 100
/** Horas para hacer el test: quien reta, desde que envía el reto; el retado, desde que acepta o dice «Ahora no» */
export const DUEL_HOURS = 24
/** Horas desde «Ahora no» hasta el recordatorio */
const REMIND_HOURS = 12
const MIN = 60_000, HOUR = 60 * MIN
/** Los duelos empezados antes de este momento conservan el plazo de entonces, 48 horas */
const OLD_HOURS = 48, OLD_UNTIL = Date.UTC(2026, 11, 25, 0, 30)

export interface Rival { id: string; name: string; photo: string }
interface Score { correct: number; total: number; at: number }
export interface Duel {
  rival: Rival
  /** Quién retó */
  by: 'yo' | 'rival'
  /** Cuándo se envió el reto */
  at: number
  /** Temas de los que sale mi test: los que había empezado al crear el duelo */
  topics: string[]
  /** Preguntas de los dos tests: las que me tocaban al crear el duelo. Sin valor, MAX_LENGTH */
  n?: number
  /** Cuándo dije «Ahora no» a su reto */
  later?: number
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

/** Donde guardaban su test las versiones anteriores: se borra al acabar el duelo */
const duelSave = (id: string) => `duelo-${id}`
const startOf = (d: Duel) => (d.by === 'yo' ? d.at : d.later ?? d.accepted ?? d.at)
export const deadline = (d: Duel) => startOf(d) + (startOf(d) < OLD_UNTIL ? OLD_HOURS : DUEL_HOURS) * HOUR
/** Los que están en marcha o a la espera de respuesta, como mucho uno con cada rival: primero los que tienen mi test por hacer y, entre ellos, los que acaban antes */
export const liveDuels = (duels: Duels): DuelEntry[] =>
  Object.entries(duels).filter(([, d]) => !d.end && !d.declined).map(([id, d]) => ({ ...d, id })).sort((a, b) => +!!a.mine - +!!b.mine || deadline(a) - deadline(b))
/** El duelo en el que estoy, que no me deja retar: uno que he enviado o que he aceptado. Un reto por responder aún no lo es */
export const inDuel = (duels: Duels) => liveDuels(duels).find((d) => !duelAsks(d))
const liveWith = (duels: Duels, rival: string) => liveDuels(duels).find((d) => d.rival.id === rival)
/** Cuántos duelos tienen mi test por hacer: se avisa en la pestaña Perfil */
export const duelsWaiting = (duels: Duels) => liveDuels(duels).filter((d) => !d.mine).length
/** Si es el reto de un rival que dejé para luego y sigue sin respuesta */
export const duelAsks = (d: Duel) => d.by === 'rival' && !d.accepted && !d.declined && !d.end
/** Lo que un rival ha ganado o perdido conmigo ese mes */
export const rivalXp = (duels: Duels, id: string, month: string) =>
  Object.values(duels).reduce((n, d) => n + (d.rival.id === id && d.end && studyDay(new Date(d.end.at)).startsWith(month) ? d.end.rivalXp : 0), 0)

/** Días en los que un rival ha hecho el test de un duelo conmigo: le cuentan para la racha, como cualquier otro test */
export const rivalDays = (duels: Duels, id: string, now = Date.now()) =>
  Object.values(duels).flatMap((d) => (d.rival.id === id && d.theirs && d.theirs.at <= now ? [studyDay(new Date(d.theirs.at))] : []))

/** Los temas de N5 y N4 que se han empezado; si no hay ninguno, el primero */
function studiedTopics({ completed }: State) {
  const ids = Object.keys(completed)
  const list = [...topicsOf('N5'), ...topicsOf('N4')]
  const mine = list.filter((t) => ids.some((id) => id.startsWith(t.id))).map((t) => t.id)
  return mine.length ? mine : [list[0].id]
}

/* ---------- retar ---------- */
const week = (t: number) => weekOf(studyDay(new Date(t)))
/** Un reto mío rechazado también cuenta: si no, se podría repetir por los puntos */
const metThisWeek = (duels: Duels, id: string, now: number) => Object.values(duels).some((d) => d.rival.id === id && (d.by === 'yo' || !d.declined) && week(d.at) === week(now))
/** Por qué no se puede retar ahora a ese rival */
export function whyNot(duels: Duels, rival: Rival, now = Date.now()): string | null {
  const live = liveWith(duels, rival.id)
  if (live && duelAsks(live)) return `${rival.name} ya te ha retado a un duelo. Respóndele en Perfil.`
  const busy = inDuel(duels)
  if (busy) return `Ya estás en un duelo con ${busy.rival.name}. Cuando termine podrás retar a otro rival. Mientras tanto, otros sí pueden retarte a ti.`
  return metThisWeek(duels, rival.id, now) ? `Ya has tenido un duelo con ${rival.name} esta semana. Podrás volver a retarle el lunes.` : null
}
/** Envía el reto y lo devuelve, para poder hacer el test al momento */
export function sendDuel({ id, name, photo }: Rival): DuelEntry | null {
  const s = getState(), at = Date.now()
  if (whyNot(s.duels, { id, name, photo }, at)) return null
  const key = `yo-${at}`, duel: Duel = { rival: { id, name, photo }, by: 'yo', at, topics: studiedTopics(s), n: testLength(s) }
  update((x) => { x.duels[key] = duel })
  queueMicrotask(notifyTestRecorded)
  return { ...duel, id: key }
}

/** Retos de los rivales en una semana: uno cada uno y WEEK_CALLS entre todos. El último de la clasificación puede repetir, y el suyo va aparte. */
export const WEEK_CALLS = 3
/** Días de la semana (0 es el lunes) en los que puede llegar un reto. Cada uno espera hasta el siguiente, así que no se acumulan. */
const CALL_DAYS = [0, 2, 4, 6]
/** Descanso desde que se rechaza un reto o termina un duelo hasta el siguiente reto */
const REST = 12 * HOUR

/** El reto de un rival que está por responder: solo retan los que voy superando en el ranking del mes, y ya han hecho su test. No se guarda hasta que se responde. */
export function challengeNow(s: State, now = Date.now()): DuelEntry | null {
  if (!s.days.length) return null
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
  const free = (fresh.length ? fresh : last && times(last.id) === 1 && !repeated ? [last] : []).filter((r) => !liveWith(s.duels, r.id))
  if (!free.length) return null
  const { id, name, photo } = free[Math.floor(chance(`${call.id}|quien`) * free.length)]
  const n = testLength(s, studyDay(new Date(now)))
  return { ...call, rival: { id, name, photo }, by: 'rival', topics: studiedTopics(s), n, theirs: botPlays(id, call.id, call.at, n) }
}
const declinedAt = (at: number) => ({ declined: at, end: { at, xp: 0, rivalXp: DUEL_DECLINED } })
/** Responde al reto de un rival, nuevo o dejado para luego. Devuelve el duelo si queda aceptado; no se puede si ya se ha respondido o se ha pasado el plazo. */
export function answerChallenge({ id, ...duel }: DuelEntry, answer: 'accept' | 'decline' | 'later'): DuelEntry | null {
  const at = Date.now(), old: Duel = getState().duels[id] ?? duel
  if (!duelAsks(old) || (old.later && at >= deadline(old))) return null
  const next: Duel = { ...old, ...(answer === 'accept' ? { accepted: at } : answer === 'decline' ? declinedAt(at) : { later: old.later ?? at }) }
  update((s) => { s.duels[id] = next })
  queueMicrotask(notifyTestRecorded)
  return answer === 'accept' ? { ...next, id } : null
}

/* ---------- jugar ---------- */
/** Mi test de un duelo; si está a medias, sigue por la misma pregunta */
export function duelTest({ id, rival, topics, n = MAX_LENGTH }: DuelEntry): QuizSpec {
  const left = unfinishedOf(duelKey(id))
  if (left) return resume(left)
  const subs = TOPICS.filter((t) => topics.includes(t.id)).flatMap((t) => t.subtopics.filter(hasContent))
  return { title: `Duelo con ${rival.name}`, scope: 'duelo', activities: neutral(() => buildSubsTest(subs, n)), completes: [], duel: id }
}
export function playDuel(id: string, correct: number, total: number) {
  update((s) => { const d = s.duels[id]; if (d && !d.end) d.mine ??= { correct, total, at: Date.now() } })
}

/** Aciertos del rival tras 0, 1, 2… preguntas, para compararlos con los míos durante el test. De su test solo se guarda el total, así que en cuáles acertó se reparte al azar, siempre igual en el mismo duelo, y al final suma lo que de verdad sacó. */
export function rivalHits(id: string, { correct, total }: Pick<Score, 'correct' | 'total'>, n = total): number[] {
  const order = Array.from({ length: total }, (_, i) => ({ i, at: chance(`${id}|pregunta|${i}`) })).sort((a, b) => a.at - b.at)
  const right = new Set(order.slice(0, correct).map((x) => x.i))
  return Array.from({ length: n + 1 }, (_, k) => { const upTo = Math.round((k / n) * total); return [...right].filter((i) => i < upTo).length })
}

/** Un rival inventado rechaza uno de cada siete retos */
const declines = (id: string) => chance(`${id}|rechaza`) < 1 / 7
/** Cuándo responde y cuándo hace su test: casi siempre al aceptar y, si lo deja para más tarde, antes de que acabe el plazo */
const answersAt = (id: string, d: Duel) => d.at + chance(`${id}|acepta`) * 20 * MIN
const playsAt = (id: string, d: Duel) => d.accepted! + (chance(`${id}|pronto`) < .7 ? 4 + chance(`${id}|tarda`) * 8 : 120 + chance(`${id}|tarda`) * 18 * 60) * MIN
const botPlays = (rival: string, id: string, at: number, total: number): Score => ({ correct: botScore(rival, id, total), total, at })

/** 1 si gano, -1 si pierdo y 0 si hay empate. Si al acabar el plazo solo lo ha hecho uno, gana ese; si no lo ha hecho nadie, nadie gana ni pierde. Si el retado rechaza, gana quien reta. */
export const outcome = ({ by, declined, mine, theirs }: Duel) => declined ? (by === 'yo' ? 1 : -1) : Math.sign((mine?.correct ?? -1) - (theirs?.correct ?? -1))

/** Pone los duelos al día: lo que ha hecho el rival y, si ya han jugado los dos o se ha acabado el tiempo, los puntos y el omamori por participar. */
export const refreshDuels = (now = Date.now()) => liveDuels(getState().duels).forEach((d) => refreshDuel(d, now))
function refreshDuel({ id, ...old }: DuelEntry, now: number) {
  const before = getState()
  const d: Duel = { ...old }
  if (duelAsks(d)) {
    if (now < deadline(d)) return
    update((s) => { s.duels[id] = { ...d, ...declinedAt(deadline(d)) } })
    return queueMicrotask(notifyTestRecorded)
  }
  const answered = Math.round(answersAt(id, d))
  if (!d.accepted && now >= answered) {
    if (declines(id)) Object.assign(d, { declined: answered, end: { at: answered, xp: DUEL_DECLINED, rivalXp: 0 } })
    else d.accepted = answered
  }
  if (d.accepted) {
    const at = Math.round(playsAt(id, d))
    if (!d.theirs && now >= at) d.theirs = botPlays(d.rival.id, id, at, d.n ?? MAX_LENGTH)
    const done = d.mine && d.theirs ? Math.max(d.mine.at, d.theirs.at) : now >= deadline(d) ? deadline(d) : null
    if (done) {
      const won = outcome(d), month = studyDay(new Date(done)).slice(0, 7)
      // Nadie baja de cero en el mes: se quita lo que haya. Quien gana recibe siempre lo mismo.
      const lose = (xp: number) => 0 - Math.min(DUEL_LOSS, Math.max(0, xp))
      const draw = d.mine && d.theirs ? DUEL_DRAW : 0
      const bot = botsNow(new Date(done)).find((b) => b.id === d.rival.id)
      d.end = {
        at: done,
        xp: won > 0 ? DUEL_WIN : won < 0 ? lose(monthXp(before, month)) : draw,
        rivalXp: won < 0 ? DUEL_WIN : won > 0 ? lose((bot?.xp ?? 0) + rivalXp(before.duels, d.rival.id, month)) : draw,
      }
    }
  }
  if (d.accepted === old.accepted && d.theirs === old.theirs && !d.end) return
  update((s) => { s.duels[id] = d })
  if (d.end) {
    saveTest(duelSave(id), null)
    dropUnfinished(duelKey(id))
    giveLevelPrizes(level(totalXp(before)).lv, level(totalXp(getState())).lv)
    if (d.mine || d.declined) giveDuelOmamori(id)
  }
  queueMicrotask(notifyTestRecorded)
}

/* ---------- avisos ---------- */
/** Aviso sin ver: que ha terminado un duelo, que han rechazado mi reto, que lo han aceptado y me falta el test, o el recordatorio de un reto dejado para luego. «duelo/final/<id>», «duelo/aceptado/<id>» o «duelo/recuerda/<id>», que se apunta en State.seen. */
export function duelNews({ duels, seen }: State, now = Date.now()): string | null {
  // El que acabo de jugar, el primero: su resultado se espera al salir del test
  for (const [id, d] of Object.entries(duels).sort(([, a], [, b]) => (b.end && b.mine?.at || 0) - (a.end && a.mine?.at || 0))) {
    if (d.by === 'rival' && d.declined) continue
    const remind = duelAsks(d) && now >= startOf(d) + REMIND_HOURS * HOUR
    const key = `duelo/${d.end ? 'final' : remind ? 'recuerda' : 'aceptado'}/${id}`
    if ((d.end || remind || (d.by === 'yo' && d.accepted && !d.mine)) && !seen.includes(key)) return key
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
    const later = Math.min(r.later ?? Infinity, l.later ?? Infinity)
    const mine = first(r.mine, l.mine), theirs = first(r.theirs, l.theirs)
    // Si en uno se rechazó y en el otro se aceptó, vale lo aceptado
    const endOf = (d: Duel) => (accepted && d.declined ? undefined : d.end)
    let end = first(endOf(r), endOf(l))
    // Uno lo dio por perdido sin saber que en el otro sí se había jugado: se vuelve a calcular
    if (end && mine && theirs && end.at !== Math.max(mine.at, theirs.at)) end = undefined
    out[id] = {
      rival: r.rival, by: r.by, at: r.at, topics: r.topics, ...(r.n && { n: r.n }), ...(later < Infinity && { later }),
      ...(accepted ? { accepted } : { declined: r.declined ?? l.declined }), ...(mine && { mine }), ...(theirs && { theirs }), ...(end && { end }),
    }
  }
  return out
}
