/**
 * Cuántas preguntas lleva cada test según la constancia de cada persona: cortos para quien se conecta poco y más largos según va cogiendo el ritmo.
 * Se calcula con los días de estudio ya guardados (State.days), en el dispositivo y sin enviar nada. No se guarda aparte, así que
 * sale lo mismo en todos los dispositivos sincronizados.
 *
 * Cada 7 días desde el primer día de estudio se miran esos 7 y se sube un paso, se baja uno o se deja igual. Las reglas se ajustan aquí.
 * Las preguntas de los Reels que salvan la racha (reelGoal) suben y bajan igual, con sus propios pasos.
 * No vale para los exámenes ni para lo semanal (misión, karaoke e historietas), que tienen sus propias preguntas. Un duelo guarda su número al crearse.
 */
import { addDays, longestStreak } from './badges'
import { getState, studyDay, type State } from './store'

/** Preguntas de cada paso */
export const STEPS = [6, 8, 10, 12]
export const MAX_LENGTH = STEPS[STEPS.length - 1]
/** Con cuántas se empieza sin historial */
const START = 8
/** Para subir un paso: al menos estos días de los 7, y estos seguidos */
export const UP = { days: 4, run: 3 }
/** Por debajo de cualquiera de los dos, se baja un paso. Entre medias se queda igual. */
const KEEP = { days: 3, run: 2 }
/** Quien ya usaba la app antes de este día hacía tests de MAX_LENGTH: parte de ahí, para que no cambien de golpe */
const SINCE = '2026-12-25'

export function testLength({ days }: Pick<State, 'days'> = getState(), today = studyDay()): number {
  return paced(days, today, STEPS, days.some((d) => d < SINCE) ? MAX_LENGTH : START)
}

/** Preguntas de los Reels que salvan la racha del día. Todos empiezan en REEL_START */
export const REEL_STEPS = [6, 8, 10, 12, 14]
export const REEL_START = 10
/** No cambia a mitad de un día: solo cuentan las semanas ya terminadas */
export const reelGoal = ({ days }: Pick<State, 'days'> = getState(), today = studyDay()) => paced(days, today, REEL_STEPS, REEL_START)

function paced(days: string[], today: string, steps: number[], start: number): number {
  const all = [...new Set(days)].sort()
  if (!all.length) return start
  let step = steps.indexOf(start)
  // Solo cuentan los periodos de 7 días ya terminados
  for (let from = all[0], next = addDays(from, 7); next <= today; from = next, next = addDays(from, 7)) {
    const done = all.filter((d) => d >= from && d < next)
    const run = longestStreak({ days: done, saved: new Set() })
    if (done.length >= UP.days && run >= UP.run) step = Math.min(step + 1, steps.length - 1)
    else if (done.length < KEEP.days || run < KEEP.run) step = Math.max(step - 1, 0)
  }
  return steps[step]
}
