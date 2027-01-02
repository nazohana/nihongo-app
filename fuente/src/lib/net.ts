/**
 * Cómo de buena es la conexión y qué se pide antes. Los textos y los ejercicios van dentro de la página, así que llegan siempre primero;
 * después, el avatar que se lleva con sus animaciones, los dibujos de lo que se está viendo y, al final, lo demás (public/sw.js guarda los audios los últimos).
 */
import { SETS } from '../data/animos'
import { mangaSrc } from './mangas'
import { spiritOf } from './spirits'
import { songUrl } from './songAudio'
import { getState } from './store'
import type { Activity } from './types'

/** Por debajo de esto (bytes por ms, unos 1,5 Mb/s) los dibujos tardan demasiado para esperarlos */
const SLOW_RATE = 190
/** Lo medido en la última descarga; Safari no dice cómo es la conexión */
let rate: number | undefined
/** Una descarga pequeña no mide nada: casi todo es la espera */
const measure = (bytes: number, ms: number) => { if (bytes > 40_000 && ms > 0) rate = bytes / ms }

/** La propia página, si ha venido por la red */
function pageRate() {
  const [page] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  if (page?.transferSize > 0) measure(page.encodedBodySize, page.responseEnd - page.responseStart)
}

/** Mala conexión: se enseña el contenido sin esperar a sus dibujos */
export function isSlow() {
  const now = (navigator as { connection?: { saveData?: boolean; effectiveType?: string; downlink?: number } }).connection
  if (now?.saveData || (now?.effectiveType && now.effectiveType !== '4g')) return true
  if (rate === undefined) pageRate()
  return rate !== undefined ? rate < SLOW_RATE : (now?.downlink ?? 10) < 1.5
}

/** Trae un archivo para que ya esté al usarlo, sin descodificarlo */
async function fetchNow(src: string) {
  const t0 = performance.now()
  const res = await fetch(src, { priority: 'high' } as RequestInit)
  const size = (await res.blob()).size, [entry] = performance.getEntriesByName(new URL(src, location.href).href).slice(-1) as PerformanceResourceTiming[]
  // Lo que sale de la caché no mide la conexión
  if (entry?.transferSize > size) measure(size, performance.now() - t0)
}

let mine = ''
/** Las animaciones del avatar que se lleva, las de todos sus estados de ánimo: se ven en cada test */
export async function loadMySpirit() {
  const art = spiritOf(getState().photo)?.art ?? 'neko'
  if (mine === art) return
  mine = art
  const todo = [...new Set(Object.values(SETS[art] ?? {}).flat())].map((id) => `./animos/${id}.webp`)
  await Promise.all([0, 1].map(async () => { for (let f; (f = todo.shift()); ) await fetchNow(f).catch(() => { mine = '' }) }))
}

/** Los dibujos de una actividad, con su ruta */
function picPaths(a: Activity): string[] {
  const scenes = [
    ...('images' in a && a.images ? a.images : []),
    ...(a.kind === 'match' ? [...a.items.map((x) => x.img), a.dish?.img] : []),
    ...(a.kind === 'talk' ? [a.pic, ...a.steps.flatMap((s) => s.options.map((o) => o.img))] : []),
    ...(a.kind === 'choice' ? a.options.map((o) => o.img) : []),
    ...(a.kind === 'game' && a.play.type === 'find' ? [a.play.scene] : []),
  ].flatMap((id) => (id ? [`./scenes/${id}.webp`] : []))
  const own = a.kind === 'game' && a.play.type === 'board' ? [...a.play.items, ...a.play.spots].flatMap((x) => (x.img ? [`./${x.img}.webp`] : [])) : []
  return [...scenes, ...own, ...(a.kind === 'choice' && a.panel ? [a.panel.src] : []), ...(a.kind === 'manga' ? [mangaSrc(a.manga)] : [])]
}
/** Su grabación, si la tiene */
function audioOf(a: Activity) {
  if (a.kind === 'talk') return a.read ? undefined : `talks/${a.talk}`
  if (a.kind === 'song') return a.song.id
  if (a.kind === 'choice' && a.rec) return `jlpt/${a.rec.id}`
  return (a.kind === 'choice' || a.kind === 'order') && a.clip ? a.clip.song : undefined
}

/** Pide ya lo de las preguntas que vienen: primero los dibujos y después los audios */
export async function loadNext(acts: Activity[]) {
  await Promise.all(acts.flatMap(picPaths).map((src) => { const img = new Image(); img.src = src; return img.decode().catch(() => {}) }))
  for (const a of acts) { const id = audioOf(a); if (id) await songUrl(id).catch(() => {}) }
}
