/**
 * Uso de la app en totales anónimos, para el dashboard de Nekongo: visitas, sesiones, pantallas y botones. Lo eligió su dueño: sin pedir permiso y, por
 * eso, sin nada que diga de quién es. NO añadir aquí identificadores, el nivel, los ajustes ni nada que permita seguir o agrupar a personas: la ley
 * solo deja sin permiso la estadística anónima. Tampoco lo que se escribe o se responde.
 *
 * Se manda en paquetes sueltos, sin nada que una uno con otro. Cada hora, scripts/uso.gs los suma a los totales del día y los borra.
 * Las personas distintas se cuentan aquí: el dispositivo recuerda si hoy, este mes y este año ya ha sumado uno. Se puede quitar en Ajustes.
 */
import { useEffect, useSyncExternalStore } from 'react'
import { doc, setDoc } from 'firebase/firestore/lite'
import { cloudDb, cloudUid, onCloudUser } from './account'
import { USAGE_ON } from './cloudConfig'
import { studyDay } from './store'

/** Con más descanso que esto, es otra sesión */
const REST_MS = 30 * 60_000
/** Sin tocar nada durante más tiempo, deja de contar como tiempo de uso */
const IDLE_MS = 3 * 60_000
/** Cada cuánto se manda mientras se usa. Además, al salir y al volver */
const SEND_MS = 5 * 60_000
/** Pantallas y botones distintos por paquete, y paquetes a la espera */
const MAX_VIEWS = 80, MAX_TAPS = 200, MAX_WAITING = 40

type Section = 'Home' | 'Ruta' | 'Reels' | 'Ranking' | 'Perfil' | 'Tests'
/** Lo contado desde el último envío, de un solo día */
interface Packet {
  id: string
  dia: string
  visitas: number
  sesiones: number
  /** Sesiones con la cuenta abierta */
  registradas: number
  /** 1 si es la primera vez de este dispositivo en el día, el mes y el año */
  personas: [number, number, number]
  /** Por «Sección|Pantalla»: veces, milisegundos y 1 si es la primera vez hoy */
  v: Record<string, [number, number, number]>
  /** Por «Sección|Pantalla|Botón»: toques y 1 si es la primera vez hoy */
  t: Record<string, [number, number]>
}
interface Saved {
  off?: boolean
  now?: Packet
  waiting: Packet[]
  /** Última vez que se vio la app, y si la sesión ya se ha contado como registrada */
  fin: number
  reg?: boolean
  /** El último día en que se ha contado a este dispositivo, y lo que ha visto y tocado ese día */
  last: string
  seen: string[]
}

const KEY = 'nihongo-uso-1'
const empty = (): Saved => ({ waiting: [], fin: 0, last: '', seen: [] })
function load(): Saved { try { return { ...empty(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return empty() } }
let saved = load()
const listeners = new Set<() => void>()
function save() { try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* sin sitio: se pierde esta medida, nada más */ } }
const random = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => 'abcdefghijklmnopqrstuvwxyz234567'[x % 32]).join('')

const on = () => USAGE_ON && !saved.off
/** Si se cuenta el uso de este dispositivo */
export const useUsage = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => !saved.off)

const keep = (p?: Packet) => { if (p) saved.waiting = [...saved.waiting, p].slice(-MAX_WAITING) }
/** El paquete de hoy */
function packet(): Packet {
  const dia = studyDay()
  if (saved.now?.dia !== dia) { keep(saved.now); saved.now = { id: random(20), dia, visitas: 0, sesiones: 0, registradas: 0, personas: [0, 0, 0], v: {}, t: {} } }
  const p = saved.now!
  if (saved.last !== dia) {
    p.personas = [1, +(saved.last.slice(0, 7) !== dia.slice(0, 7)), +(saved.last.slice(0, 4) !== dia.slice(0, 4))]
    saved.last = dia; saved.seen = []
  }
  return p
}
/** 1 la primera vez en el día */
const first = (key: string) => { if (saved.seen.includes(key)) return 0; saved.seen.push(key); return 1 }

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
/** Entre enter y leave. Antes de enter no se cuenta nada: aún no se sabe si es otra sesión */
let live = false
let queued = false
/** Entre una pantalla y la siguiente hay un instante sin ninguna: se mira cuando ya está puesta */
function look() {
  if (queued) return
  queued = true
  setTimeout(() => { queued = false; if (live) see(current()) })
}
/** Suma el tiempo de la pantalla que se está viendo */
function add(now = Date.now()) {
  if (!live || !seeing) return
  const ms = Math.min(now, touched + IDLE_MS) - since
  // Tras un envío, la pantalla sigue abierta: suma tiempo, pero no otra vista
  if (ms > 0) (packet().v[seeing] ??= [0, 0, 0])[1] += ms
  since = Math.max(since, now)
  saved.fin = now
}
function see(view: string) {
  if (view === seeing) return
  add()
  seeing = undefined
  const { v } = packet()
  if (!v[view] && Object.keys(v).length >= MAX_VIEWS) return
  const x = (v[view] ??= [0, 0, 0])
  x[0]++; x[2] += first(view)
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
  if (!live || !(e.target instanceof Element)) return
  const el = e.target.closest<HTMLElement>('button, a, [role="button"], [data-cta]')
  if (!el?.matches(CTA) || el.closest('.options')) return
  const name = nameOf(el), key = `${seeing ?? current()}|${name}`, { t } = packet()
  if (!name || (!t[key] && Object.keys(t).length >= MAX_TAPS)) return
  const x = (t[key] ??= [0, 0])
  x[0]++; x[1] += first(key)
  save()
}

/* ---------- sesiones ---------- */
function registered() { if (!saved.reg && cloudUid()) { saved.reg = true; packet().registradas++ } }
/** La app se ve: sigue la sesión o empieza otra */
function enter() {
  if (!on()) return
  const now = Date.now(), p = packet()
  seeing = undefined
  live = true
  p.visitas++
  if (Math.abs(now - saved.fin) >= REST_MS) { p.sesiones++; saved.reg = false }
  registered()
  saved.fin = touched = now
  save()
  look()
  void send()
}
function leave() {
  if (!live) return
  add()
  live = false
  seeing = undefined
  save()
  void send()
}

const packed = (p: Packet) => JSON.stringify({
  dia: p.dia, visitas: p.visitas, sesiones: p.sesiones, registradas: p.registradas, personas: p.personas,
  vistas: Object.entries(p.v).map(([k, [n, ms, u]]) => [...k.split('|'), n, Math.round(ms / 1000), u]),
  toques: Object.entries(p.t).map(([k, [n, u]]) => [...k.split('|'), n, u]),
})
let sending = false
async function send() {
  const db = cloudDb()
  if (!on() || !db || sending || navigator.onLine === false) return
  sending = true
  keep(saved.now); saved.now = undefined; save()
  try {
    // Si se corta, se repite el mismo paquete con el mismo nombre y no cuenta dos veces
    for (const p of saved.waiting) { await setDoc(doc(db, 'uso', p.id), { data: packed(p) }); saved.waiting = saved.waiting.filter((x) => x.id !== p.id); save() }
  } catch { /* sin conexión o sin las reglas puestas: se queda para la próxima */ } finally { sending = false }
}

/** Contar o no este dispositivo. Al quitarlo se borra lo que estaba sin mandar; lo ya sumado no se sabe de quién es */
export function setUsage(ok: boolean) {
  saved = ok ? empty() : { ...empty(), off: true }
  live = false
  seeing = undefined
  save()
  listeners.forEach((l) => l())
  if (ok) enter()
}

export function startUsage() {
  if (!USAGE_ON) return
  document.addEventListener('click', tap, true)
  for (const e of ['pointerdown', 'keydown', 'scroll']) document.addEventListener(e, () => { add(); touched = Date.now() }, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'visible' ? enter() : leave()))
  setInterval(() => { if (live) { add(); save(); void send() } }, SEND_MS)
  let started = false
  onCloudUser(() => {
    // Hasta saber si hay una cuenta abierta no se sabe si la sesión es registrada
    if (!started) { started = true; if (document.visibilityState === 'visible') enter(); else void send() }
    else if (live) { registered(); save() }
  })
}
