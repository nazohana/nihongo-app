/** Qué estado de ánimo sale en cada momento y con qué animación, según el espíritu que se lleva (data/animos.ts) */
import { euphoriaOf, FACE_MOVES, MOVES, SETS, type Animo, type AnimId, type Euphoria } from '../data/animos'
import { animoLines } from '../data/animoVoices'
import type { SpiritArt } from '../data/spirits'
import { comboOf, draw } from './pauses'
import type { PrizeSound } from './sounds'
import { careOf, spiritOf } from './spirits'
import { EXAM_PASS, getState } from './store'

/** Lo que se ve: la animación (id) o, si ese espíritu aún no tiene, su cara (art) con el movimiento del estado */
export type Scene = { animo: Animo; art: SpiritArt; id?: AnimId; /** Lo que dice (data/animoVoices.ts) */ line: string }

/** Una escena de ese estado para el espíritu de la foto. Los que no tienen dibujos propios, y las leyendas, usan el gato. done: cuántas acaban de salir, para no repetirlas. */
export function sceneOf(animo: Animo, done = 1): Scene {
  const art = spiritOf(getState().photo)?.art ?? 'neko'
  const set = SETS[art]?.[animo]
  const line = draw(`nihongo-dice-${art}-${animo}`, animoLines(art, animo), (x) => x, done)
  return set ? { animo, art, line, id: draw(`nihongo-animo-${animo}`, set, (x) => x, done) } : { animo, art, line }
}

/** Lo que se queda en pantalla una escena que pasa sola, en ms: 5 segundos o, si a esa altura está a medias de un gesto, hasta que lo acabe. La entrada se ve siempre entera. */
export function sceneMs({ animo, id }: Scene) {
  const move = id ? MOVES[id] : FACE_MOVES[animo], intro = move.in ?? []
  let t = 0
  for (const [i, { ms }] of [...intro, ...move.loop, ...move.loop].entries()) {
    if (t >= 5000 && i >= intro.length) break
    t += ms
  }
  return Math.max(5000, Math.min(t, 7500))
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
/**
 * Pausa a mitad de un test. Con la última parte entera sin fallos, Contento; con dos o más, Animado (el final perfecto es Eufórico, en resultAnimo).
 * Si el combo se ha cortado, depende de todo lo acertado hasta ahí: Triste, Enfadado o, lo peor, Agotado. gentle: en la prueba de nivel es normal fallar, y nadie se pone así.
 */
export function pauseAnimo(hits: boolean[], total: number, gentle = false): Animo {
  const combo = comboOf(hits, total)
  if (combo) return combo > 1 ? 'animado' : 'contento'
  if (gentle) return 'contento'
  const pct = (hits.filter(Boolean).length / hits.length) * 100
  return pct >= 67 ? 'triste' : pct >= 34 ? 'enfadado' : 'agotado'
}
/** Al darle de comer: lo que se ve, y el titular */
export interface Fed { scene: Scene; title: string }
/**
 * Lo que pasa al comprar esa comida (su clave), según cómo estaba. Mal: Contento. Contento: Eufórico. Si ya no podía estar mejor, Eufórico también, pero la comida se guarda.
 * Si aún le queda hambre, sigue Triste. Sin valor si quien va en la foto no come (una leyenda).
 */
export function fedOf(key: string): Fed | undefined {
  const s = getState(), before = careOf(s), after = careOf({ ...s, pearls: { ...s.pearls, [key]: 0 } })
  if (!before || !after) return
  if (after.hunger) return { scene: sceneOf('triste'), title: `Se lo ha comido, pero aún tiene hambre de ${after.hunger === 1 ? '1 día' : `${after.hunger} días`}` }
  if (before.mood === 'feliz' || before.mood === 'flipando') return { scene: sceneOf('euforico'), title: '¡Tu avatar ya estaba muy contento! Guardamos la comida para el día que no practiques' }
  return { scene: sceneOf(before.mood === 'contento' ? 'euforico' : 'contento'), title: '¡Tu avatar ahora sí está contento, sigue con tus rachas para no hacerle sentir mal!' }
}
/** Racha: a lo grande en la primera semana, en los 30 días y cada 50 */
export const streakAnimo = (days: number): Animo => (days === 7 || days === 30 || days % 50 === 0 ? 'euforico' : 'animado')

/** Las eufóricas que suenan al subir de nivel y cuándo empieza el sonido, en segundos: al compás de MOVES */
const SOUND: Partial<Record<AnimId, [PrizeSound, number]>> = { 'neko/ninja': ['ninja', .2], 'neko/samurai': ['tajo', 1.35], 'neko/rock': ['shamisen', 1], 'kasa/rock': ['shamisen', 1] }
const STYLE_SOUND: Partial<Record<Euphoria, [PrizeSound, number]>> = { rock: ['shamisen', 1], espada: ['tajo', 1.35], ninja: ['ninja', .2] }
export const soundOf = (s: Scene) => { const style = s.animo === 'euforico' && euphoriaOf(s.art); return (s.id && SOUND[s.id]) || (style && STYLE_SOUND[style]) || undefined }
