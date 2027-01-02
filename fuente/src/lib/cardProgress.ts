/**
 * El progreso dentro de cada carta de la Ruta: las actividades de su test que ya están respondidas, bien o mal. No se guarda aparte: es el test a medias de la carta (lib/unfinished.ts), así que se puede empezar en un sitio (la Ruta, los Reels) y seguir en otro.
 * Al responder la última hay que abrir el test (`cardTest`): Quiz enseña el resultado, pone la nota a la carta y da los premios.
 */
import type { QuizSpec, Result } from '../components/Quiz'
import { testOf, type Step } from './route'
import { hardness } from './traps'
import type { Activity } from './types'
import { keepUnfinished, resume, resumeAt, unfinishedOf, type UnfinishedSpec } from './unfinished'

/** Tests preparados que aún no tienen ninguna respuesta: mientras no se cierra la app ni cambia la dificultad, la carta enseña siempre las mismas actividades */
const fresh = new Map<string, { spec: UnfinishedSpec; hard: number }>()
function specOf(step: Step): UnfinishedSpec {
  const kept = unfinishedOf(step.id)
  if (kept) { fresh.delete(step.id); return kept }
  const hard = hardness()
  if (fresh.get(step.id)?.hard !== hard) {
    const spec = testOf(step)
    fresh.set(step.id, { hard, spec: { ...spec, saved: { activities: spec.activities, results: [], idx: 0, score: 0, parts: { lengua: { ok: 0, total: 0 }, escucha: { ok: 0, total: 0 } }, seconds: 0 } } })
  }
  return fresh.get(step.id)!.spec
}
const put = (step: Step, spec: UnfinishedSpec) => { fresh.delete(step.id); keepUnfinished(spec) }

/** Cuántas actividades lleva y cuántas tiene */
export const shareOf = ({ results, activities }: Pick<UnfinishedSpec['saved'], 'results' | 'activities'>) => ({ done: results.filter(Boolean).length, total: activities.length })
/** La actividad que toca en una carta y por dónde va. Sin `activity`, está todo respondido: falta abrir `cardTest` para ver el resultado */
export function cardNow(step: Step): { activity?: Activity; done: number; total: number } {
  const { saved } = specOf(step), share = shareOf(saved)
  return { activity: share.done < share.total ? saved.activities[resumeAt(saved)] : undefined, ...share }
}
/** Las actividades sin responder de una carta, en su orden. Mirarlas no guarda nada */
export const cardLeft = (step: Step): Activity[] => { const { saved } = specOf(step); return saved.activities.filter((_, i) => !saved.results[i]) }
/** Apunta la respuesta de la actividad que toca o, si se ha hecho otra, de `activity`: pasa a ser la que toca y, si no era de este test, ocupa el sitio de una pendiente, mejor de las que no son de elegir. Devuelve si era la última. No toca ni Repaso (recordAnswer) ni la XP */
export function answerCard(step: Step, result: Result, seconds = 0, activity?: Activity): boolean {
  const spec = specOf(step), { saved } = spec, idx = resumeAt(saved)
  if (saved.results[idx]) return true
  const activities = [...saved.activities]
  if (activity) {
    const same = JSON.stringify(activity), left = activities.map((_, i) => i).filter((i) => i >= idx)
    let at = left.find((i) => JSON.stringify(activities[i]) === same)
    // De un manga, en los Reels solo se hace una pregunta: ocupa el sitio del mismo
    if (at === undefined) { at = left.find((i) => { const x = activities[i]; return x.kind === 'manga' && activity.kind === 'manga' && x.manga === activity.manga }) ?? left.find((i) => !['choice', 'game'].includes(activities[i].kind)) ?? idx; activities[at] = activity }
    ;[activities[idx], activities[at]] = [activities[at], activities[idx]]
  }
  const results = [...saved.results]
  results[idx] = result
  put(step, { ...spec, activities, saved: { ...saved, activities, results, idx, score: saved.score + (result.ok ? 1 : 0), seconds: saved.seconds + seconds } })
  return results.filter(Boolean).length === activities.length
}
/** El test de la carta por donde iba: para seguirlo entero o, con todo respondido, para ver el resultado */
export const cardTest = (step: Step): QuizSpec => { const spec = specOf(step); return spec.saved.results.some(Boolean) ? resume(spec) : { ...spec, saved: undefined } }
