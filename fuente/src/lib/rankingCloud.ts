/**
 * Ranking entre personas con cuenta. Sale todo el mundo, menos quien pide lo contrario (inRanking). Cada usuario tiene como mucho dos entradas
 * con lo que ven los demás: `ranking/<uid>_0`, de los meses pares, y `ranking/<uid>_1`, de los impares. Así la del mes
 * pasado sigue ahí cuando los demás abren la app y reciben su premio. La experiencia la calcula el dispositivo: las
 * reglas (fuente/firestore.rules) ponen topes, pero no pueden saber si es verdad.
 */
import { collection, doc, documentId, getDocs, limit, orderBy, query, serverTimestamp, where, writeBatch, type Firestore, type QueryConstraint } from 'firebase/firestore/lite'
import { addMonths } from './badges'
import { giftOf } from './gifts'
import { inviteLinks } from './invite'
import { entryOf, FULL, type Entry, type Row } from './ranking'
import { getState, inRanking, studyDay } from './store'

export const rankingRefs = (db: Firestore, uid: string) => [0, 1].map((n) => doc(db, 'ranking', `${uid}_${n}`))

/** Días del mes en los que aún se puede corregir la entrada del anterior, con lo que se estudió sin conexión */
const GRACE_DAYS = 3
/** Las reglas dan el mes por empezado 10 horas antes que en la hora universal: en Oceanía hay que esperar un poco más allá de las 0:00 */
function opened(month: string) { return new Date(Date.now() + 10 * 60 * 60 * 1000).toISOString().slice(0, 7) >= month }
/** Lo que se publica. `ids`: mis identificadores de invitación, para que mis amigos me reconozcan */
type Published = Entry & { ids?: string[] }
/** Publica o quita mis entradas, solo si han cambiado desde `last` (lo último publicado). Devuelve lo que queda publicado. */
export async function publishRanking(db: Firestore, uid: string, last?: string): Promise<string | undefined> {
  const s = getState(), refs = rankingRefs(db, uid)
  if (!inRanking(s)) {
    if (!last) return undefined
    const batch = writeBatch(db)
    refs.forEach((r) => batch.delete(r))
    await batch.commit()
    return undefined
  }
  // Un código de regalo escrito como nombre es secreto y puede estar aún sin canjear
  const me = s.name && (await giftOf(s.name)) ? { ...s, name: '' } : s
  const today = studyDay(), month = today.slice(0, 7)
  const before: Published[] = last ? JSON.parse(last) : []
  const entries = opened(month) ? [entryOf(me, month)] : []
  if (+today.slice(8) <= GRACE_DAYS) {
    const past = entryOf(me, addMonths(month, -1))
    if (before.some((e) => e.month === past.month)) entries.push(past)
  }
  // Sin estudiar ese mes no se sale, menos quien llega invitado: sale desde que crea su cuenta
  const { by, mine } = inviteLinks(s.pearls)
  const shown: Published[] = entries.filter((e) => e.xp > 0 || (by && e.month === +month.replace('-', ''))).map((e) => (mine.length ? { ...e, ids: mine } : e))
  const changed = shown.filter((e) => !before.some((b) => JSON.stringify(b) === JSON.stringify(e)))
  // Con el progreso borrado, la de este mes sobra
  const gone = before.filter((b) => entries.some((e) => e.month === b.month) && !shown.some((e) => e.month === b.month))
  if (!changed.length && !gone.length) return JSON.stringify(shown)
  const commit = (list: Published[]) => {
    const batch = writeBatch(db)
    list.forEach((e) => batch.set(refs[e.month % 2], { ...e, updatedAt: serverTimestamp() }))
    gone.forEach((e) => batch.delete(refs[e.month % 2]))
    return batch.commit()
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
/**
 * Los demás en mi ranking del mes de `me`, FULL - 1 como mucho: primero mis amigos y después otras personas.
 * Quien ya estaba en el grupo sigue; si llega un amigo y no cabe, sale la persona desconocida que va última.
 * Las desconocidas son las siguientes a mí por identificador, que es al azar: así cada quien tiene su grupo y no todos el de los primeros.
 */
export async function loadPeople(db: Firestore, uid: string, me: Entry): Promise<Row[]> {
  const { known } = inviteLinks(getState().pearls), key = `${uid}|${me.month}|${known}`
  if (cache?.key === key && Date.now() - cache.at < FRESH_MS) return cache.rows
  const find = async (...q: QueryConstraint[]): Promise<Row[]> =>
    (await getDocs(query(collection(db, 'ranking'), ...q))).docs.map((d) => ({ ...(d.data() as Entry), id: d.id })).filter((r) => r.month === me.month && !r.id.startsWith(`${uid}_`))
  const group = loadGroup(uid), before = group.months[me.month] ?? []
  const stays = (r: Row) => +before.includes(r.id)

  const chunks = Array.from({ length: Math.ceil(known.length / IN_MAX) }, (_, i) => known.slice(i * IN_MAX, (i + 1) * IN_MAX))
  const found = await Promise.all(chunks.map((ids) => find(where('ids', 'array-contains-any', ids), limit(100))))
  const friends = [...new Map(found.flat().map((r) => [r.id, r])).values()].sort((a, b) => stays(b) - stays(a) || byScore(a, b))
  const isFriend = new Set(friends.map((r) => r.id))
  const rows = friends.slice(0, FULL - 1)

  const old = before.filter((id) => !isFriend.has(id))
  if (rows.length < FULL - 1 && old.length) rows.push(...(await find(where(documentId(), 'in', old), limit(IN_MAX))).sort(byScore).slice(0, FULL - 1 - rows.length))
  for (const side of ['>', '<'] as const) {
    if (rows.length >= FULL - 1) break
    const used = new Set([...isFriend, ...rows.map((r) => r.id)])
    const next = await find(where('month', '==', me.month), where(documentId(), side, `${uid}_`), orderBy(documentId()), limit(FULL + used.size))
    rows.push(...next.filter((r) => !used.has(r.id)).slice(0, FULL - 1 - rows.length))
  }

  // Solo hacen falta este mes y el pasado, hasta que se cierra
  const months = Object.fromEntries(Object.entries({ ...group.months, [me.month]: rows.map((r) => r.id) }).sort().slice(-2))
  try { localStorage.setItem(GROUP, JSON.stringify({ uid, months })) } catch { /* se elige otra vez en la próxima */ }
  cache = { key, at: Date.now(), rows }
  return rows
}
