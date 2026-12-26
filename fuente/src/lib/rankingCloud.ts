/**
 * Ranking entre personas con cuenta. Sale todo el mundo, menos quien pide lo contrario (inRanking). Cada usuario tiene como mucho dos entradas
 * con lo que ven los demás: `ranking/<uid>_0`, de los meses pares, y `ranking/<uid>_1`, de los impares. Así la del mes
 * pasado sigue ahí cuando los demás abren la app y reciben su premio. La experiencia la calcula el dispositivo: las
 * reglas (fuente/firestore.rules) ponen topes, pero no pueden saber si es verdad.
 */
import { collection, doc, getCount, getDocs, limit, orderBy, query, serverTimestamp, where, writeBatch, type Firestore } from 'firebase/firestore/lite'
import { addMonths } from './badges'
import { giftOf } from './gifts'
import { inviteLinks } from './invite'
import { entryOf, type Entry, type Row } from './ranking'
import { clipName, getState, inRanking, studyDay } from './store'

export const rankingRefs = (db: Firestore, uid: string) => [0, 1].map((n) => doc(db, 'ranking', `${uid}_${n}`))

/** Días del mes en los que aún se puede corregir la entrada del anterior, con lo que se estudió sin conexión */
const GRACE_DAYS = 3
/** Las reglas dan el mes por empezado 10 horas antes que en la hora universal: en Oceanía hay que esperar un poco más allá de las 0:00 */
function opened(month: string) { return new Date(Date.now() + 10 * 60 * 60 * 1000).toISOString().slice(0, 7) >= month }
const OLD_NAME_MAX = 24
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
  const before: Entry[] = last ? JSON.parse(last) : []
  const entries = opened(month) ? [entryOf(me, month)] : []
  if (+today.slice(8) <= GRACE_DAYS) {
    const past = entryOf(me, addMonths(month, -1))
    if (before.some((e) => e.month === past.month)) entries.push(past)
  }
  // Sin estudiar ese mes no se sale, menos quien llega invitado: sale desde que crea su cuenta
  const guest = !!inviteLinks(s.pearls).by
  const shown = entries.filter((e) => e.xp > 0 || (guest && e.month === +month.replace('-', '')))
  const changed = shown.filter((e) => !before.some((b) => JSON.stringify(b) === JSON.stringify(e)))
  // Con el progreso borrado, la de este mes sobra
  const gone = before.filter((b) => entries.some((e) => e.month === b.month && !shown.includes(e)))
  const commit = (list: Entry[], max?: number) => {
    const batch = writeBatch(db)
    list.forEach((e) => batch.set(refs[e.month % 2], { ...e, name: clipName(e.name, max), updatedAt: serverTimestamp() }))
    gone.forEach((e) => batch.delete(refs[e.month % 2]))
    return batch.commit()
  }
  if (!changed.length && !gone.length) return JSON.stringify(shown)
  try { await commit(changed) } catch (e) {
    // Las reglas publicadas pueden ser aún las que piden experiencia y solo admiten nombres de OLD_NAME_MAX
    const old = changed.filter((c) => c.xp > 0)
    if ((e as { code?: string })?.code !== 'permission-denied' || !changed.some((c) => c.xp <= 0 || c.name.length > OLD_NAME_MAX)) throw e
    if (old.length || gone.length) await commit(old, OLD_NAME_MAX)
    return JSON.stringify(shown.filter((e) => e.xp > 0))
  }
  return JSON.stringify(shown)
}

/** Cuántas personas se enseñan */
export const TOP = 50
/** Hasta dónde se cuenta el puesto; las reglas no dejan pasar de aquí */
export const COUNT_MAX = 500
export interface People { rows: Row[]; /** Mi puesto, si quedo por debajo de todos los que se enseñan */ myPlace?: number }

const FRESH_MS = 5 * 60 * 1000
let cache: { key: string; at: number; data: People } | undefined
/** Los demás en el mes de `me`, de mayor a menor. Gasta como mucho TOP + 1 lecturas de Firebase, y se guarda unos minutos. */
export async function loadPeople(db: Firestore, uid: string, me: Entry): Promise<People> {
  const key = `${uid}|${me.score}`
  if (cache?.key === key && Date.now() - cache.at < FRESH_MS) return cache.data
  const all = collection(db, 'ranking')
  const inMonth = where('score', '<', (me.month + 1) * 1e9)
  const { docs } = await getDocs(query(all, where('score', '>=', me.month * 1e9), inMonth, orderBy('score', 'desc'), limit(TOP)))
  const rows = docs.filter((d) => !d.id.startsWith(`${uid}_`)).map((d) => ({ ...(d.data() as Entry), id: d.id }))
  const data: People = { rows }
  if (docs.length === TOP && me.score < docs[TOP - 1].data().score) {
    data.myPlace = (await getCount(query(all, where('score', '>', me.score), inMonth, limit(COUNT_MAX)))).data().count + 1
  }
  cache = { key, at: Date.now(), data }
  return data
}
