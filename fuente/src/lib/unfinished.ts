/**
 * Prácticas de nivel y pruebas de nivel dejadas a medias, para continuarlas desde Home (components/Continue.tsx) o desde su botón.
 * Se guardan solo en este dispositivo, una por `scope`, con sus preguntas: así una versión nueva de la app no las cambia.
 * El Test JLPT guarda el suyo aparte (saveTest, en jlpt.ts) y también sale en Home. Los demás tests no se guardan: al cerrarlos se avisa (components/LeaveAsk.tsx).
 */
import { useSyncExternalStore } from 'react'
import type { QuizSpec } from '../components/Quiz'
import type { Activity } from './types'

export type UnfinishedSpec = QuizSpec & { saved: NonNullable<QuizSpec['saved']> }
interface Entry { at: number; spec: UnfinishedSpec }

/** Al cambiar la forma de las actividades de modo que las guardadas dejen de funcionar, sube el número: las anteriores se olvidan */
const KEY = 'nihongo-a-medias-1'
export const KEEP_DAYS = 7
const MAX_AGE = KEEP_DAYS * 24 * 3600 * 1000
/** Para no llenar el espacio del dispositivo */
const MAX = 12
const KINDS: Record<Activity['kind'], true> = { choice: true, pairs: true, write: true, order: true, match: true, sequence: true, song: true, talk: true }

/** Con estas preguntas o más, un test se guarda */
const LONG = 30
/** Las prácticas de N5 y N4 y los tests largos, como la prueba de nivel. Un test corto se hace de una vez. */
export const canKeep = (s: QuizSpec) => !s.jlpt && !s.duel && (!!s.exam || s.activities.length >= LONG)

const valid = ({ at, spec }: Entry) => {
  const s = spec.saved
  return Date.now() - at < MAX_AGE && canKeep(spec) && s.idx < s.activities.length && s.activities.every((a) => a.kind in KINDS) && s.results.some(Boolean)
}
function load(): Entry[] {
  try { return (JSON.parse(localStorage.getItem(KEY) ?? '[]') as Entry[]).filter(valid) } catch { return [] }
}

/** Del más reciente al más antiguo */
let entries = load()
// Los tests cortos que guardaban las versiones anteriores, y lo caducado, se borran
try { if (localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(entries)) } catch { /* se quitan al guardar el siguiente */ }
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
/** El test a medias con ese `scope`, fuera de los componentes */
export const unfinishedOf = (scope: string) => entries.find((e) => e.spec.scope === scope && valid(e))?.spec
/** El último test a medias que cumple `has` */
export function useUnfinished(has: (scope: string) => boolean): UnfinishedSpec | undefined {
  return useSyncExternalStore(subscribe, () => entries.find((e) => has(e.spec.scope) && valid(e))?.spec)
}

/** Todos, del más reciente al más antiguo */
export const useAllUnfinished = () => useSyncExternalStore(subscribe, () => entries).filter(valid).map((e) => e.spec)

export const pendingOf = ({ saved }: Pick<UnfinishedSpec, 'saved'>) => saved.activities.length - saved.results.filter(Boolean).length

/** Por dónde se sigue: la primera pregunta sin responder. Con todas respondidas, la última, desde la que se ve el resultado. */
export const resumeAt = ({ idx, results, activities }: Pick<UnfinishedSpec['saved'], 'idx' | 'results' | 'activities'>) => (results[idx] ? Math.min(idx + 1, activities.length - 1) : idx)
/** Botón de una práctica o un Test JLPT a medias */
export const continueLabel = (s: UnfinishedSpec['saved']) => (pendingOf({ saved: s }) ? `Continuar por la pregunta ${resumeAt(s) + 1}` : 'Ver el resultado')
/** Lo mismo, donde ya se dice por qué pregunta va: «Continuar test» */
export const goOn = (s: UnfinishedSpec['saved'], what: string) => (pendingOf({ saved: s }) ? `Continuar ${what}` : 'Ver el resultado')
export const resume = (spec: UnfinishedSpec): QuizSpec => ({ ...spec, activities: spec.saved.activities, saved: { ...spec.saved, idx: resumeAt(spec.saved) } })
