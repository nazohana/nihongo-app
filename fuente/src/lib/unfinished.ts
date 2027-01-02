/**
 * Tests y actividades dejados a medias. Se guardan según se responden; al cerrar un test o una práctica se pregunta si se quedan guardados (components/SaveAsk.tsx).
 * Se continúan o se repiten desde la tarjeta de su sección (components/GoOn.tsx), y la burbuja de esa sección, en Home, lleva un badge rojo. Lo que no tiene tarjeta propia sale al principio de su sección (components/Continue.tsx).
 * Solo en este dispositivo, uno por clave (keyOf), con sus preguntas: así una versión nueva de la app no las cambia. El Test JLPT guarda el suyo aparte (saveTest, en jlpt.ts).
 */
import { useSyncExternalStore } from 'react'
import type { QuizSpec } from '../components/Quiz'
import { weekOf } from './badges'
import type { Activity } from './types'

export type UnfinishedSpec = QuizSpec & { saved: NonNullable<QuizSpec['saved']> }
interface Entry { at: number; spec: UnfinishedSpec }

/** Al cambiar la forma de las actividades de modo que las guardadas dejen de funcionar, sube el número: las anteriores se olvidan */
const KEY = 'nihongo-a-medias-1'
export const KEEP_DAYS = 7
const MAX_AGE = KEEP_DAYS * 24 * 3600 * 1000
/** Para no llenar el espacio del dispositivo */
const MAX = 24
const KINDS: Record<Activity['kind'], true> = { choice: true, pairs: true, write: true, order: true, match: true, sequence: true, song: true, talk: true, manga: true, comic: true, game: true }

/** El Test JLPT guarda el suyo aparte */
export const canKeep = (s: QuizSpec) => !s.jlpt
/** Lo de cada semana cuenta para ella: solo se continúa hasta el lunes */
const inWeek = ({ mission, weekly }: QuizSpec) => { const week = mission?.week ?? weekly?.split('@')[1]; return !week || week === weekOf() }

/** El test de un duelo: cada duelo guarda el suyo */
export const duelKey = (id: string) => `duelo-${id}`
/** Con lo que se busca cada uno, casi siempre su `scope`. Lo de las zonas de Japón lleva detrás «@ruta»: una canción puede estar además en Karaoke. Un test de varias lecciones de una ruta lleva «+», para no confundirlo con el suyo */
export function keyOf({ scope, mission, completes, duel }: QuizSpec): string {
  if (duel) return duelKey(duel)
  if (mission) return `mision-${mission.theme.id}`
  if (/^(song|story)-/.test(scope) && completes.some((x) => x.endsWith('@ruta'))) return scope + '@ruta'
  return /^[tk]\d/.test(scope) && !completes.length ? scope + '+' : scope
}

/** Una lección o el test de una ruta: su carta enseña lo que lleva hecho, así que no caduca ni cuenta para el tope */
const isLesson = ({ scope, completes }: QuizSpec) => /^(t(\d|orii)|k\d)/.test(scope) && completes.includes(scope)

const valid = ({ at, spec }: Entry) => {
  const s = spec.saved
  return (isLesson(spec) || Date.now() - at < MAX_AGE) && inWeek(spec) && s.idx < s.activities.length && s.activities.every((a) => a.kind in KINDS) && s.results.some(Boolean)
}
function load(): Entry[] {
  try { return (JSON.parse(localStorage.getItem(KEY) ?? '[]') as Entry[]).filter(valid) } catch { return [] }
}

/** Del más reciente al más antiguo */
let entries = load()
const listeners = new Set<() => void>()
function set(next: Entry[]) {
  entries = next
  // Sin espacio, se olvidan los más antiguos
  for (let n = entries.length; n >= 0; n = n > 1 ? n >> 1 : n - 1) {
    try { localStorage.setItem(KEY, JSON.stringify(entries.slice(0, n))); break } catch { /* con menos */ }
  }
  listeners.forEach((f) => f())
}
/** Ha cambiado un Test JLPT guardado: quien enseña lo que está a medias se pone al día */
export const touchUnfinished = () => { entries = [...entries]; listeners.forEach((f) => f()) }

export const keepUnfinished = (spec: UnfinishedSpec) => {
  let n = 0
  set([{ at: Date.now(), spec }, ...entries.filter((e) => keyOf(e.spec) !== keyOf(spec))].filter((e) => isLesson(e.spec) || ++n <= MAX))
}
export const dropUnfinished = (key: string) => { if (entries.some((e) => keyOf(e.spec) === key)) set(entries.filter((e) => keyOf(e.spec) !== key)) }
/** Al borrar el progreso o cambiar de cuenta */
export const dropAllUnfinished = () => { localStorage.removeItem(SEEN); set([]) }

const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }
/** El que está a medias con esa clave (keyOf), fuera de los componentes */
export const unfinishedOf = (key: string) => entries.find((e) => keyOf(e.spec) === key && valid(e))?.spec
const useEntries = () => useSyncExternalStore(subscribe, () => entries).filter(valid)
/** Todos, del más reciente al más antiguo */
export const useAllUnfinished = () => useEntries().map((e) => e.spec)

/** Algo a medias, con lo que hacen sus dos botones */
export interface Left { saved: UnfinishedSpec['saved']; placement?: boolean; go: () => void; again: () => void }
/** Lo que está a medias: `of`, lo de una tarjeta, por su clave; `last`, cuándo se tocó por última vez algo de una sección */
export function useLefts(start: (spec: QuizSpec) => void) {
  const list = useEntries()
  return {
    of: (key: string): Left | undefined => { const spec = list.find((e) => keyOf(e.spec) === key)?.spec; return spec && { saved: spec.saved, go: () => start(resume(spec)), again: () => start(restart(spec)) } },
    last: (has: (key: string) => boolean) => list.find((e) => has(keyOf(e.spec)))?.at,
  }
}

/* ---------- el orden de las burbujas de Home ---------- */
const SEEN = 'nihongo-burbujas-1'
/** Cuándo tuvo cada sección algo a medias por última vez, aunque ya se haya terminado */
export const badgeTimes = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(SEEN) ?? '{}') } catch { return {} } }
export const saveBadgeTimes = (times: Record<string, number>) => { try { localStorage.setItem(SEEN, JSON.stringify(times)) } catch { /* sin espacio: vuelven a su orden */ } }

export const pendingOf = ({ saved }: Pick<UnfinishedSpec, 'saved'>) => saved.activities.length - saved.results.filter(Boolean).length
/** «Te quedan 5 de 8 preguntas». De la prueba de nivel no se dice cuántas tiene */
export const leftText = (saved: UnfinishedSpec['saved'], placement?: boolean) => { const n = pendingOf({ saved }); return placement ? `Vas por la pregunta ${resumeAt(saved) + 1}` : n > 1 ? `Te quedan ${n} de ${saved.activities.length} preguntas` : n ? 'Te queda 1 pregunta' : 'Lo has respondido todo' }

/** Por dónde se sigue: la primera pregunta sin responder. Con todas respondidas, la última, desde la que se ve el resultado. */
export const resumeAt = ({ idx, results, activities }: Pick<UnfinishedSpec['saved'], 'idx' | 'results' | 'activities'>) => (results[idx] ? Math.min(idx + 1, activities.length - 1) : idx)
/** Botón de una práctica o un Test JLPT a medias */
export const continueLabel = (s: UnfinishedSpec['saved']) => (pendingOf({ saved: s }) ? `Continuar por la pregunta ${resumeAt(s) + 1}` : 'Ver el resultado')
/** Lo mismo, donde ya se dice por qué pregunta va: «Continuar test» */
export const goOn = (s: UnfinishedSpec['saved'], what: string) => (pendingOf({ saved: s }) ? `Continuar ${what}` : 'Ver el resultado')
export const resume = (spec: UnfinishedSpec): QuizSpec => ({ ...spec, activities: spec.saved.activities, saved: { ...spec.saved, idx: resumeAt(spec.saved) } })
/** Las mismas preguntas, desde la primera. Lo guardado no se pierde hasta que se responde */
export const restart = (spec: UnfinishedSpec): QuizSpec => ({ ...spec, activities: spec.saved.activities, saved: undefined, again: true })
/** Lo que se empieza desde cualquier sitio: si es una lección, canción o historieta que está a medias, sigue por donde iba. Lo que se elige a mano empieza siempre de nuevo */
export function orResume(spec: QuizSpec): QuizSpec {
  const whole = spec.mission || spec.comic || spec.legend || spec.completes.includes(spec.scope), left = whole && !spec.saved && !spec.again && unfinishedOf(keyOf(spec))
  return left ? resume(left) : spec
}
