/**
 * Tests normales dejados a medias, para continuarlos desde el apartado en el que se empezaron (components/Unfinished.tsx).
 * Se guardan solo en este dispositivo, uno por `scope`, con sus preguntas: así una versión nueva de la app no las cambia.
 * El Test JLPT y los duelos guardan los suyos aparte (saveTest, en jlpt.ts) y tienen su propio aviso.
 */
import { useSyncExternalStore } from 'react'
import type { QuizSpec } from '../components/Quiz'
import type { Activity } from './types'

export type UnfinishedSpec = QuizSpec & { saved: NonNullable<QuizSpec['saved']> }
interface Entry { at: number; spec: UnfinishedSpec }

/** Al cambiar la forma de las actividades de modo que las guardadas dejen de funcionar, sube el número: las anteriores se olvidan */
const KEY = 'nihongo-a-medias-1'
const MAX_AGE = 7 * 24 * 3600 * 1000
/** Para no llenar el espacio del dispositivo */
const MAX = 12
const KINDS: Record<Activity['kind'], true> = { choice: true, pairs: true, write: true, order: true, match: true, sequence: true, song: true }

/** Lo semanal cambia cada lunes y la prueba de nivel se ofrece solo al empezar: no se continúan */
export const canKeep = (s: QuizSpec) => !s.jlpt && !s.duel && !s.mission && !s.weekly && !s.comic && !s.placement

const valid = ({ at, spec }: Entry) => {
  const s = spec.saved
  return Date.now() - at < MAX_AGE && s.idx < s.activities.length && s.activities.every((a) => a.kind in KINDS) && s.results.some(Boolean)
}
function load(): Entry[] {
  try { return (JSON.parse(localStorage.getItem(KEY) ?? '[]') as Entry[]).filter(valid) } catch { return [] }
}

/** Del más reciente al más antiguo */
let entries = load()
const listeners = new Set<() => void>()
function set(next: Entry[]) {
  entries = next
  try { localStorage.setItem(KEY, JSON.stringify(entries)) } catch { /* sin espacio: se podrá continuar mientras no se cierre la app */ }
  listeners.forEach((f) => f())
}

export const keepUnfinished = (spec: UnfinishedSpec) => set([{ at: Date.now(), spec }, ...entries.filter((e) => e.spec.scope !== spec.scope)].slice(0, MAX))
export const dropUnfinished = (scope: string) => { if (entries.some((e) => e.spec.scope === scope)) set(entries.filter((e) => e.spec.scope !== scope)) }
/** Al borrar el progreso o cambiar de cuenta */
export const dropAllUnfinished = () => set([])

const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }
/** El último test a medias de un apartado */
export function useUnfinished(has: (scope: string) => boolean): UnfinishedSpec | undefined {
  return useSyncExternalStore(subscribe, () => entries.find((e) => has(e.spec.scope) && valid(e))?.spec)
}

export const pendingOf = ({ saved }: UnfinishedSpec) => saved.activities.length - saved.results.filter(Boolean).length

/** El mismo test, por la primera pregunta sin responder. Con todas respondidas, por la última, desde la que se ve el resultado. */
export function resume(spec: UnfinishedSpec): QuizSpec {
  const { saved } = spec
  const idx = saved.results[saved.idx] ? Math.min(saved.idx + 1, saved.activities.length - 1) : saved.idx
  return { ...spec, activities: saved.activities, saved: { ...saved, idx } }
}
