/**
 * Cuentas de usuario (Firebase): acceso con Google o con correo y contraseña, y progreso en `users/{uid}`.
 * El dispositivo sigue siendo la fuente principal: todo funciona sin conexión y se fusiona al volver la red.
 *
 * El progreso del dispositivo tiene un dueño (`uid`). Sin dueño, pasa a la primera cuenta que entra. Si entra otra
 * cuenta, el del dueño anterior se aparta en `STASH` y no se mezcla.
 */
import { useSyncExternalStore } from 'react'
import { initializeApp, type FirebaseApp } from 'firebase/app'
import {
  initializeAuth, connectAuthEmulator, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification,
  signInWithCredential, reauthenticateWithCredential, GoogleAuthProvider, EmailAuthProvider, deleteUser, signOut as fbSignOut,
  type Auth, type User,
} from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator, doc, runTransaction, writeBatch, collection, getDoc, getDocs, limit, query, startAfter, setDoc, where, serverTimestamp, type Firestore } from 'firebase/firestore/lite'
import { addMonths } from './badges'
import { CLOUD, EMULATOR } from './cloudConfig'
import { goToGoogle, googleReturn } from './google'
import { deleteFriends, forgetFriends, syncFriends } from './friends'
import { creditFriend, INVITE_MAX, inviteLinks } from './invite'
import { merge } from './merge'
import { closeMonth, entryOf, monthsToClose } from './ranking'
import { loadPeople, publishRanking, rankingRefs } from './rankingCloud'
import { clearReminders, reminderIsOld, syncReminders } from './reminders'
import { sendReports } from './reports'
import { finishMigration, startMigration } from './sync'
import { blankState, getState, maruName, oldMaruName, normalizeState, reloadState, replaceState, resetAll, thisMonth, type State } from './store'
import { forgetSearches } from './recentSearch'
import { dropAllUnfinished } from './unfinished'

const KEY = 'nihongo-cuenta-v1'
const STASH = 'nihongo-cuenta-guardada-'

interface Account {
  uid?: string
  email?: string
  /** Último progreso que se sabe que está en la nube */
  base?: State | null
  lastSync?: number
  /** Este dispositivo, en `acks` */
  device?: string
  /** Lo último que se ha enviado y aún no consta que llegara: qué número lleva y el progreso de aquí que iba dentro */
  sending?: { n: number; state: State }
  /** Lo que ya ha pasado del Gist a la cuenta y falta anotar en el Gist */
  fromGist?: { state: State | null }
  /** Lo que este dispositivo ha publicado en el ranking y sigue ahí */
  ranking?: string
  /** Ya consta en la nube quién me invitó */
  invited?: boolean
  /** Puede invitar sin límite de amigos: está apuntado a mano en la consola de Firebase (`sinlimite`) */
  unlimited?: boolean
}
interface Live { /** Ya se sabe si la sesión sigue abierta */ checked?: boolean; /** Lo del ranking no se ha podido publicar o quitar */ rankingFailed?: boolean; signedIn: boolean; google: boolean; busy: boolean; error?: string; notice?: string; /** Google ya ha confirmado quién es y se puede borrar la cuenta */ canDelete?: boolean }

const loadAccount = (): Account => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } }
let account = loadAccount()
let live: Live = { signedIn: false, google: false, busy: false }
let view = { ...account, ...live }
const listeners = new Set<() => void>()
const emit = () => { view = { ...account, ...live }; listeners.forEach((l) => l()) }
function setLive(p: Partial<Live>) { live = { ...live, ...p }; emit() }
function setAccount(a: Account) { account = a; localStorage.setItem(KEY, JSON.stringify(a)); emit() }

export const useAccount = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => view)
export const accountsEnabled = !!CLOUD
export const hasAccount = () => !!account.uid
/** La base de datos, para quien ha entrado en su cuenta */
export const accountDb = () => (auth?.currentUser ? db : undefined)

/** Para medir el uso (usage.ts), que también se hace sin cuenta: la base de datos, quién ha entrado y cuándo cambia */
export const cloudDb = (): Firestore | undefined => db
export const cloudUid = () => auth?.currentUser?.uid
const userListeners = new Set<(uid?: string) => void>()
export const onCloudUser = (fn: (uid?: string) => void) => { userListeners.add(fn) }

let app: FirebaseApp
let auth: Auth
let db: Firestore
let deleting = false

/* ---------- de quién es el progreso de este dispositivo ---------- */
function stashCurrent() {
  if (!account.uid) return
  localStorage.setItem(STASH + account.uid, JSON.stringify({ state: getState(), base: account.base ?? null, fromGist: account.fromGist, ranking: account.ranking, device: account.device, sending: account.sending }))
  replaceState({ ...blankState(), settings: getState().settings })
  dropAllUnfinished()
  forgetSearches()
  forgetFriends()
  invitesAt = 0
  setAccount({})
}

function adopt(user: User) {
  // Otra ventana puede haber entrado ya: se parte de lo guardado, no de lo que hay en memoria.
  account = loadAccount()
  reloadState()
  const email = user.email ?? undefined
  if (account.uid === user.uid) return setAccount({ ...account, email })
  stashCurrent()
  const raw = localStorage.getItem(STASH + user.uid)
  const st: { state: State; base: State | null; fromGist?: Account['fromGist']; ranking?: string; device?: string; sending?: Account['sending'] } | null = raw ? JSON.parse(raw) : null
  if (st) replaceState(merge(normalizeState(st.state), getState(), null))
  setAccount({ uid: user.uid, email, base: st?.base ?? null, fromGist: st?.fromGist, ranking: st?.ranking, device: st?.device, sending: st?.sending })
  localStorage.removeItem(STASH + user.uid)
}

/* ---------- sincronizar ---------- */
let running: Promise<void> | null = null
export function syncAccount(): Promise<void> {
  const user = auth?.currentUser
  if (!user || deleting || account.uid !== user.uid || navigator.onLine === false) return Promise.resolve()
  running ??= doSync(user).finally(() => { running = null })
  return running
}

const givenName = (user: User) => googleReturn?.given ?? user.providerData.find((p) => p.providerId === 'google.com')?.displayName

/**
 * Con mala conexión, lo enviado puede llegar a la nube y perderse su respuesta. Para no sumar otra vez esa XP, cada
 * dispositivo deja en `acks` el número de su último envío: si es el que estaba pendiente, sí llegó.
 */
type Saved = State & { acks?: Record<string, number> }

/** Si falla el guardado con la app abierta, se repite solo, cada vez más tarde */
const RETRY_MS = 30_000, RETRY_MAX = 10 * 60_000
let retryIn = RETRY_MS
let retry: ReturnType<typeof setTimeout> | undefined

/** Había datos en la nube y ya no están */
class Missing extends Error {}

async function doSync(user: User) {
  setLive({ busy: true, error: undefined })
  try {
    // Quien usaba el Gist: se recoge por última vez lo que haya ahí antes de pasarlo a la cuenta.
    const gist = account.fromGist ? null : await startMigration(user.uid)
    const local = getState()
    const save = (create: boolean) => runTransaction(db, async (tx) => {
      const snap = await tx.get(doc(db, 'users', user.uid))
      if (!snap.exists() && !create) throw new Missing()
      const { acks, ...saved }: Partial<Saved> = snap.exists() ? JSON.parse(snap.data().data) : {}
      const remote = snap.exists() ? normalizeState(saved) : null
      const { sending } = account, device = account.device ?? crypto.randomUUID().slice(0, 8)
      const arrived = !!sending && acks?.[device] === sending.n
      const base = arrived ? sending.state : gist ? gist.base : account.base
      const all = remote ? merge(remote, local, base) : local
      // Quien no ha elegido nombre lleva el de Google, solo después de ver que tampoco lo eligió en otro dispositivo
      const given = givenName(user)
      const out = { ...all, name: all.name === undefined || all.name === oldMaruName(given) ? maruName(given) : all.name }
      // Las opiniones van las primeras para poder leerlas en la consola de Firebase, en `data`
      const pack = (acks: Saved['acks']) => JSON.stringify({ ...(out.opinions.length && { opinions: out.opinions }), ...out, settings: undefined, acks })
      if (!remote || pack(acks) !== snap.data()!.data) {
        const n = Math.max(Date.now(), (acks?.[device] ?? 0) + 1)
        // Se apunta antes de enviar: la app puede cerrarse sin saber si llegó
        if (account.uid === user.uid) setAccount({ ...account, device, ...(arrived && { base }), sending: { n, state: local } })
        tx.set(snap.ref, { data: pack({ ...acks, [device]: n }), updatedAt: serverTimestamp() })
      }
      return out
    })
    const merged = await save(!account.base).catch(async (e) => {
      if (!(e instanceof Missing)) throw e
      await user.reload() // falla si la cuenta se ha borrado en otro dispositivo; así no se vuelven a subir sus datos
      return save(true)
    })
    if (account.uid !== user.uid || deleting) return // ha salido mientras tanto
    // Si mientras tanto se respondió algo, no lo pisamos: se fusiona en la próxima.
    const now = getState()
    replaceState(now === local ? merged : merge(merged, now, local))
    setAccount({ ...account, base: merged, sending: undefined, lastSync: Date.now(), ...(gist ? { fromGist: { state: gist.moved } } : {}) })
    if (account.fromGist) {
      await finishMigration(user.uid, account.fromGist.state)
      setAccount({ ...account, fromGist: undefined })
    }
    retryIn = RETRY_MS
    await syncRanking(user)
    void syncReminders(app, db, user.uid)
    void sendReports(db)
    await syncInvites(user).catch(() => {}) // se reintenta en la próxima
    if (account.uid === user.uid && !deleting) await syncFriends(db, user.uid, user.metadata.creationTime).catch(() => {})
  } catch (e) {
    if (navigator.onLine !== false) {
      setLive({ error: message(e) })
      clearTimeout(retry)
      retry = setTimeout(() => { if (document.visibilityState === 'visible') void syncAccount() }, retryIn)
      retryIn = Math.min(RETRY_MAX, retryIn * 2)
    }
  } finally {
    setLive({ busy: false })
  }
}

/** Manda los avisos sobre preguntas, si ya se ha entrado en la cuenta */
export const flushReports = () => { if (auth?.currentUser && !deleting) void sendReports(db) }

/** Pone al día el aviso de los tests a medias. Con `level`, durante ese test: solo de vez en cuando. */
export function syncReminder(level?: 'N5' | 'N4') {
  const user = auth?.currentUser
  if (user && !deleting && account.uid === user.uid && (!level || reminderIsOld(level))) void syncReminders(app, db, user.uid)
}

/** Pone al día la entrada del ranking. Si falla, el progreso ya está guardado y se reintenta en la próxima. */
async function syncRanking(user: User) {
  try {
    const ranking = await publishRanking(db, user.uid, account.ranking)
    if (account.uid !== user.uid) return
    if (ranking !== account.ranking) setAccount({ ...account, ranking })
    setLive({ rankingFailed: false })
  } catch {
    setLive({ rankingFailed: true })
  }
}

/** Plazas de quien invita: cada amigo que crea su cuenta ocupa la primera libre */
const placeRef = (de: string, n: number) => doc(db, 'plazas', `${de}_${n}`)
/** Quien está apuntado en la consola de Firebase puede invitar sin límite. Falla si no se puede leer. */
const isUnlimited = async (de: string) => (await getDoc(doc(db, 'sinlimite', de))).exists()
/** Si esa invitación ya ha llegado al máximo de amigos. Si no se puede saber (sin conexión o si tarda), vale. */
export function inviteFull(de: string): Promise<boolean> {
  if (!CLOUD || navigator.onLine === false) return Promise.resolve(false)
  const late = new Promise<boolean>((r) => setTimeout(r, 2500, false))
  const full = async () => (await getDoc(placeRef(de, INVITE_MAX - 1))).exists() && !(await isUnlimited(de).catch(() => false))
  return Promise.race([full().catch(() => false), late])
}

const INVITES_MS = 5 * 60 * 1000
let invitesAt = 0
/** Apunta en la nube quién me invitó (`invitados/{uid}`, solo identificadores al azar) y recoge las perlas de los amigos que he invitado. */
async function syncInvites(user: User) {
  const { by, mine, friends } = inviteLinks(getState().pearls)
  if (by && !account.invited) {
    const ref = doc(db, 'invitados', user.uid)
    const free = await isUnlimited(by.de).catch(() => false)
    await runTransaction(db, async (tx) => {
      if ((await tx.get(ref)).exists()) return
      if (free) { tx.set(ref, { ...by, n: -1, at: serverTimestamp() }); return } // sin límite, no ocupa plaza
      for (let n = 0; n < INVITE_MAX; n++) {
        const place = placeRef(by.de, n)
        if ((await tx.get(place)).exists()) continue
        tx.set(ref, { ...by, n, at: serverTimestamp() })
        tx.set(place, { at: serverTimestamp() })
        return
      }
      // Quien le invitó ya tiene sus 10 amigos: este no cuenta
    }).catch(async (e) => {
      if (e?.code !== 'permission-denied') throw e
      // Reglas de la base de datos anteriores a las plazas (hasta que se publiquen las nuevas en la consola)
      const known = await runTransaction(db, async (tx) => (await tx.get(ref)).exists())
      if (!known) await setDoc(ref, { ...by, at: serverTimestamp() })
    })
    if (account.uid !== user.uid) return
    setAccount({ ...account, invited: true })
  }
  if (!mine.length || Date.now() - invitesAt < INVITES_MS) return
  const unlimited = await Promise.all(mine.map(isUnlimited)).then((l) => l.includes(true), () => !!account.unlimited)
  if (account.uid !== user.uid) return
  if (unlimited !== !!account.unlimited) setAccount({ ...account, unlimited })
  const max = unlimited ? Infinity : INVITE_MAX
  if (friends < max) {
    const PAGE = 20 // lo máximo que admiten las reglas
    const found = query(collection(db, 'invitados'), where('de', 'in', mine), limit(PAGE))
    for (let page = await getDocs(found); ; page = await getDocs(query(found, startAfter(page.docs[PAGE - 1])))) {
      if (account.uid !== user.uid) return
      page.forEach((d) => { if (!mine.includes(d.data().yo)) creditFriend(d.data().yo, max) })
      if (page.size < PAGE || !unlimited) break
    }
  }
  invitesAt = Date.now()
}

/**
 * Cierra el ranking de los meses acabados. Con cuenta hacen falta los demás: si no se pueden ver, el mes pasado se queda
 * sin cerrar hasta el próximo intento. De los anteriores ya no hay datos en la nube y se cierran con los rivales.
 */
export async function closeMonths() {
  let people: { month: string; uid: string } | undefined
  if (account.uid && auth) {
    await auth.authStateReady()
    await syncAccount()
    const uid = auth.currentUser?.uid // sin él, la sesión ha caducado
    if (uid) people = { month: addMonths(thisMonth(), -1), uid }
  }
  for (const month of monthsToClose(getState())) {
    if (month !== people?.month) { closeMonth(month); continue }
    const rows = await loadPeople(db, people.uid, entryOf(getState(), month))
    if (monthsToClose(getState()).includes(month)) closeMonth(month, rows)
  }
}

/** Borra el progreso; con cuenta, también el de la nube y el de los demás dispositivos. */
export function resetProgress() {
  resetAll(account.uid ? Date.now() : undefined)
  dropAllUnfinished()
  forgetSearches()
  if (account.uid) { setAccount({ ...account, base: getState(), sending: undefined }); void syncAccount() }
}

/* ---------- acceso ---------- */
const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'El correo o la contraseña no son correctos.',
  'auth/wrong-password': 'La contraseña no es correcta.',
  'auth/user-not-found': 'El correo o la contraseña no son correctos.',
  'auth/invalid-email': 'Ese correo no parece válido.',
  'auth/email-already-in-use': 'Ya hay una cuenta con ese correo. Pulsa «Ya tengo cuenta» para entrar.',
  'auth/weak-password': 'La contraseña tiene que tener al menos 6 caracteres.',
  'auth/password-does-not-meet-requirements': 'La contraseña es demasiado sencilla. Prueba con una más larga.',
  'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos y vuelve a probar.',
  'auth/network-request-failed': 'No hay conexión. Inténtalo cuando tengas internet.',
  'auth/user-mismatch': 'Has elegido otra cuenta de Google. Usa la misma con la que entraste.',
  'auth/user-token-expired': 'Tu sesión ha caducado. Vuelve a entrar.',
  'auth/user-disabled': 'Esta cuenta está desactivada.',
  'unavailable': 'La conexión falla. Tu progreso está guardado en este dispositivo y se subirá solo a tu cuenta.',
  'permission-denied': 'No se ha podido guardar en tu cuenta. Tu progreso sigue en este dispositivo.',
  'resource-exhausted': 'Hoy se ha llegado al límite de guardados. Tu progreso sigue en este dispositivo y se guardará mañana.',
}
function message(e: unknown) {
  const code = (e as { code?: string })?.code ?? ''
  return MESSAGES[code] ?? `Algo ha fallado. Inténtalo otra vez.${code ? ` (${code})` : ''}`
}
/** Ejecuta una acción de la cuenta y enseña su error, si lo hay. */
async function attempt(fn: () => Promise<unknown>): Promise<boolean> {
  setLive({ busy: true, error: undefined, notice: undefined })
  try { await fn(); return true } catch (e) { setLive({ error: message(e) }); return false } finally { setLive({ busy: false }) }
}

export const signInGoogle = (create: boolean) => goToGoogle(create ? 'crear' : 'entrar')
export const signIn = (email: string, password: string) => attempt(() => signInWithEmailAndPassword(auth, email.trim(), password))
export const signUp = (email: string, password: string) => attempt(async () => {
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password)
  // Sin confirmar el correo, Firebase quita la contraseña si después se entra con Google.
  await sendEmailVerification(user).then(() => setLive({ notice: 'Te hemos enviado un correo para confirmar tu dirección.' }), () => {})
})
export const resetPassword = (email: string) => attempt(async () => {
  await sendPasswordResetEmail(auth, email.trim())
  setLive({ notice: 'Si hay una cuenta con ese correo, te llegará un enlace para poner una contraseña nueva. Mira también en spam.' })
})

/** Sale de la cuenta. Lo que no se haya podido subir se guarda aquí para cuando vuelva a entrar. */
export async function signOut() {
  await Promise.race([syncAccount(), new Promise((r) => setTimeout(r, 5000))])
  if (auth.currentUser) await Promise.race([clearReminders(db, auth.currentUser.uid).catch(() => {}), new Promise((r) => setTimeout(r, 3000))])
  stashCurrent()
  await attempt(() => fbSignOut(auth))
}

export const confirmWithGoogle = () => goToGoogle('borrar', account.email)
/** Borra la cuenta y sus datos en la nube. Firebase exige haber entrado hace poco: contraseña, o Google justo antes. */
export const deleteAccount = (password?: string) => attempt(async () => {
  const user = auth.currentUser!
  if (password !== undefined) await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, password))
  deleting = true
  try {
    await running
    await clearReminders(db, user.uid, true)
    const batch = writeBatch(db)
    ;[doc(db, 'users', user.uid), doc(db, 'invitados', user.uid), ...rankingRefs(db, user.uid)].forEach((r) => batch.delete(r))
    await batch.commit()
    await deleteFriends(db, user.uid)
    await deleteUser(user)
    forgetFriends()
    setAccount({}) // el progreso se queda en este dispositivo, sin dueño
    setLive({ canDelete: false, notice: 'Tu cuenta y sus datos en la nube se han borrado.' })
  } finally { deleting = false }
})

/* ---------- arranque ---------- */
export function startAccount() {
  if (!CLOUD) return
  app = initializeApp(CLOUD)
  auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] })
  auth.languageCode = 'es'
  db = getFirestore(app)
  if (EMULATOR) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8080)
  }
  window.addEventListener('storage', (e) => { if (e.key === KEY) { account = loadAccount(); emit() } })
  onAuthStateChanged(auth, (user) => {
    if (user) adopt(user)
    setLive({ checked: true, signedIn: !!user, google: !!user && !user.providerData.some((p) => p.providerId === 'password') })
    userListeners.forEach((l) => l(user?.uid))
    void syncAccount()
  })
  const g = googleReturn
  if (g?.error) setLive({ error: g.error })
  else if (g?.idToken) {
    const cred = GoogleAuthProvider.credential(g.idToken)
    void attempt(async () => {
      await auth.authStateReady()
      if (g.purpose === 'borrar' && auth.currentUser) {
        await reauthenticateWithCredential(auth.currentUser, cred)
        setLive({ canDelete: true })
      } else await signInWithCredential(auth, cred)
    })
  }
}
