/**
 * Uso de la app: visitas, sesiones, pantallas y botones, para el dashboard de Nekongo. Solo se mide a quien ha dicho que sí (components/UsageAsk.tsx
 * o Ajustes) y nunca lo que se escribe o se responde. Con USAGE_ON a false no se pregunta ni se mide nada.
 *
 * Cada sesión es un documento de `uso`, en Firestore, que se va actualizando; sin conexión espera en el dispositivo. De ahí la pasa
 * scripts/uso.gs a unos CSV del Drive de su dueño y la borra. Al decir que no, `uso_baja` le pide que borre lo que ya hubiera.
 */
import { useEffect, useSyncExternalStore } from 'react'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore/lite'
import { cloudDb, cloudUid, onCloudUser } from './account'
import { USAGE_ON } from './cloudConfig'
import { isInstalled, isIos } from './install'
import { doneOf } from './pearls'
import { getState, level as levelOf, streakDays, studyDay, totalXp } from './store'

/** Con más descanso que esto, es otra sesión */
const REST_MS = 30 * 60_000
/** Sin tocar nada durante más tiempo, deja de contar como tiempo de uso */
const IDLE_MS = 3 * 60_000
/** Cada cuánto se manda mientras se usa. Además, al salir y al volver */
const SEND_MS = 5 * 60_000
/** Los límites de firestore.rules y los nuestros: pantallas y botones distintos por sesión, y sesiones a la espera */
const MAX_VIEWS = 80, MAX_TAPS = 200, MAX_WAITING = 40, MAX_DATA = 30_000

type Section = 'Home' | 'Ruta' | 'Reels' | 'Ranking' | 'Perfil' | 'Tests'
interface Session {
  id: string
  /** La cuenta o, sin ella, el identificador al azar de este dispositivo, que empieza por `a-` */
  u: string
  dia: string
  hora: number
  visitas: number
  /** Última vez que se vio la app */
  fin: number
  /** Por «Sección|Pantalla»: veces y milisegundos */
  v: Record<string, [number, number]>
  /** Por «Sección|Pantalla|Botón»: toques */
  t: Record<string, number>
  perfil: ReturnType<typeof profile>
}
interface Saved { /** Lo que ha contestado: sin valor, aún nada */ ok?: boolean; anon?: string; now?: Session; /** Acabadas y sin mandar */ waiting: Session[]; /** Identificadores cuyos datos hay que borrar */ drop: string[] }

const KEY = 'nihongo-uso-1'
function load(): Saved { try { return { waiting: [], drop: [], ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return { waiting: [], drop: [] } } }
let saved = load()
const listeners = new Set<() => void>()
function save() { try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* sin sitio: se pierde esta medida, nada más */ } }
const random = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => 'abcdefghijklmnopqrstuvwxyz234567'[x % 32]).join('')

const on = () => USAGE_ON && saved.ok === true
/** Si se mide el uso: undefined, aún no ha contestado */
export const useUsage = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => saved.ok)

/** Lo que se sabe de quien la usa, para los segmentos del dashboard: progreso y ajustes, sin nombre ni correo */
function profile() {
  const s = getState(), { days, saved: kept } = doneOf(s)
  return {
    alta: s.days[0] ?? studyDay(), plataforma: isIos() ? (/iPhone|iPod/.test(navigator.userAgent) ? 'iPhone' : 'iPad') : /Android/.test(navigator.userAgent) ? 'Android' : 'Ordenador',
    instalada: +isInstalled(), nivel: levelOf(totalXp(s)).lv, racha: streakDays(days, kept), tests: Object.values(s.log).reduce((n, d) => n + d[0], 0),
    romaji: +s.settings.showRomaji, furigana: +s.settings.showFurigana, letra: s.settings.fontLevel,
  }
}

/* ---------- qué pantalla se ve ---------- */
const HOME: Record<string, string> = { Home: 'Portada', Ruta: 'Mapa', Reels: 'En ruta', Ranking: 'Mes', Perfil: 'Portada' }
interface Layer { section: Section; screen: string }
let tab: Section = 'Home'
/** Abiertas, de la primera a la última. Las de Tests tapan las pestañas; las de otra pestaña esperan */
let layers: Layer[] = []
const current = () => {
  const top = layers.findLast((l) => l.section === 'Tests') ?? layers.findLast((l) => l.section === tab)
  return top ? `${top.section}|${top.screen}` : `${tab}|${HOME[tab]}`
}
/** La que se está contando, desde cuándo, y la última vez que se tocó algo */
let seeing: string | undefined, since = 0, touched = 0
let queued = false
/** Entre una pantalla y la siguiente hay un instante sin ninguna: se mira cuando ya está puesta */
function look() {
  if (queued) return
  queued = true
  setTimeout(() => { queued = false; if (on() && document.visibilityState === 'visible') see(current()) })
}
/** Suma el tiempo de la pantalla que se está viendo */
function add(now = Date.now()) {
  const s = saved.now
  if (!s || !seeing) return
  s.v[seeing]![1] += Math.max(0, Math.min(now, touched + IDLE_MS) - since)
  since = Math.max(since, now)
  s.fin = now
}
function see(view: string) {
  if (!saved.now || view === seeing) return
  add()
  seeing = undefined
  if (!saved.now.v[view] && Object.keys(saved.now.v).length >= MAX_VIEWS) return
  ;(saved.now.v[view] ??= [0, 0])[0]++
  seeing = view
  since = touched = Date.now()
  save()
}
export const setUsageTab = (section: Section) => { tab = section; look() }
/** Mientras `open`, se está en esa pantalla. Toda página nueva debería llevarlo: si no, cuenta como la de detrás */
export function useView(open: boolean, section: Section, screen: string) {
  useEffect(() => {
    if (!USAGE_ON || !open) return
    const l = { section, screen }
    layers.push(l); look()
    return () => { layers = layers.filter((x) => x !== l); look() }
  }, [open, section, screen])
}

/* ---------- botones ---------- */
/** Los que llevan a algo. Fuera quedan las respuestas de los ejercicios, las letras y todo lo que lleve datos de una persona */
const CTA = '[data-cta], .btn, .link, .icon-btn, .bubble, .list-item, .listen-btn, .mini-play, .shop-card, .weekly-card, .topic-card, .sub-card, .step, .level-chip, .streak-chip, .review-chip, .pearl-chip, .reel-save, .feed-tab, .tabbar button, [class$="-banner"]'
/** Su nombre, sin japonés ni cifras para que «Hacer test ruta 3» y «Hacer test ruta 4» sean el mismo */
function nameOf(el: HTMLElement) {
  if (el.dataset.cta) return el.dataset.cta
  const title = el.getAttribute('aria-label') || (el.matches('.btn, .link') ? el : el.querySelector('h2, h3, b, .li-title, [class$="title"]') ?? el).textContent || ''
  return title.replace(/[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef|]+/g, ' ').replace(/\d+([.,:]\d+)*/g, '#').replace(/\s+/g, ' ').trim().slice(0, 40)
}
function tap(e: MouseEvent) {
  touched = Date.now()
  if (!on() || !saved.now || !(e.target instanceof Element)) return
  const el = e.target.closest<HTMLElement>('button, a, [role="button"], [data-cta]')
  if (!el?.matches(CTA) || el.closest('.options')) return
  const name = nameOf(el), key = `${seeing ?? current()}|${name}`, { t } = saved.now
  if (!name || (!t[key] && Object.keys(t).length >= MAX_TAPS)) return
  t[key] = (t[key] ?? 0) + 1
  save()
}

/* ---------- sesiones ---------- */
/** La app se ve: sigue la sesión o empieza otra */
function enter() {
  if (!on()) return
  const now = Date.now(), uid = cloudUid(), old = saved.now
  seeing = undefined
  // Quien entra en su cuenta a mitad de una sesión la hace suya; si es otra cuenta, es otra persona
  const mine = old && (old.u.startsWith('a-') || !uid || old.u === uid)
  if (old && mine && Math.abs(now - old.fin) < REST_MS) { old.visitas++; old.fin = now; if (uid) old.u = uid }
  else {
    if (old) saved.waiting = [...saved.waiting, old].slice(-MAX_WAITING)
    saved.now = { id: random(20), u: uid ?? (saved.anon ??= 'a-' + random(20)), dia: studyDay(), hora: new Date().getHours(), visitas: 1, fin: now, v: {}, t: {}, perfil: profile() }
  }
  touched = now
  save()
  look()
  void send()
}
function leave() {
  if (!on()) return
  add()
  seeing = undefined
  save()
  void send()
}

const packed = (s: Session) => JSON.stringify({
  dia: s.dia, hora: s.hora, visitas: s.visitas, perfil: s.perfil,
  vistas: Object.entries(s.v).map(([k, [n, ms]]) => [...k.split('|'), n, Math.round(ms / 1000)]),
  toques: Object.entries(s.t).map(([k, n]) => [...k.split('|'), n]),
})
let sending = false
async function send() {
  const db = cloudDb()
  if (!USAGE_ON || !db || sending || navigator.onLine === false) return
  sending = true
  const put = async (s: Session) => {
    const data = packed(s)
    if (data.length <= MAX_DATA) await setDoc(doc(db, 'uso', s.id), { u: s.u, fin: s.fin, data, at: serverTimestamp() })
  }
  /** Lo que las reglas no admiten no se puede mandar nunca: es de una cuenta de la que ya se ha salido */
  const denied = (e: unknown) => { if ((e as { code?: string })?.code !== 'permission-denied') throw e }
  try {
    for (const u of saved.drop) { await setDoc(doc(db, 'uso_baja', u), { at: serverTimestamp() }).catch(denied); saved.drop = saved.drop.filter((x) => x !== u); save() }
    for (const s of saved.waiting) { await put(s).catch(denied); saved.waiting = saved.waiting.filter((x) => x !== s); save() }
    if (on() && saved.now) { if (saved.now.perfil) saved.now.perfil = profile(); await put(saved.now).catch(denied) }
  } catch { /* sin conexión: se queda para la próxima */ } finally { sending = false }
}

/** Dice que sí o que no. Al decir que no, se borra lo que hubiera, aquí y en la nube */
export function setUsage(ok: boolean) {
  const before = saved
  const ids = [before.anon, cloudUid()].filter((x): x is string => !!x)
  saved = ok ? { ...before, ok } : { ok, waiting: [], drop: before.ok ? [...new Set([...before.drop, ...ids])] : before.drop }
  seeing = undefined
  save()
  listeners.forEach((l) => l())
  if (ok) enter(); else void send()
}

export function startUsage() {
  if (!USAGE_ON) return
  document.addEventListener('click', tap, true)
  for (const e of ['pointerdown', 'keydown', 'scroll']) document.addEventListener(e, () => { add(); touched = Date.now() }, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'visible' ? enter() : leave()))
  setInterval(() => { if (on() && document.visibilityState === 'visible') { add(); save(); void send() } }, SEND_MS)
  let first = true
  onCloudUser((uid) => {
    // Hasta saber si hay una cuenta abierta no se sabe de quién es la sesión
    if (first) { first = false; if (document.visibilityState === 'visible') enter(); else void send(); return }
    const s = saved.now
    if (!on() || !s || !uid || s.u === uid) return
    if (s.u.startsWith('a-')) { s.u = uid; save(); void send() } else enter()
  })
}
