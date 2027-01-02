/**
 * Amigos, entre personas con cuenta. Todo está en la nube (reglas: fuente/firestore.rules); aquí solo queda una copia de lo último que se vio, para abrir sin esperar y sin conexión.
 *   amigos/<uid>_<uid>     una por pareja, con los dos uid en orden: quién invitó (`de`), a quién (`para`) y cómo está (`estado`)
 *   saludos/<de>_<para>_<tipo>   los gestos que se mandan (corazón, aplauso o risa). Uno de cada como mucho, hasta que el otro abre la ficha de quien los manda
 *   perfiles/<uid>         desde cuándo es usuario; lo ve cualquiera que tenga cuenta
 *   actividad/<uid>        sus tres últimos tests; solo los ven sus amigos, y solo se publica si tiene alguno
 * El nombre, la foto y los resultados del mes salen de su entrada del ranking, que ya ven todos.
 * Una invitación se manda desde el ranking o sola, entre quien entró con el enlace de alguien y quien se lo mandó: la crea el dispositivo del que antes sincroniza (befriendInviter y befriendInvited).
 * Mientras no se conteste no se puede mandar otra; si se rechaza, sí (usuario, 2027-01-02): vuelve a salir «Invitar a ser amigos», sin más aviso.
 * Si las reglas publicadas aún no tienen estas colecciones, `on` es falso y no se enseña nada de esto.
 */
import { useSyncExternalStore } from 'react'
import { collection, deleteDoc, doc, documentId, getDoc, getDocs, limit, query, runTransaction, serverTimestamp, setDoc, updateDoc, where, type Firestore, type Timestamp } from 'firebase/firestore/lite'
import { inviteLinks } from './invite'
import { idleEntry, type Entry } from './ranking'
import { getState, markSeen, studyDay } from './store'

/** En orden de aparición; se enseñan así también al juntarlos */
export const GESTURES = ['corazon', 'aplauso', 'risa'] as const
export type Gesture = (typeof GESTURES)[number]
export interface Greeting { from: string; kind: Gesture; at: number }
/** Cómo estoy con alguien. `rechazada`: le dije que no. `negada`: me lo dijo a mí y puedo volver a invitarle */
export type Bond = 'amigo' | 'enviada' | 'negada' | 'recibida' | 'rechazada'
/** Alguien y lo que se ve de su mes */
export interface Person { uid: string; name: string; photo: string; xp: number; streak: number; level: number }
export interface Friend extends Person { at: number }

interface Saved {
  uid?: string
  /** Las reglas lo permiten y ya se ha cargado alguna vez */
  on?: boolean
  bonds: Record<string, { is: Bond; at: number }>
  people: Record<string, Entry>
  greetings: Greeting[]
  /** Los que ya han salido flotando en este dispositivo */
  floated: string[]
  /** Lo último publicado de perfiles y actividad, para no repetirlo */
  sent?: { since?: string; tests?: string }
}
const KEY = 'nihongo-amigos'
const blank = (): Saved => ({ bonds: {}, people: {}, greetings: [], floated: [] })
const load = (): Saved => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return blank() } }
let saved = load()
const listeners = new Set<() => void>()
function set(p: Partial<Saved>) {
  saved = { ...saved, ...p }
  try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* solo es una copia */ }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
const useSaved = () => useSyncExternalStore(subscribe, () => saved)

/* ---------- lo que se enseña ---------- */
const greetingId = (g: Greeting) => `${g.from}/${g.kind}/${g.at}`
const personOf = (s: Saved, uid: string): Person => {
  const month = +studyDay().slice(0, 7).replace('-', ''), e = s.people[uid]
  // Quien aún no ha abierto la app este mes va con 0
  const { name, photo, xp, streak, level } = !e ? { name: 'Alguien', photo: '', xp: 0, streak: 0, level: 1 } : e.month === month ? e : idleEntry(e, month)
  return { uid, name, photo, xp, streak, level }
}
const listOf = (s: Saved, is: Bond): Friend[] => Object.entries(s.bonds).filter(([, b]) => b.is === is).map(([uid, b]) => ({ ...personOf(s, uid), at: b.at }))
/** Gestos de mis amigos que aún no han salido flotando */
const freshOf = (s: Saved) => s.greetings.filter((g) => s.bonds[g.from]?.is === 'amigo' && !s.floated.includes(greetingId(g)))
export function useFriends() {
  const s = useSaved()
  return {
    on: !!s.on,
    /** Quien más experiencia lleva este mes, primero */
    friends: listOf(s, 'amigo').sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name)),
    requests: listOf(s, 'recibida').sort((a, b) => b.at - a.at),
    fresh: freshOf(s),
    /** Gestos que me ha mandado y no he visto en su ficha */
    from: (uid: string) => s.greetings.filter((g) => g.from === uid),
    bond: (uid: string) => s.bonds[uid]?.is,
  }
}
/** Cuántas cosas esperan: invitaciones por contestar y amigos que han mandado algo. Para el aviso rojo de Perfil */
export const useFriendsWaiting = () => useSyncExternalStore(subscribe, () => !saved.on ? 0 : listOf(saved, 'recibida').length + new Set(freshOf(saved).map((g) => g.from)).size)
/** La invitación que toca enseñar en una ventana (State.seen), de la más antigua a la más reciente. Con su fecha: si se vuelve a invitar, vuelve a salir */
export const requestKey = (uid: string) => `amistad/${uid}/${saved.bonds[uid]?.at}`
export const useNewRequest = (seen: string[]) => useSyncExternalStore(subscribe, () => (saved.on ? listOf(saved, 'recibida').sort((a, b) => a.at - b.at).find((r) => !seen.includes(requestKey(r.uid)))?.uid : undefined))
export const personNow = (uid: string) => personOf(saved, uid)
export const markFloated = (list: Greeting[]) => {
  // Solo hace falta recordar los que siguen en la nube
  const live = new Set(saved.greetings.map(greetingId))
  set({ floated: [...new Set([...saved.floated, ...list.map(greetingId)])].filter((id) => live.has(id)) })
}

/* ---------- nube ---------- */
let session: { db: Firestore; uid: string; /** Cuándo se creó la cuenta */ born?: string } | undefined
const denied = (e: unknown) => (e as { code?: string })?.code === 'permission-denied'
const pairId = (a: string, b: string) => [a, b].sort().join('_')
const ms = (t: unknown) => (t as Timestamp | null)?.toMillis?.() ?? Date.now()
/** Amistades que se leen como mucho */
const MAX = 200
/** Dos entradas del ranking por persona, y Firestore admite 30 valores por consulta */
const PER_QUERY = 15

const FRESH_MS = 60_000
let at = 0
/** Quién me invitó y a quiénes he invitado con mi enlace, según la última vez que se miró. Quien me invitó consta al recibir las perlas de bienvenida, a veces segundos después de crear la cuenta: entonces no se espera a FRESH_MS, o su invitación no saldría hasta volver a abrir la app */
let links: string | undefined
/** Al salir de la cuenta */
export function forgetFriends() { session = undefined; at = 0; links = undefined; saved = blank(); set({}) }

/** Se llama al sincronizar */
export async function syncFriends(db: Firestore, uid: string, born?: string) {
  session = { db, uid, born }
  if (saved.uid !== uid) { at = 0; saved = blank(); set({ uid }) }
  const { by, invited } = inviteLinks(getState().pearls), now = [by?.de, ...invited].join()
  if (Date.now() - at < FRESH_MS && now === links) return
  at = Date.now(); links = now
  try {
    await befriendInviter(db, uid)
    await befriendInvited(db, uid)
    await refresh()
    await publish(db, uid)
  } catch (e) {
    at = 0
    if (denied(e) && session?.uid === uid && !saved.on) return // las reglas nuevas aún no están puestas
    throw e
  }
}

export async function refresh() {
  if (!session) return
  const { db, uid } = session
  const [pairs, greetings] = await Promise.all([
    getDocs(query(collection(db, 'amigos'), where('uids', 'array-contains', uid), limit(MAX))),
    getDocs(query(collection(db, 'saludos'), where('para', '==', uid), limit(MAX))),
  ])
  const bonds: Saved['bonds'] = {}
  pairs.forEach((d) => {
    const { de, para, estado, at } = d.data(), mine = de === uid
    bonds[mine ? para : de] = { is: estado === 'si' ? 'amigo' : estado === 'no' ? (mine ? 'negada' : 'rechazada') : mine ? 'enviada' : 'recibida', at: ms(at) }
  })
  const ids = Object.keys(bonds).filter((u) => bonds[u].is === 'amigo' || bonds[u].is === 'recibida')
  const people: Saved['people'] = {}
  const found = await Promise.all(Array.from({ length: Math.ceil(ids.length / PER_QUERY) }, (_, i) =>
    getDocs(query(collection(db, 'ranking'), where(documentId(), 'in', ids.slice(i * PER_QUERY, (i + 1) * PER_QUERY).flatMap((u) => [`${u}_0`, `${u}_1`])), limit(2 * PER_QUERY)))))
  for (const d of found.flatMap((f) => f.docs)) {
    const who = d.id.replace(/_[01]$/, ''), e = d.data() as Entry
    if (e.month > (people[who]?.month ?? 0)) people[who] = { name: e.name, photo: e.photo, month: e.month, xp: e.xp, streak: e.streak, level: e.level, score: e.score }
  }
  if (session?.uid !== uid) return // ha salido mientras tanto
  set({ on: true, bonds, people, greetings: greetings.docs.map((d) => ({ from: d.data().de, kind: d.data().tipo, at: ms(d.data().at) })) })
}

export interface LastTest { title: string; correct: number; total: number; at: number }
/** Mis tres últimos tests, como los ven mis amigos */
const lastTests = (): LastTest[] => getState().tests.slice(-3).reverse().map((t) => ({ title: t.scopeTitle.replace('Test Real JLPT', 'Test JLPT').slice(0, 120), correct: t.correct, total: t.total, at: t.at }))

async function publish(db: Firestore, uid: string) {
  const born = session?.born
  const since = [getState().days[0], born && new Date(born).toLocaleDateString('sv')].filter(Boolean).sort()[0]?.slice(0, 7)
  if (since && since !== saved.sent?.since) { await setDoc(doc(db, 'perfiles', uid), { desde: since }); set({ sent: { ...saved.sent, since } }) }
  const ref = doc(db, 'actividad', uid)
  if (Object.values(saved.bonds).some((b) => b.is === 'amigo')) {
    const tests = JSON.stringify(lastTests())
    if (tests !== saved.sent?.tests) { await setDoc(ref, { tests, at: serverTimestamp() }); set({ sent: { ...saved.sent, tests } }) }
  } else if (saved.sent?.tests) { await deleteDoc(ref); set({ sent: { ...saved.sent, tests: undefined } }) }
}

/** State.seen: ya se pidió la amistad de quien me invitó. Así no vuelve si después se deja de ser amigos */
const LINKED = 'amistad/enlace'
/** Quien entró con el enlace de alguien y ha creado su cuenta recibe su invitación de amistad. La escribe su propio dispositivo, para no esperar a que el otro abra la app; las reglas comprueban que es quien le invitó */
async function befriendInviter(db: Firestore, uid: string) {
  const s = getState(), { by } = inviteLinks(s.pearls)
  if (!by || s.seen.includes(LINKED)) return
  const found = await getDocs(query(collection(db, 'ranking'), where('ids', 'array-contains', by.de), limit(4)))
  const who = found.docs.map((d) => d.id.replace(/_[01]$/, '')).find((u) => u !== uid)
  if (!who) return // quien invitó aún no tiene cuenta
  try { await ask(db, who, uid) } catch (e) {
    if (denied(e)) return // su invitación aún no consta, o faltan las reglas: se reintenta en la próxima
    throw e
  }
  markSeen(LINKED)
}
/** Lo mismo desde el otro lado: a quien entró con mi enlace le llega mi invitación, aunque no haya vuelto a abrir la app. Una vez por persona */
async function befriendInvited(db: Firestore, uid: string) {
  const s = getState(), left = inviteLinks(s.pearls).invited.filter((id) => !s.seen.includes(`${LINKED}/${id}`))
  for (let i = 0; i < left.length; i += 30) { // Firestore admite 30 valores por consulta
    const ids = left.slice(i, i + 30)
    const found = await getDocs(query(collection(db, 'ranking'), where('ids', 'array-contains-any', ids), limit(100)))
    const who = new Map(found.docs.map((d) => [d.id.replace(/_[01]$/, ''), d.data().ids as string[]]))
    for (const [u, theirs] of who) {
      if (u !== uid) try { await ask(db, uid, u) } catch (e) { if (denied(e)) continue; throw e }
      ids.filter((id) => theirs.includes(id)).forEach((id) => markSeen(`${LINKED}/${id}`))
    }
  }
}
/** Crea la invitación si no hay nada entre los dos. Devuelve lo que ya hubiera */
const ask = (db: Firestore, de: string, para: string) => runTransaction(db, async (tx) => {
  const ref = doc(db, 'amigos', pairId(de, para)), old = await tx.get(ref)
  if (old.exists()) return old.data()
  tx.set(ref, { uids: [de, para].sort(), de, para, estado: 'pendiente', at: serverTimestamp() })
  return undefined
})

/* ---------- lo que se puede hacer: devuelven si ha salido bien ---------- */
async function act(fn: (db: Firestore, uid: string) => Promise<unknown>): Promise<boolean> {
  if (!session || navigator.onLine === false) return false
  const { db, uid } = session
  try { await fn(db, uid) } catch { return false }
  void refresh().then(() => publish(db, uid)).catch(() => {}) // lo que ha cambiado ya se enseña; si falla, al sincronizar
  return true
}
const setBond = (uid: string, is?: Bond) => {
  const { [uid]: _, ...rest } = saved.bonds
  set({ bonds: is ? { ...rest, [uid]: { is, at: Date.now() } } : rest })
}
/** Contesta a la invitación de alguien */
export const answer = (who: string, yes: boolean) => act(async (db, uid) => {
  await updateDoc(doc(db, 'amigos', pairId(who, uid)), { estado: yes ? 'si' : 'no', at: serverTimestamp() })
  setBond(who, yes ? 'amigo' : 'rechazada')
})
/** Invita a alguien. Si ya me había invitado, aunque le dijera que no, quedamos como amigos. Si rechazó mi invitación, se le manda otra vez */
export const invite = (p: Person) => act(async (db, uid) => {
  const old = await ask(db, uid, p.uid)
  if (!old) return setBond(p.uid, 'enviada')
  if (old.de === uid && old.estado === 'no') await updateDoc(doc(db, 'amigos', pairId(p.uid, uid)), { estado: 'pendiente', at: serverTimestamp() })
  if (old.de === p.uid && old.estado !== 'si') await updateDoc(doc(db, 'amigos', pairId(p.uid, uid)), { estado: 'si', at: serverTimestamp() })
  setBond(p.uid, old.de === p.uid || old.estado === 'si' ? 'amigo' : 'enviada')
})
export const unfriend = (who: string) => act(async (db, uid) => { await deleteDoc(doc(db, 'amigos', pairId(who, uid))); setBond(who) })
export const sendGesture = async (who: string, kind: Gesture) => {
  if (!session || navigator.onLine === false) return false
  const { db, uid } = session
  try { await setDoc(doc(db, 'saludos', `${uid}_${who}_${kind}`), { de: uid, para: who, tipo: kind, at: serverTimestamp() }); return true } catch { return false }
}
/** Al abrir su ficha: los gestos de alguien ya están vistos */
export function seeGreetings(who: string) {
  const list = saved.greetings.filter((g) => g.from === who)
  if (!list.length || !session) return
  const { db, uid } = session
  set({ greetings: saved.greetings.filter((g) => g.from !== who) })
  for (const g of list) void deleteDoc(doc(db, 'saludos', `${who}_${uid}_${g.kind}`)).catch(() => {}) // si falla, vuelve a salir
}

/** AAAA-MM, o nada si no se sabe */
export const sinceOf = async (who: string): Promise<string | undefined> => session && (await getDoc(doc(session.db, 'perfiles', who))).data()?.desde
export async function testsOf(who: string): Promise<LastTest[]> {
  const d = session && (await getDoc(doc(session.db, 'actividad', who))).data()
  return d ? JSON.parse(d.tests) : []
}

/** Al borrar la cuenta, cuando su progreso ya no está: las amistades, los gestos mandados y recibidos y lo publicado */
export async function deleteFriends(db: Firestore, uid: string) {
  try {
    const all = await Promise.all([
      getDocs(query(collection(db, 'amigos'), where('uids', 'array-contains', uid), limit(MAX))),
      getDocs(query(collection(db, 'saludos'), where('para', '==', uid), limit(MAX))),
      getDocs(query(collection(db, 'saludos'), where('de', '==', uid), limit(MAX))),
    ])
    await Promise.all([...all.flatMap((l) => l.docs.map((d) => d.ref)), doc(db, 'perfiles', uid), doc(db, 'actividad', uid)].map((r) => deleteDoc(r)))
  } catch (e) { if (!denied(e)) throw e } // con las reglas de antes no hay nada que borrar
}
