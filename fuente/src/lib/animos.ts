/** Qué estado de ánimo sale en cada momento y con qué animación, según el espíritu que se lleva (data/animos.ts) */
import { inTests, moveOf, SETS, styleOf, type Animo, type AnimId, type Food, type Style, type TestAnimo } from '../data/animos'
import { animoLines } from '../data/animoVoices'
import type { SpiritArt } from '../data/spirits'
import { comboOf, draw } from './pauses'
import type { Layer } from './sounds'
import { pick } from './random'
import { careOf, spiritOf } from './spirits'
import { EXAM_PASS, getState, studyDay } from './store'

/** Lo que se ve: la animación (id) o, si ese espíritu aún no tiene, su cara (art) con el movimiento del estado */
export type Scene = { animo: Animo; art: SpiritArt; id?: AnimId; /** Lo que come */ food?: Food; /** Lo que dice (data/animoVoices.ts) */ line: string }

/** Una escena de ese estado para el espíritu de la foto. Los dibujos antiguos usan el gato. done: cuántas acaban de salir, para no repetirlas. */
export function sceneOf(animo: Animo, done = 1): Scene {
  const art = spiritOf(getState().photo)?.art ?? 'neko'
  const set = SETS[art]?.[animo]
  const line = !inTests(animo) ? '' : draw(`nihongo-dice-${art}-${animo}`, animoLines(art, animo), (x) => x, done)
  return set ? { animo, art, line, id: draw(`nihongo-animo-${animo}`, set, (x) => x, done) } : { animo, art, line }
}

/** Contentos que no comen: los demás «Contento» son de comer (nadie más tiene dos) */
const CALM: Partial<Record<SpiritArt, readonly AnimId[]>> = { neko: ['neko/aseo', 'neko/caja'] }
/** El último día en que se le ha visto comer al cerrar 5 seguidas, en este dispositivo */
const ATE = 'nihongo-reels-comido'
/** Al responder en los Reels. Cada día no se le ve comer hasta que se cierran 5 aciertos seguidos (`run`), y ahí siempre come. Después, lo que toque */
export function reelScene(ok: boolean, run: boolean): Scene {
  if (!ok) return sceneOf('triste')
  const day = studyDay()
  let ate = false
  try { ate = localStorage.getItem(ATE) === day; if (run) localStorage.setItem(ATE, day) } catch { /* sin almacenamiento, solo al cerrar 5 */ }
  if (ate) return sceneOf(pick(['contento', 'animado']))
  const art = spiritOf(getState().photo)?.art ?? 'neko', calm = CALM[art]
  if (run) {
    const meals = SETS[art]?.contento?.filter((id) => !calm?.includes(id))
    return meals?.length ? { animo: 'contento', art, line: '', id: pick([...meals]) } : sceneOf('comiendo')
  }
  const animo = pick<Animo>(calm ? ['animado', 'contento'] : ['animado', 'animado', 'euforico'])
  return animo === 'contento' ? { animo, art, line: '', id: pick([...calm!]) } : sceneOf(animo)
}

/** Cuándo se pone a masticar, en ms: ahí dice lo rico que está, con la boca llena (scripts/voces_comer.py). Sin valor si no sale comiendo */
export function voiceAt({ animo, art, id }: Scene): number | undefined {
  if (animo === 'comiendo') return 1700
  if (animo !== 'contento' || !id || CALM[art]?.includes(id)) return
  return id === 'neko/sushi' ? 1960 : 1520
}

/** Lo que se queda en pantalla una escena que pasa sola, en ms: 5 segundos o, si a esa altura está a medias de un gesto, hasta que lo acabe. La entrada se ve siempre entera. */
export function sceneMs(scene: Scene) {
  const move = moveOf(scene), intro = move.in ?? []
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
export interface Fed { /** Comiéndoselo */ scene: Scene; /** Cómo se queda después, si no es relamiéndose, y a los cuántos ms */ then?: Scene; eatMs: number; title: string }
/**
 * Lo que pasa al comprar esa comida (su clave), según cómo estaba: se lo come y, si estaba mal, se queda relamiéndose; si estaba contento, Eufórico. Si ya no podía estar mejor, Eufórico también, pero la comida se guarda.
 * Si aún le queda hambre, Triste. Sin valor si quien va en la foto no come (un dibujo antiguo).
 */
export function fedOf(key: string): Fed | undefined {
  const s = getState(), before = careOf(s), after = careOf({ ...s, pearls: { ...s.pearls, [key]: 0 } })
  if (!before || !after) return
  const scene: Scene = { ...sceneOf('comiendo'), food: key.includes('dango') ? 'dango' : 'onigiri' }
  const eaten = { scene, eatMs: (moveOf(scene).in ?? []).reduce((t, b) => t + b.ms, 0) + 500 }
  if (after.hunger) return { ...eaten, then: sceneOf('triste'), title: `Se lo ha comido, pero aún tiene hambre de ${after.hunger === 1 ? '1 día' : `${after.hunger} días`}` }
  if (before.mood === 'feliz' || before.mood === 'flipando') return { ...eaten, then: sceneOf('euforico'), title: '¡Tu avatar ya estaba muy contento! Guardamos la comida para el día que no practiques' }
  return { ...eaten, then: before.mood === 'contento' ? sceneOf('euforico') : undefined, title: '¡Tu avatar ahora sí está contento, sigue con tus rachas para no hacerle sentir mal!' }
}
/** Racha: a lo grande en la primera semana, en los 30 días y cada 50 */
export const streakAnimo = (days: number): Animo => (days === 7 || days === 30 || days % 50 === 0 ? 'euforico' : 'animado')

/** La capa de sonido de cada animación: lo que se oiría al verla (scripts/capas.py). Primero, las que tienen la suya; después, las que siguen un guion; y al final, las caras. */
const LAYER: Partial<Record<AnimId, Layer>> = {
  'neko/rock': 'guitarra', 'neko/ninja': 'ninja', 'neko/samurai': 'espada', 'neko/abanicos': 'baila-neko', 'neko/taiko': 'tamborilero', 'neko/sushi': 'comer-neko', 'neko/aseo': 'aseo', 'neko/caja': 'caja',
  'neko/enfadado': 'enfadado-neko', 'neko/agotado': 'agotado-lento', 'kasa/rock': 'guitarra', 'kasa/abanicos': 'baila-kasa', 'kasa/enfadado': 'enfadado-kasa', 'kasa/agotado': 'agotado-lento',
  // Estos dos tocan el shamisen, no la guitarra
  'abanico/euforico': 'shamisen', 'kokeshi/euforico': 'shamisen', 'mortero/euforico': 'mazo',
}
const STYLE_LAYER: Record<Style, Layer> = { rock: 'guitarra', canta: 'canto', espada: 'espada', ninja: 'ninja', golpe: 'golpe', baila: 'baila', taiko: 'palillos' }
const ANIMO_LAYER: Record<Exclude<TestAnimo, 'euforico' | 'animado'>, Layer> = { contento: 'comer', triste: 'triste', enfadado: 'enfadado', agotado: 'agotado' }
const FACE_LAYER: Record<TestAnimo, Layer> = { euforico: 'rebote', animado: 'cascabel', contento: 'suave', triste: 'triste', enfadado: 'enfadado-cara', agotado: 'agotado-cara' }
export function layerOf({ animo, art, id }: Scene): Layer | undefined {
  if (!inTests(animo)) return
  if (!id) return FACE_LAYER[animo]
  if (LAYER[id]) return LAYER[id]
  if (animo === 'euforico' || animo === 'animado') { const style = styleOf(art, animo); return style && STYLE_LAYER[style] }
  return ANIMO_LAYER[animo]
}
