/** Qué estado de ánimo sale en cada momento y con qué animación, según el espíritu que se lleva (data/animos.ts) */
import { SETS, type Animo, type AnimId } from '../data/animos'
import type { SpiritArt } from '../data/spirits'
import { draw } from './pauses'
import type { PrizeSound } from './sounds'
import { spiritOf } from './spirits'
import { EXAM_PASS, getState } from './store'

/** Lo que se ve: la animación (id) o, si ese espíritu aún no tiene, su cara (art) con el movimiento del estado */
export type Scene = { animo: Animo; art: SpiritArt; id?: AnimId }

/** Una escena de ese estado para el espíritu de la foto. Los que no tienen dibujos propios, y las leyendas, usan el gato. done: cuántas acaban de salir, para no repetirlas. */
export function sceneOf(animo: Animo, done = 1): Scene {
  const art = spiritOf(getState().photo)?.art ?? 'neko'
  const set = SETS[art]?.[animo]
  return set ? { animo, art, id: draw(`nihongo-animo-${animo}`, set, (x) => x, done) } : { animo, art }
}

/** Por debajo es un mal test */
const LOW = 50
/** Resultado de un test. before: la nota del test anterior; un segundo test flojo seguido enfada. exam: hay que llegar a EXAM_PASS. */
export function resultAnimo(pct: number, { exam, before = 100 }: { exam?: boolean; before?: number } = {}): Animo {
  if (exam) return pct >= EXAM_PASS ? 'euforico' : 'agotado'
  if (pct === 100) return 'euforico'
  if (pct >= 75) return 'animado'
  if (pct >= LOW) return 'contento'
  return before < LOW ? 'enfadado' : 'triste'
}
/** Pausa a mitad de un test. cheer: de qué son los ánimos (pickCheer) */
export function pauseAnimo(hits: boolean[], cheer: 'racha' | 'final' | 'animo'): Animo {
  if (cheer === 'racha') return 'animado'
  if (hits.filter(Boolean).length / hits.length < .4) return 'agotado'
  return cheer === 'final' ? 'animado' : 'contento'
}
/** Racha: a lo grande en la primera semana, en los 30 días y cada 50 */
export const streakAnimo = (days: number): Animo => (days === 7 || days === 30 || days % 50 === 0 ? 'euforico' : 'animado')

/** Las eufóricas que suenan al subir de nivel y cuándo empieza el sonido, en segundos: al compás de MOVES */
const SOUND: Partial<Record<AnimId, [PrizeSound, number]>> = { 'neko/ninja': ['ninja', .2], 'neko/samurai': ['tajo', 1.35], 'neko/rock': ['shamisen', 1], 'kasa/rock': ['shamisen', 1] }
export const soundOf = (s: Scene) => s.id && SOUND[s.id]
