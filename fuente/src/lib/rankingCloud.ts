/**
 * Ranking entre personas con cuenta. Sale siempre todo el que tenga cuenta, sin elegirlo; se dice al crearla y en los términos. Cada usuario tiene como mucho dos entradas
 * con lo que ven los demás: `ranking/<uid>_0`, de los meses pares, y `ranking/<uid>_1`, de los impares. Así la del mes
 * pasado sigue ahí cuando los demás abren la app y reciben su premio. La experiencia la calcula el dispositivo: las
 * reglas (fuente/firestore.rules) ponen topes, pero no pueden saber si es verdad.
 */
import { collection, doc, documentId, getDocs, limit, orderBy, query, serverTimestamp, setDoc, where, type Firestore, type QueryConstraint } from 'firebase/firestore/lite'
import { addMonths } from './badges'
import { isGiftCode } from './gifts'
import { inviteLinks } from './invite'
import { entryOf, FULL, idleEntry, type Entry, type Row } from './ranking'
import { getState, studyDay } from './store'

export const rankingRefs = (db: Firestore, uid: string) => [0, 1].map((n) => doc(db, 'ranking', `${uid}_${n}`))

/** Días del mes en los que aún se puede corregir la entrada del anterior, con lo que se estudió sin conexión */
const GRACE_DAYS = 3
/** Las reglas dan el mes por empezado 10 horas antes que en la hora universal: en Oceanía hay que esperar un poco más allá de las 0:00 */
function opened(month: string) { return new Date(Date.now() + 10 * 60 * 60 * 1000).toISOString().slice(0, 7) >= month }
/** Lo que se publica. `ids`: mis identificadores de invitación, para que mis amigos me reconozcan */
type Published = Entry & { ids?: string[] }
/** Publica mis entradas, solo si han cambiado desde `last` (lo último publicado). Devuelve lo que queda publicado. */
export async function publishRanking(db: Firestore, uid: string, last?: string): Promise<string | undefined> {
  const s = getState(), refs = rankingRefs(db, uid)
  // Un código de regalo escrito como nombre es secreto
  const me = s.name && (await isGiftCode(s.name)) ? { ...s, name: '' } : s
  const today = studyDay(), month = today.slice(0, 7)
  const before: Published[] = last ? JSON.parse(last) : []
  const entries = opened(month) ? [entryOf(me, month)] : []
  if (+today.slice(8) <= GRACE_DAYS) {
    const past = entryOf(me, addMonths(month, -1))
    if (before.some((e) => e.month === past.month)) entries.push(past)
  }
  const { mine } = inviteLinks(s.pearls)
  const shown: Published[] = entries.map((e) => (mine.length ? { ...e, ids: mine } : e))
  const changed = shown.filter((e) => !before.some((b) => JSON.stringify(b) === JSON.stringify(e)))
  if (!changed.length) return JSON.stringify(shown)
  // De una en una y antes la del mes que se cierra: si el servidor aún no admite la del nuevo, la otra queda puesta
  const commit = async (list: Published[]) => {
    for (const e of [...list].sort((a, b) => a.month - b.month)) await setDoc(refs[e.month % 2], { ...e, updatedAt: serverTimestamp() })
  }
  try { await commit(changed) } catch (e) {
    if ((e as { code?: string })?.code !== 'permission-denied' || !mine.length) throw e
    // Las reglas publicadas pueden ser aún las que no admiten `ids`: se reintenta en la próxima
    const plain = (l: Published[]) => l.map(({ ids: _, ...e }) => e)
    await commit(plain(changed))
    return JSON.stringify(plain(shown))
  }
  return JSON.stringify(shown)
}

/* ---------- con quién compito ---------- */
/** Mi grupo de cada mes, en este dispositivo: así no cambia sin motivo. Los identificadores son los de sus entradas. */
const GROUP = 'nihongo-ranking-grupo'
interface Group { uid: string; months: Record<string, string[]> }
const loadGroup = (uid: string): Group => {
  try { const g: Group = JSON.parse(localStorage.getItem(GROUP)!); if (g.uid === uid) return g } catch { /* no hay */ }
  return { uid, months: {} }
}
const byScore = (a: Row, b: Row) => b.score - a.score
/** Valores que admite Firestore en una consulta */
const IN_MAX = 30

const FRESH_MS = 5 * 60 * 1000
let cache: { key: string; at: number; rows: Row[] } | undefined
/** De quién es una entrada */
const owner = (id: string) => id.replace(/_[01]$/, '')
/**
 * Los demás en mi ranking del mes de `me`, FULL - 1 como mucho: primero mis amigos y después otras personas.
 * Quien ya estaba en el grupo sigue; si llega un amigo y no cabe, sale la persona desconocida que va última.
 * Las desconocidas son las siguientes a mí por identificador, que es al azar: así cada quien tiene su grupo y no todos el de los primeros.
 * En el mes en curso, los sitios que queden son para quien aún no ha abierto la app este mes, en el mismo orden: sale con 0 (idle), con lo último que publicó.
 */
export async function loadPeople(db: Firestore, uid: string, me: Entry): Promise<Row[]> {
  const { known } = inviteLinks(getState().pearls), key = `${uid}|${me.month}|${known}`
  if (cache?.key === key && Date.now() - cache.at < FRESH_MS) return cache.rows
  const now = +studyDay().slice(0, 7).replace('-', '') === me.month
  /** Una entrada por persona: la de este mes o, si no hay, la última */
  const find = async (...q: QueryConstraint[]): Promise<Row[]> => {
    const last = new Map<string, Row>()
    for (const d of (await getDocs(query(collection(db, 'ranking'), ...q))).docs) {
      const r: Row = { ...(d.data() as Entry), id: d.id }, who = owner(r.id)
      if (who !== uid && r.month <= me.month && r.month > (last.get(who)?.month ?? 0)) last.set(who, r)
    }
    // El identificador es ya el de la entrada que tendrá este mes: al publicarla, sigue siendo la misma persona
    return [...last].flatMap(([who, r]) => (r.month === me.month ? r : now ? { ...idleEntry(r, me.month), id: `${who}_${me.month % 2}`, idle: true } : []))
  }
  const group = loadGroup(uid), before = group.months[me.month] ?? []
  const stays = (r: Row) => +before.includes(r.id)

  const chunks = Array.from({ length: Math.ceil(known.length / IN_MAX) }, (_, i) => known.slice(i * IN_MAX, (i + 1) * IN_MAX))
  const found = await Promise.all(chunks.map((ids) => find(where('ids', 'array-contains-any', ids), limit(100))))
  const all = new Map<string, Row>()
  for (const r of found.flat()) if (!all.has(r.id) || !r.idle) all.set(r.id, r)
  const friends = [...all.values()].sort((a, b) => stays(b) - stays(a) || byScore(a, b))
  const isFriend = new Set(friends.map((r) => r.id))
  const rows = friends.filter((r) => !r.idle).slice(0, FULL - 1), idle = friends.filter((r) => r.idle)
  const add = (list: Row[]) => {
    for (const r of list) {
      const was = idle.findIndex((x) => x.id === r.id)
      if (rows.some((x) => x.id === r.id) || (isFriend.has(r.id) && was < 0) || (r.idle && was >= 0)) continue
      if (r.idle) { idle.push(r); continue }
      if (was >= 0) idle.splice(was, 1)
      if (rows.length < FULL - 1) rows.push(r)
    }
  }

  const old = before.filter((id) => !isFriend.has(id))
  if (rows.length < FULL - 1 && old.length) add((await find(where(documentId(), 'in', old.flatMap((id) => [0, 1].map((n) => `${owner(id)}_${n}`)).slice(0, IN_MAX)), limit(IN_MAX))).sort(byScore))
  const near = async (each: number, ...q: QueryConstraint[]) => {
    for (const side of ['>', '<'] as const) {
      if (rows.length + (each > 1 ? idle.length : 0) >= FULL - 1) break
      add(await find(...q, where(documentId(), side, `${uid}_`), orderBy(documentId()), limit(each * (FULL + isFriend.size + rows.length + idle.length))))
    }
  }
  await near(1, where('month', '==', me.month))
  if (now) await near(2) // ya están todas las de este mes: cada persona tiene dos entradas como mucho
  rows.push(...idle.slice(0, FULL - 1 - rows.length))

  // Solo hacen falta este mes y el pasado, hasta que se cierra
  const months = Object.fromEntries(Object.entries({ ...group.months, [me.month]: rows.map((r) => r.id) }).sort().slice(-2))
  try { localStorage.setItem(GROUP, JSON.stringify({ uid, months })) } catch { /* se elige otra vez en la próxima */ }
  cache = { key, at: Date.now(), rows }
  return rows
}
