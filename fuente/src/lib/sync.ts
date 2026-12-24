/**
 * Sincronización del progreso entre dispositivos con un Gist privado de GitHub.
 * Funciona sin conexión: solo sincroniza cuando hay red. Fusión a tres bandas:
 * remoto + (local − base), donde base es lo último que se sincronizó.
 */
import { useSyncExternalStore } from 'react'
import { mergeDuels } from './duels'
import { getState, logTests, mergeLog, replaceState, onTestRecorded, normalizeState, type State, type ReviewEntry } from './store'

const KEY = 'nihongo-sync-v1'
const FILE = 'nihongo-progreso.json'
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

async function gh(path: string, init: RequestInit = {}) {
  const r = await fetch(API + path, { ...init, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${conf.token}`, 'Content-Type': 'application/json', ...(init.headers || {}) } })
  if (r.status === 401) throw new Error('El token no es válido o ha caducado.')
  if (r.status === 403 || r.status === 404) throw new Error('El token no tiene permiso de lectura y escritura en Gists.')
  if (!r.ok) throw new Error(`GitHub respondió ${r.status}.`)
  return r.json()
}

/* ---------- fusión ---------- */
const num = (r: number, l: number, b: number) => Math.max(0, r + (l - b))
function mergeReview(R: State['review'], L: State['review'], B: State['review']) {
  const out: Record<string, ReviewEntry> = {}
  for (const k of new Set([...Object.keys(R), ...Object.keys(L)])) {
    const r = R[k], l = L[k], b = B[k]
    if (r && l) {
      out[k] = { ...(r.last >= l.last ? r : l) }
      // Marcada en un dispositivo y fallada en el otro: se conservan las dos cosas.
      const marked = !!r.marked !== !!b?.marked ? r.marked : l.marked
      if (marked) out[k].marked = true
      else delete out[k].marked
    }
    else if (l) { if (!(b && !r && b.last >= l.last)) out[k] = l } // borrado en el otro dispositivo
    else if (r) { if (!(b && r.last <= b.last)) out[k] = r } // borrado aquí
  }
  return out
}
/** De cada elemento cuenta lo último que se hizo: marcarlo como aprendido (+) o deshacerlo (−). */
function mergeLearned(R: State['learned'], L: State['learned']) {
  const out: Record<string, number> = { ...R }
  for (const [k, t] of Object.entries(L ?? {})) if (Math.abs(t) >= Math.abs(out[k] ?? 0)) out[k] = t
  return out
}
/** Lo aprendido solo sigue en Repaso si se ha fallado o marcado después. */
const dropLearned = (review: State['review'], learned: Record<string, number>) =>
  Object.fromEntries(Object.entries(review).filter(([k, e]) => !(learned[k] > 0 && e.last <= learned[k])))
const uniqBy = <T,>(a: T[], key: (x: T) => string) => { const m = new Map<string, T>(); a.forEach((x) => m.set(key(x), x)); return [...m.values()] }

export function merge(R: State, L: State, B: State | null | undefined): State {
  // Sin base (primera vez en este dispositivo) se suman los contadores de ambos.
  const b = B ?? { ...L, xp: 0, errors: 0, answered: 0, studySeconds: 0, review: {} }
  const completed = { ...R.completed }
  for (const [k, v] of Object.entries(L.completed)) completed[k] = Math.max(completed[k] ?? 0, v)
  const learned = mergeLearned(R.learned, L.learned)
  const tests = uniqBy([...R.tests, ...L.tests], (t) => `${t.at}|${t.scope}`).sort((x, y) => x.at - y.at)
  return {
    ...L,
    // Nombre y foto: si se cambiaron aquí, gana lo de aquí
    name: L.name !== B?.name ? L.name : (R.name ?? L.name),
    photo: L.photo !== B?.photo ? L.photo : (R.photo ?? L.photo),
    xp: num(R.xp, L.xp, b.xp),
    errors: num(R.errors, L.errors, b.errors),
    answered: num(R.answered, L.answered, b.answered),
    studySeconds: num(R.studySeconds, L.studySeconds, b.studySeconds),
    tests: tests.slice(-500),
    log: logTests(mergeLog(R.log, L.log), tests),
    exams: uniqBy([...(R.exams || []), ...(L.exams || [])], (e) => `${e.at}|${e.level}`).sort((x, y) => x.at - y.at),
    completed,
    review: dropLearned(mergeReview(R.review, L.review, B?.review ?? {}), learned),
    learned,
    days: [...new Set([...R.days, ...L.days])].sort(),
    seen: [...new Set([...R.seen, ...L.seen])],
    gifts: [...new Set([...R.gifts, ...L.gifts])],
    duels: mergeDuels(R.duels, L.duels),
    pearls: { ...R.pearls, ...L.pearls }, // cada entrada es única: ni se duplican ni se pierden
    unlocked: { N4: !!(R.unlocked?.N4 || L.unlocked?.N4) },
    settings: L.settings, // los ajustes son de cada dispositivo
  }
}

/* ---------- sincronizar ---------- */
let running: Promise<void> | null = null
export function syncNow(): Promise<void> {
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

async function doSync() {
  set({ busy: true, lastError: undefined })
  try {
    let gistId = conf.gistId || (await findGist())
    let remote: State | null = null
    if (gistId) {
      const g = await gh(`/gists/${gistId}`)
      const f = g.files?.[FILE]
      let txt: string | undefined = f?.content
      if (f?.truncated && f.raw_url) txt = await (await fetch(f.raw_url)).text()
      if (txt) remote = normalizeState(JSON.parse(txt))
    }
    const local = getState()
    const merged = remote ? merge(remote, local, conf.base) : local
    const body = JSON.stringify({ files: { [FILE]: { content: JSON.stringify({ ...merged, settings: undefined }) } } })
    if (gistId) await gh(`/gists/${gistId}`, { method: 'PATCH', body })
    else gistId = (await gh('/gists', { method: 'POST', body: JSON.stringify({ description: DESC, public: false, files: { [FILE]: { content: JSON.stringify({ ...merged, settings: undefined }) } } }) })).id
    // Si mientras tanto se respondió algo, no lo pisamos: se fusiona en la próxima.
    const now = getState()
    replaceState(now === local ? merged : merge(merged, now, local))
    set({ gistId, base: merged, lastSync: Date.now(), busy: false })
  } catch (e) {
    set({ busy: false, lastError: e instanceof Error ? e.message : String(e) })
  }
}

export function connect(token: string) {
  set({ token: token.trim(), gistId: undefined, base: null, lastError: undefined })
  return syncNow()
}
export function disconnect() { set({ token: undefined, gistId: undefined, base: null, lastSync: undefined, lastError: undefined }) }

/** Arranque: sincroniza al abrir, al volver a tener red, al volver a la app y tras cada test o al marcar palabras. */
export function startAutoSync() {
  syncNow()
  window.addEventListener('online', () => syncNow())
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow() })
  onTestRecorded(() => syncNow())
}
