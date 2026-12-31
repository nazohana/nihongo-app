/**
 * Sincronización del progreso entre dispositivos. Con cuenta va a Firebase (account.ts). El Gist privado de GitHub es
 * lo anterior: solo sigue en los dispositivos que ya tenían token, y al entrar en una cuenta su progreso pasa a ella.
 */
import { useSyncExternalStore } from 'react'
import { getState, reloadOnStorage, replaceState, onTestRecorded, normalizeState, type State } from './store'
import { merge } from './merge'
import { hasAccount, startAccount, syncAccount } from './account'

const KEY = 'nihongo-sync-v1'
const FILE = 'nihongo-progreso.json'
/** Lo que ya ha pasado del Gist a una cuenta, para que el siguiente dispositivo no lo sume otra vez */
const MOVED = 'nihongo-pasado-a-cuenta.json'
const DESC = 'Nihongo: progreso de estudio (sincronización)'
const API = 'https://api.github.com'

interface SyncConf { token?: string; gistId?: string; base?: State | null; lastSync?: number; lastError?: string; busy?: boolean }

function load(): SyncConf { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } }
let conf: SyncConf = load()
const listeners = new Set<() => void>()
function set(patch: Partial<SyncConf>) {
  conf = { ...conf, ...patch }
  try { const { busy: _b, ...persist } = conf; localStorage.setItem(KEY, JSON.stringify(persist)) } catch {}
  listeners.forEach((l) => l())
}
export const useSync = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => conf)

/** El token o el Gist ya no sirven */
class GistDenied extends Error {}

async function gh(path: string, init: RequestInit = {}) {
  const r = await fetch(API + path, { ...init, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${conf.token}`, 'Content-Type': 'application/json', ...(init.headers || {}) } })
  if (r.status === 401) throw new GistDenied('El token no es válido o ha caducado.')
  if (r.status === 403 || r.status === 404) throw new GistDenied('El token no tiene permiso de lectura y escritura en Gists.')
  if (!r.ok) throw new Error(`GitHub respondió ${r.status}.`)
  return r.json()
}

/* ---------- sincronizar ---------- */
let running: Promise<void> | null = null
export function syncNow(): Promise<void> {
  if (hasAccount()) return syncAccount()
  if (!conf.token) return Promise.resolve()
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve()
  running ??= doSync().finally(() => { running = null })
  return running
}

async function findGist(): Promise<string | undefined> {
  for (let page = 1; page <= 5; page++) {
    const list = await gh(`/gists?per_page=100&page=${page}`)
    const hit = list.find((g: { files: Record<string, unknown>; id: string }) => g.files && g.files[FILE])
    if (hit) return hit.id
    if (list.length < 100) return undefined
  }
}

type Files = { files?: Record<string, { content?: string; truncated?: boolean; raw_url?: string } | undefined> }
async function readFile<T>(gist: Files, name: string): Promise<T | null> {
  const f = gist.files?.[name]
  const txt = f?.truncated && f.raw_url ? await (await fetch(f.raw_url)).text() : f?.content
  return txt ? JSON.parse(txt) : null
}

/** Fusiona con el Gist y devuelve lo que tenía. */
async function syncGist(): Promise<Files> {
  let gistId = conf.gistId || (await findGist())
  const gist: Files = gistId ? await gh(`/gists/${gistId}`) : {}
  const saved = await readFile<State>(gist, FILE)
  const local = getState()
  const merged = saved ? merge(normalizeState(saved), local, conf.base) : local
  const files = { [FILE]: { content: JSON.stringify({ ...merged, settings: undefined }) } }
  if (gistId) await gh(`/gists/${gistId}`, { method: 'PATCH', body: JSON.stringify({ files }) })
  else gistId = (await gh('/gists', { method: 'POST', body: JSON.stringify({ description: DESC, public: false, files }) })).id
  // Si mientras tanto se respondió algo, no lo pisamos: se fusiona en la próxima.
  const now = getState()
  replaceState(now === local ? merged : merge(merged, now, local))
  set({ gistId, base: merged, lastSync: Date.now() })
  return gist
}

async function doSync() {
  set({ busy: true, lastError: undefined })
  try { await syncGist() } catch (e) { set({ lastError: e instanceof Error ? e.message : String(e) }) } finally { set({ busy: false }) }
}

/* ---------- paso del Gist a la cuenta ---------- */
interface Moved { uid: string; state: State }
/**
 * Última sincronización con el Gist antes de subir a la cuenta. `base` es lo que ya está en la cuenta porque otro
 * dispositivo lo pasó desde el mismo Gist: así XP y contadores no se suman dos veces. `moved`, lo que pasa ahora.
 */
export async function startMigration(uid: string): Promise<{ base: State | null; moved: State | null } | null> {
  if (!conf.token) return null
  await running
  try {
    const moved = await readFile<Moved>(await syncGist(), MOVED)
    return { base: moved?.uid === uid ? normalizeState(moved.state) : null, moved: conf.base ?? null }
  } catch (e) {
    if (!(e instanceof GistDenied)) throw e
    return { base: conf.base ?? null, moved: null } // token caducado: vale lo que hay en el dispositivo
  }
}
/** Anota en el Gist lo que ya está en la cuenta y olvida el token. El Gist se queda como copia. */
export async function finishMigration(uid: string, state: State | null) {
  if (conf.token && conf.gistId && state) {
    const content = JSON.stringify({ uid, state } satisfies Moved)
    try { await gh(`/gists/${conf.gistId}`, { method: 'PATCH', body: JSON.stringify({ files: { [MOVED]: { content } } }) }) } catch (e) { if (!(e instanceof GistDenied)) throw e }
  }
  disconnect()
}

export function connect(token: string) {
  set({ token: token.trim(), gistId: undefined, base: null, lastError: undefined })
  return syncNow()
}
export function disconnect() { set({ token: undefined, gistId: undefined, base: null, lastSync: undefined, lastError: undefined }) }

/** Arranque: sincroniza al abrir, al volver a tener red, al volver a la app y tras cada test o al marcar palabras. */
export function startAutoSync() {
  reloadOnStorage()
  // Que el navegador no borre lo guardado aquí si hace días que no se abre o falta espacio. Firefox lo preguntaría en una ventana.
  if (!/firefox/i.test(navigator.userAgent)) void navigator.storage?.persist?.().catch(() => {})
  startAccount()
  syncNow()
  window.addEventListener('online', () => syncNow())
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow() })
  onTestRecorded(() => syncNow())
}
