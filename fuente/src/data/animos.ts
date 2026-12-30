/**
 * Animaciones por estado de ánimo. Cada estado tiene nombre, para poder hablar de él, y cada espíritu sus propias animaciones (SETS).
 * Cuándo sale cada estado se decide en lib/animos.ts. Cómo se mueve, aquí abajo; lo pinta components/Animo.tsx. Su sonido va al mismo compás: si cambia un tiempo, cámbialo también en scripts/capas.py.
 * Los buenos son enérgicos y divertidos; los malos, escenas de cada día, lentas. Nadie va vestido: como mucho, dos cosas que lo distinguen (peluca, espada, abanicos…).
 */
import { SPIRIT_ARTS, type Mood, type SpiritArt } from './spirits'

export const ANIMOS = {
  euforico: { name: 'Eufórico', good: true },
  animado: { name: 'Animado', good: true },
  contento: { name: 'Contento', good: true },
  triste: { name: 'Triste', good: false },
  enfadado: { name: 'Enfadado', good: false },
  agotado: { name: 'Agotado', good: false },
  // Le da vueltas a una pregunta, tiene una idea y se le olvida. No sale en los tests: es de la bienvenida (components/Welcome.tsx)
  pensativo: { name: 'Pensativo', good: true },
  // Se zampa la comida que se le ha dado (Shop.tsx). Tampoco sale en los tests
  comiendo: { name: 'Comiendo', good: true },
} as const
export type Animo = keyof typeof ANIMOS
/** Los de los tests. «Pensativo» y «Comiendo» van aparte: tienen su guion (think, eat) y no dicen nada */
export type TestAnimo = Exclude<Animo, 'pensativo' | 'comiendo'>
export const inTests = (a: Animo): a is TestAnimo => a !== 'pensativo' && a !== 'comiendo'
const TEST_ANIMOS = (Object.keys(ANIMOS) as Animo[]).filter(inTests)

/** Dibujos sueltos que acompañan: qué, dónde (en px de la lámina, desde el punto del suelo; hacia arriba, negativo), tamaño y cuánto duran en ms */
export type FxKind = 'rayos' | 'polvo' | 'brillo' | 'nota' | 'pesar' | 'vena' | 'vapor' | 'suspiro' | 'zeta' | 'golpe' | 'tronco' | 'duda' | 'idea' | 'puntos' | 'migas'
export type Fx = [kind: FxKind, x: number, y: number, size: number, ms: number]
/**
 * Un momento de la animación: qué dibujo se ve y cuánto dura. Mientras, el cuerpo entero puede ir de un sitio a otro (x, y: % del ancho; r: grados), saltar (arc: alto),
 * temblar (shake), respirar (breathe) o dar una voltereta (spin: de qué ángulo a cuál y alrededor de qué altura, en % del alto). Lo demás gira y se estira desde el suelo.
 */
export interface Beat { f: number; ms: number; x?: [number, number]; y?: [number, number]; r?: [number, number]; spin?: [number, number, number]; arc?: number; shake?: number; breathe?: number; fx?: Fx[] }
/** in: entrada, solo la primera vez; loop: lo que se repite. pop: cuánto se aplasta el cuerpo en cada cambio de dibujo. still: el dibujo que se ve con «Reducir movimiento». */
export interface Move { in?: Beat[]; loop: Beat[]; pop: number; still: number; /** Arranca y frena cada giro despacio, en vez de ir siempre igual de rápido */ soft?: true }

/** Las tiras de scripts/animos.py: dibujos, ancho y alto de cada uno, y dónde queda el punto del suelo */
export const SHEETS = {
  'neko/rock': [6, 513, 459, 235, 453],
  'neko/ninja': [6, 532, 405, 244, 399],
  'neko/samurai': [6, 597, 491, 267, 468],
  'neko/abanicos': [6, 518, 501, 259, 495],
  'neko/taiko': [6, 408, 462, 198, 457],
  'neko/sushi': [6, 448, 445, 240, 440],
  'neko/aseo': [6, 403, 389, 224, 383],
  'neko/caja': [6, 443, 482, 216, 463],
  'neko/triste': [6, 447, 427, 251, 422],
  'neko/enfadado': [6, 490, 395, 232, 365],
  'neko/agotado': [6, 478, 418, 257, 411],
  'kasa/rock': [3, 431, 441, 192, 435],
  'kasa/abanicos': [4, 428, 431, 187, 426],
  'kasa/dango': [4, 329, 482, 153, 476],
  'kasa/triste': [3, 269, 476, 137, 470],
  'kasa/enfadado': [3, 341, 477, 173, 471],
  'kasa/agotado': [4, 359, 478, 180, 469],
  'carpa/euforico': [4, 417, 479, 181, 473],
  'carpa/animado': [4, 375, 455, 192, 450],
  'carpa/contento': [4, 319, 436, 149, 430],
  'carpa/triste': [4, 304, 431, 133, 425],
  'carpa/enfadado': [4, 341, 418, 183, 412],
  'carpa/agotado': [4, 376, 325, 189, 320],
  'daruma/euforico': [4, 399, 457, 181, 452],
  'daruma/animado': [4, 407, 395, 196, 390],
  'daruma/contento': [4, 337, 372, 173, 367],
  'daruma/triste': [4, 363, 350, 168, 344],
  'daruma/enfadado': [4, 398, 380, 207, 374],
  'daruma/agotado': [4, 372, 342, 185, 337],
  'tambor/euforico': [4, 386, 447, 190, 442],
  'tambor/animado': [4, 417, 409, 205, 404],
  'tambor/contento': [4, 290, 372, 135, 366],
  'tambor/triste': [4, 331, 328, 172, 322],
  'tambor/enfadado': [4, 385, 364, 195, 358],
  'tambor/agotado': [4, 374, 367, 188, 362],
  'taza/euforico': [4, 364, 366, 190, 360],
  'taza/animado': [4, 382, 359, 188, 353],
  'taza/contento': [4, 313, 321, 155, 315],
  'taza/triste': [4, 350, 312, 195, 306],
  'taza/enfadado': [4, 348, 339, 176, 333],
  'taza/agotado': [4, 356, 353, 180, 347],
  'abanico/euforico': [4, 388, 457, 199, 451],
  'abanico/animado': [4, 407, 417, 192, 411],
  'abanico/contento': [4, 355, 370, 175, 364],
  'abanico/triste': [4, 339, 359, 169, 353],
  'abanico/enfadado': [4, 353, 368, 183, 363],
  'abanico/agotado': [4, 337, 306, 168, 301],
  'sandalia/euforico': [4, 408, 458, 221, 453],
  'sandalia/animado': [4, 396, 423, 194, 418],
  'sandalia/contento': [4, 256, 400, 128, 395],
  'sandalia/triste': [4, 262, 391, 135, 386],
  'sandalia/enfadado': [4, 355, 425, 169, 419],
  'sandalia/agotado': [4, 365, 385, 185, 379],
  'kotatsu/euforico': [4, 371, 451, 174, 445],
  'kotatsu/animado': [4, 426, 345, 216, 340],
  'kotatsu/contento': [4, 358, 333, 179, 327],
  'kotatsu/triste': [4, 374, 310, 186, 304],
  'kotatsu/enfadado': [4, 369, 353, 184, 348],
  'kotatsu/agotado': [4, 364, 316, 184, 310],
  'piedra/euforico': [4, 333, 395, 126, 390],
  'piedra/animado': [4, 373, 317, 186, 311],
  'piedra/contento': [4, 277, 350, 139, 345],
  'piedra/triste': [4, 336, 328, 186, 323],
  'piedra/enfadado': [4, 363, 333, 196, 327],
  'piedra/agotado': [4, 346, 337, 176, 332],
  'peonza/euforico': [4, 369, 455, 171, 450],
  'peonza/animado': [4, 369, 408, 186, 403],
  'peonza/contento': [4, 296, 375, 152, 369],
  'peonza/triste': [4, 338, 362, 173, 356],
  'peonza/enfadado': [4, 344, 353, 182, 347],
  'peonza/agotado': [4, 371, 358, 191, 352],
  'kokeshi/euforico': [4, 342, 439, 164, 433],
  'kokeshi/animado': [4, 403, 389, 200, 383],
  'kokeshi/contento': [4, 265, 406, 131, 400],
  'kokeshi/triste': [4, 361, 405, 163, 399],
  'kokeshi/enfadado': [4, 313, 412, 159, 406],
  'kokeshi/agotado': [4, 371, 377, 183, 371],
  'espejo/euforico': [4, 387, 472, 185, 466],
  'espejo/animado': [4, 407, 395, 190, 389],
  'espejo/contento': [4, 321, 401, 141, 395],
  'espejo/triste': [4, 379, 373, 198, 368],
  'espejo/enfadado': [4, 378, 376, 203, 370],
  'espejo/agotado': [4, 333, 405, 168, 400],
  'tetera/euforico': [4, 401, 443, 182, 438],
  'tetera/animado': [4, 422, 421, 221, 415],
  'tetera/contento': [4, 377, 385, 182, 379],
  'tetera/triste': [4, 356, 384, 176, 379],
  'tetera/enfadado': [4, 397, 391, 205, 386],
  'tetera/agotado': [4, 382, 355, 198, 350],
  'zorro/euforico': [4, 491, 494, 172, 488],
  'zorro/animado': [4, 389, 405, 194, 399],
  'zorro/contento': [4, 309, 427, 144, 421],
  'zorro/triste': [4, 334, 342, 173, 336],
  'zorro/enfadado': [4, 365, 450, 195, 444],
  'zorro/agotado': [4, 357, 413, 168, 407],
  'farolillo/euforico': [4, 402, 478, 174, 473],
  'farolillo/animado': [4, 395, 386, 205, 380],
  'farolillo/contento': [4, 321, 435, 169, 430],
  'farolillo/triste': [4, 353, 422, 193, 417],
  'farolillo/enfadado': [4, 325, 401, 177, 395],
  'farolillo/agotado': [4, 369, 327, 184, 321],
  'armadura/euforico': [4, 411, 468, 188, 462],
  'armadura/animado': [4, 396, 448, 198, 443],
  'armadura/contento': [4, 301, 428, 150, 422],
  'armadura/triste': [4, 343, 406, 151, 400],
  'armadura/enfadado': [4, 389, 422, 197, 416],
  'armadura/agotado': [4, 349, 384, 172, 379],
  'mortero/euforico': [4, 325, 474, 186, 468],
  'mortero/animado': [4, 389, 421, 191, 415],
  'mortero/contento': [4, 289, 396, 134, 391],
  'mortero/triste': [4, 366, 297, 177, 291],
  'mortero/enfadado': [4, 371, 421, 189, 415],
  'mortero/agotado': [4, 370, 425, 186, 420],
  'neko/pensativo': [8, 364, 383, 195, 378],
  'kasa/pensativo': [8, 339, 472, 160, 467],
  'carpa/pensativo': [8, 349, 495, 174, 490],
  'daruma/pensativo': [8, 404, 418, 178, 413],
  'tambor/pensativo': [8, 352, 360, 193, 355],
  'taza/pensativo': [8, 333, 346, 166, 341],
  'abanico/pensativo': [8, 406, 429, 202, 424],
  'sandalia/pensativo': [8, 306, 443, 160, 438],
  'kotatsu/pensativo': [8, 348, 370, 174, 365],
  'piedra/pensativo': [8, 308, 398, 174, 393],
  'peonza/pensativo': [8, 359, 411, 176, 406],
  'kokeshi/pensativo': [8, 308, 422, 161, 417],
  'espejo/pensativo': [8, 353, 421, 179, 416],
  'tetera/pensativo': [8, 347, 393, 186, 388],
  'zorro/pensativo': [8, 367, 441, 192, 436],
  'farolillo/pensativo': [8, 293, 423, 146, 384],
  'armadura/pensativo': [8, 371, 446, 155, 441],
  'mortero/pensativo': [8, 398, 438, 175, 433],
  'pincel/pensativo': [8, 288, 494, 131, 489],
  'cojin/pensativo': [8, 387, 393, 182, 388],
  'pergamino/pensativo': [8, 257, 438, 129, 433],
  'abaco/pensativo': [8, 353, 371, 177, 366],
  'bento/pensativo': [8, 337, 432, 169, 427],
  'temari/pensativo': [8, 346, 408, 188, 403],
  'campanilla/pensativo': [8, 360, 461, 172, 456],
  'kendama/pensativo': [8, 317, 418, 164, 413],
  'furoshiki/pensativo': [8, 382, 436, 199, 431],
  'neko/comiendo': [8, 323, 396, 156, 391],
  'kasa/comiendo': [8, 299, 487, 143, 482],
  'carpa/comiendo': [8, 358, 450, 175, 445],
  'daruma/comiendo': [8, 362, 432, 183, 427],
  'tambor/comiendo': [8, 347, 407, 179, 402],
  'taza/comiendo': [8, 363, 358, 198, 353],
  'abanico/comiendo': [8, 385, 407, 182, 402],
  'sandalia/comiendo': [8, 322, 470, 157, 465],
  'kotatsu/comiendo': [8, 373, 361, 186, 356],
  'piedra/comiendo': [8, 341, 370, 160, 365],
  'peonza/comiendo': [8, 379, 436, 202, 431],
  'kokeshi/comiendo': [8, 345, 443, 189, 438],
  'espejo/comiendo': [8, 344, 423, 178, 418],
  'tetera/comiendo': [8, 367, 430, 197, 425],
  'zorro/comiendo': [8, 343, 454, 185, 449],
  'farolillo/comiendo': [8, 333, 431, 166, 404],
  'armadura/comiendo': [8, 338, 430, 179, 425],
  'mortero/comiendo': [8, 357, 395, 181, 390],
  'pincel/comiendo': [8, 278, 483, 124, 478],
  'cojin/comiendo': [8, 368, 391, 185, 386],
  'pergamino/comiendo': [8, 295, 451, 149, 446],
  'abaco/comiendo': [8, 363, 410, 180, 405],
  'bento/comiendo': [8, 356, 382, 194, 377],
  'temari/comiendo': [8, 400, 379, 209, 374],
  'campanilla/comiendo': [8, 306, 482, 173, 477],
  'kendama/comiendo': [8, 366, 470, 200, 465],
  'furoshiki/comiendo': [8, 441, 452, 240, 447],
} as const
export type AnimId = keyof typeof SHEETS

/**
 * Los espíritus que siguen todos el mismo guion (YOKAI_MOVES): cuatro dibujos por estado, en public/animos/<espíritu>/<estado>.webp.
 * Lo que cambia de uno a otro es qué hacen cuando están eufóricos (guitarra, micrófono, espada, estrella ninja o un golpe con todas sus fuerzas) y animados (baile o tambor).
 */
const YOKAIS = {
  carpa: ['rock', 'baila'], daruma: ['rock', 'baila'], tambor: ['golpe', 'baila'], taza: ['canta', 'baila'], abanico: ['rock', 'baila'], sandalia: ['ninja', 'taiko'],
  kotatsu: ['rock', 'baila'], piedra: ['rock', 'baila'], peonza: ['rock', 'taiko'], kokeshi: ['rock', 'baila'], espejo: ['rock', 'baila'], tetera: ['rock', 'taiko'],
  zorro: ['espada', 'baila'], farolillo: ['rock', 'baila'], armadura: ['espada', 'taiko'], mortero: ['golpe', 'baila'],
} as const
type Yokai = keyof typeof YOKAIS
type Euphoria = (typeof YOKAIS)[Yokai][0]
/** Qué hace eufórico o animado, para saber cómo suena (lib/animos.ts) */
export type Style = (typeof YOKAIS)[Yokai][number]
export const styleOf = (art: SpiritArt, animo: 'euforico' | 'animado'): Style | undefined => YOKAIS[art as Yokai]?.[animo === 'euforico' ? 0 : 1]
const yokais = Object.keys(YOKAIS) as Yokai[]

/** Las de cada espíritu en cada estado; si hay varias, salen por turnos. Quien no está aquí usa las caras que ya tiene (FACES). */
const TEST_SETS: Partial<Record<SpiritArt, Record<TestAnimo, readonly AnimId[]>>> = {
  neko: {
    euforico: ['neko/ninja', 'neko/samurai', 'neko/rock'], animado: ['neko/taiko', 'neko/abanicos'], contento: ['neko/sushi', 'neko/aseo', 'neko/caja'],
    triste: ['neko/triste'], enfadado: ['neko/enfadado'], agotado: ['neko/agotado'],
  },
  kasa: {
    euforico: ['kasa/rock'], animado: ['kasa/abanicos'], contento: ['kasa/dango'],
    triste: ['kasa/triste'], enfadado: ['kasa/enfadado'], agotado: ['kasa/agotado'],
  },
  ...Object.fromEntries(yokais.map((y) => [y, Object.fromEntries(TEST_ANIMOS.map((a) => [a, [`${y}/${a}`]]))])),
}
export const SETS = Object.fromEntries(SPIRIT_ARTS.map((art) => [art, { ...TEST_SETS[art], pensativo: [`${art}/pensativo`], comiendo: [`${art}/comiendo`] }])) as unknown as Record<SpiritArt, Partial<Record<Animo, readonly AnimId[]>>>
/** Para los espíritus que aún no tienen animaciones propias: su cara de siempre, en su círculo, con el movimiento del estado (FACE_MOVES) */
export const FACES: Record<Animo, Mood> = { euforico: 'flipando', animado: 'feliz', contento: 'contento', triste: 'triste', enfadado: 'receloso', agotado: 'enfermo', pensativo: 'receloso', comiendo: 'feliz' }

const times = (n: number, beats: Beat[]) => Array.from({ length: n }, () => beats).flat()
/** Cuándo da el primer golpe a la guitarra */
const ROCK_IN = 1000

const OWN_MOVES = {
  'neko/rock': {
    pop: .07, still: 5,
    in: [
      { f: 4, ms: 550, x: [-190, 0], arc: 24, r: [-16, 6] },
      { f: 0, ms: ROCK_IN - 550, breathe: .03, fx: [['polvo', 0, 0, 1, 700]] },
      { f: 1, ms: 240, shake: 1.2, fx: [['rayos', 10, -210, 1, 420]] },
      ...times(2, [{ f: 3, ms: 210, r: [0, 5] }, { f: 1, ms: 210, r: [2, -4] }]),
      { f: 2, ms: 560, shake: 1, r: [0, -7], fx: [['nota', 210, -330, 1, 900], ['nota', -190, -300, .8, 1000]] },
      { f: 4, ms: 470, arc: 22, r: [-5, 5] },
      { f: 5, ms: 700, shake: .5, fx: [['rayos', 0, -210, 1.15, 600], ['polvo', 0, 0, 1.2, 800]] },
    ],
    loop: [{ f: 5, ms: 2400, breathe: .02, fx: [['brillo', -45, -420, 1, 700]] }],
  },
  'neko/ninja': {
    pop: .1, still: 5,
    in: [
      { f: 0, ms: 330, x: [-230, -75] },
      { f: 1, ms: 420, x: [-75, -10], y: [-6, -40], spin: [0, 700, 27] },
      { f: 2, ms: 400, x: [-10, 0], y: [-40, 0], r: [-14, 10] },
      { f: 3, ms: 260, fx: [['polvo', 0, 0, 1.3, 900]] },
      { f: 4, ms: 900, fx: [['brillo', 90, -355, 1.2, 800]] },
      { f: 5, ms: 900, fx: [['rayos', 20, -190, 1.1, 500]] },
    ],
    loop: [{ f: 4, ms: 2300, breathe: .015 }, { f: 5, ms: 1300, breathe: .015, fx: [['brillo', 90, -355, 1, 700]] }],
  },
  // El tronco llega volando a los 1,35 s y se corta 0,82 s después
  'neko/samurai': {
    pop: .05, still: 5,
    in: [
      { f: 2, ms: 480, x: [-190, 0], fx: [['polvo', -40, 0, 1, 700]] },
      { f: 0, ms: 870, breathe: .025 },
      { f: 1, ms: 820, x: [0, -5], shake: .25, fx: [['tronco', 215, -190, 1, 2600], ['brillo', 75, -270, .8, 500]] },
      { f: 2, ms: 130, x: [-5, 5], fx: [['rayos', 150, -170, 1, 380]] },
      { f: 3, ms: 220, x: [5, 2] },
      { f: 4, ms: 850, x: [2, 0], fx: [['brillo', 270, -295, 1, 700]] },
      { f: 5, ms: 900, fx: [['rayos', 0, -240, 1.1, 500]] },
    ],
    loop: [{ f: 5, ms: 2400, breathe: .02, fx: [['brillo', 105, -385, .9, 700]] }],
  },
  'neko/abanicos': {
    pop: .07, still: 0,
    loop: [
      ...times(2, [{ f: 0, ms: 300, r: [0, 3], fx: [['nota', -225, -330, .9, 900]] }, { f: 1, ms: 170 }, { f: 2, ms: 300, r: [0, -3], fx: [['nota', 225, -330, .9, 900]] }, { f: 1, ms: 170 }] as Beat[]),
      { f: 3, ms: 520, arc: 22, r: [-6, 6] },
      ...times(3, [{ f: 4, ms: 130, x: [-4, 4], r: [-3, 3] }, { f: 4, ms: 130, x: [4, -4], r: [3, -3] }]).map((b, i) => (i === 0 ? { ...b, fx: [['polvo', 0, 0, 1, 700]] as Fx[] } : b)),
      { f: 5, ms: 1200, breathe: .015, fx: [['rayos', 0, -240, 1.1, 500], ['brillo', -5, -350, 1, 700]] },
    ],
  },
  // El tambor está en el dibujo: aquí el cuerpo no se desplaza
  'neko/taiko': {
    pop: .045, still: 5,
    loop: [
      { f: 0, ms: 340, breathe: .01 },
      ...times(3, [{ f: 1, ms: 330, fx: [['golpe', -20, -140, .8, 260]] }, { f: 2, ms: 330, fx: [['golpe', 20, -140, .8, 260]] }] as Beat[]),
      { f: 0, ms: 260 },
      { f: 3, ms: 380, shake: .8, fx: [['rayos', 0, -170, 1, 400]] },
      { f: 4, ms: 480, fx: [['nota', -180, -300, 1, 900], ['nota', 190, -280, .9, 900]] },
      { f: 3, ms: 260, shake: .8, fx: [['rayos', 0, -170, 1, 400]] },
      { f: 5, ms: 1000, breathe: .015 },
    ],
  },
  'neko/sushi': {
    pop: .03, still: 0,
    loop: [
      { f: 0, ms: 1000, shake: .3, fx: [['brillo', 45, -350, .8, 700]] }, { f: 1, ms: 480, r: [0, -2] }, { f: 2, ms: 480 },
      ...times(4, [{ f: 3, ms: 170 }, { f: 2, ms: 170 }]),
      { f: 4, ms: 1500, r: [-1.5, 1.5], fx: [['nota', -150, -400, .8, 1200], ['nota', 190, -380, .8, 1400]] }, { f: 5, ms: 1000, breathe: .01 },
    ],
  },
  'neko/aseo': {
    pop: .015, still: 3,
    loop: [...times(3, [{ f: 0, ms: 260 }, { f: 1, ms: 200 }, { f: 2, ms: 340 }]), { f: 3, ms: 1200, fx: [['golpe', 70, -390, .55, 400]] }, { f: 4, ms: 170 }, { f: 3, ms: 700 }, { f: 5, ms: 1900, breathe: .015 }],
  },
  'neko/caja': {
    pop: .025, still: 3,
    loop: [
      { f: 0, ms: 900 }, { f: 1, ms: 900 }, { f: 2, ms: 900 }, { f: 3, ms: 900, shake: .35 }, { f: 0, ms: 350 },
      { f: 4, ms: 900, fx: [['rayos', 0, -290, 1.1, 500]] }, { f: 0, ms: 160 }, { f: 5, ms: 2200, breathe: .015 },
    ],
  },
  'neko/triste': {
    pop: .008, still: 5,
    loop: [
      { f: 0, ms: 1700, breathe: .012, fx: [['pesar', -30, -430, 1, 4200]] }, { f: 1, ms: 1100 }, { f: 0, ms: 900, breathe: .012 }, { f: 2, ms: 1900, shake: .12 }, { f: 3, ms: 1700, breathe: .012 },
      { f: 4, ms: 1900, breathe: .012, fx: [['suspiro', 160, -120, 1, 1700]] }, { f: 5, ms: 3400, breathe: .015, fx: [['pesar', 0, -330, .9, 3300]] },
    ],
  },
  'neko/enfadado': {
    pop: .01, still: 0,
    loop: [
      { f: 0, ms: 1500, breathe: .01, fx: [['vena', 95, -330, 1, 1500]] }, ...times(2, [{ f: 1, ms: 300 }, { f: 0, ms: 260, fx: [['golpe', -190, 0, .5, 260]] }] as Beat[]), { f: 0, ms: 600 },
      { f: 2, ms: 1200 }, { f: 3, ms: 420 }, { f: 4, ms: 1100, shake: .5, fx: [['golpe', 200, -30, .8, 350], ['vena', 130, -340, 1.2, 1100]] },
      { f: 5, ms: 3200, breathe: .015, fx: [['vapor', -100, -370, 1, 1500], ['vena', -20, -385, .9, 3200]] },
    ],
  },
  'neko/agotado': {
    pop: .015, still: 4,
    loop: [
      { f: 0, ms: 1600, breathe: .012 }, { f: 1, ms: 1000, breathe: .012 }, { f: 2, ms: 750, shake: .3, fx: [['golpe', 20, -410, .6, 350]] }, { f: 0, ms: 600 }, { f: 3, ms: 1200, r: [0, .8] },
      { f: 4, ms: 900, fx: [['polvo', 0, 0, 1, 700]] },
      ...times(2, [{ f: 5, ms: 1300, breathe: .02, fx: [['zeta', 130, -240, 1, 2400]] }, { f: 4, ms: 1200, breathe: .02 }] as Beat[]),
    ],
  },
  'kasa/rock': {
    pop: .1, still: 0,
    in: [
      { f: 2, ms: 550, x: [-190, 0], arc: 28, r: [-25, 8] },
      { f: 0, ms: ROCK_IN - 550, breathe: .05, fx: [['polvo', 0, 0, 1, 700]] },
      { f: 1, ms: 240, shake: 1.5, fx: [['rayos', 10, -210, 1, 420]] },
      ...times(2, [{ f: 0, ms: 210, r: [-6, 4] }, { f: 1, ms: 210, r: [6, -4] }]),
      { f: 2, ms: 560, shake: 1.2, r: [0, -10], fx: [['nota', 210, -330, 1, 900], ['nota', -190, -300, .8, 1000]] },
      { f: 0, ms: 470, arc: 26, spin: [0, 360, 42] },
      { f: 0, ms: 700, shake: .5, fx: [['rayos', 0, -210, 1.15, 600], ['polvo', 0, 0, 1.2, 800]] },
    ],
    loop: [...times(3, [{ f: 0, ms: 330, r: [-3, 3] }, { f: 0, ms: 330, r: [3, -3] }]), { f: 2, ms: 900, shake: .6, fx: [['nota', 200, -330, 1, 900]] }],
  },
  'kasa/abanicos': {
    pop: .1, still: 3,
    loop: [
      ...times(2, [{ f: 0, ms: 320, arc: 7, fx: [['nota', -225, -330, .9, 900]] }, { f: 1, ms: 180 }, { f: 2, ms: 320, arc: 7, fx: [['nota', 225, -330, .9, 900]] }, { f: 1, ms: 180 }] as Beat[]),
      { f: 3, ms: 620, arc: 34, spin: [0, 360, 48] }, { f: 1, ms: 160, fx: [['polvo', 0, 0, 1, 700]] }, { f: 3, ms: 1000, breathe: .03, fx: [['rayos', 0, -230, 1.1, 500]] },
    ],
  },
  'kasa/dango': {
    pop: .05, still: 0,
    loop: [{ f: 0, ms: 1000, shake: .5, fx: [['brillo', 60, -350, .8, 700]] }, { f: 1, ms: 500, r: [0, -4] }, ...times(4, [{ f: 2, ms: 190, r: [-1.5, 1.5] }, { f: 2, ms: 190, r: [1.5, -1.5] }]), { f: 3, ms: 1400, breathe: .03, fx: [['nota', -150, -400, .8, 1200]] }],
  },
  'kasa/triste': {
    pop: .01, still: 0,
    loop: [{ f: 0, ms: 2400, breathe: .02, r: [0, -2], fx: [['pesar', -40, -480, 1, 2400]] }, { f: 1, ms: 1800, shake: .3 }, { f: 2, ms: 2000, breathe: .025 }, { f: 0, ms: 2200, r: [-2, -4], fx: [['suspiro', 115, -170, 1, 1700]] }],
  },
  'kasa/enfadado': {
    pop: .03, still: 0,
    loop: [
      { f: 0, ms: 1500, breathe: .015, fx: [['vena', 80, -390, 1, 1500]] },
      ...times(3, [{ f: 0, ms: 170, y: [0, -7] }, { f: 1, ms: 260, shake: .8, fx: [['golpe', 0, 0, .9, 260]] }] as Beat[]),
      { f: 2, ms: 2800, breathe: .02, fx: [['vapor', 30, -470, 1, 1500], ['vena', 90, -390, .9, 2800]] },
    ],
  },
  'kasa/agotado': {
    pop: .02, still: 3,
    loop: [
      { f: 0, ms: 1600, breathe: .02 }, { f: 1, ms: 1100, r: [0, -2] }, { f: 2, ms: 750, shake: .5, fx: [['golpe', 10, -440, .6, 350]] }, { f: 0, ms: 700 }, { f: 1, ms: 900, r: [0, -4] },
      { f: 3, ms: 900, fx: [['polvo', 0, 0, 1, 700]] }, ...times(2, [{ f: 3, ms: 2400, breathe: .03, fx: [['zeta', 110, -230, 1, 2400]] }] as Beat[]),
    ],
  },
} satisfies Partial<Record<AnimId, Move>>

/** Guitarra o micrófono: 0 y 1, tocando; 2, en el aire; 3, final */
const ROCK: Move = {
  pop: .09, still: 3,
  in: [
    { f: 2, ms: 550, x: [-190, 0], arc: 26, r: [-18, 6] },
    { f: 0, ms: ROCK_IN - 550, breathe: .04, fx: [['polvo', 0, 0, 1, 700]] },
    { f: 1, ms: 240, shake: 1.3, fx: [['rayos', 0, -200, 1, 420]] },
    ...times(2, [{ f: 0, ms: 210, r: [-4, 4] }, { f: 1, ms: 210, r: [4, -4] }]),
    { f: 0, ms: 560, shake: 1, r: [0, -8], fx: [['nota', 200, -330, 1, 900], ['nota', -190, -300, .8, 1000]] },
    { f: 2, ms: 520, arc: 24, r: [-6, 6] },
    { f: 3, ms: 900, shake: .4, fx: [['rayos', 0, -200, 1.15, 600], ['polvo', 0, 0, 1.2, 800]] },
  ],
  loop: [{ f: 3, ms: 1200, breathe: .025, fx: [['brillo', 40, -400, 1, 700]] }, ...times(2, [{ f: 1, ms: 200, r: [3, -3] }, { f: 0, ms: 200, r: [-3, 3] }])],
}
/** El guion de los YOKAIS en cada estado */
const YOKAI_MOVES: Record<Euphoria | 'baila' | 'taiko' | Exclude<TestAnimo, 'euforico' | 'animado'>, Move> = {
  rock: ROCK,
  canta: ROCK,
  // Como el samurái del gato: el tronco llega y se corta 0,82 s después
  espada: {
    pop: .05, still: 3,
    in: [
      { f: 1, ms: 480, x: [-190, 0], fx: [['polvo', -40, 0, 1, 700]] },
      { f: 0, ms: 870, breathe: .025 },
      { f: 0, ms: 820, x: [0, -5], shake: .3, fx: [['tronco', 215, -190, 1, 2600], ['brillo', 30, -260, .8, 500]] },
      { f: 1, ms: 380, x: [-5, 4], fx: [['rayos', 150, -170, 1, 380]] },
      { f: 2, ms: 620, x: [4, 0], arc: 20, r: [-5, 5] },
      { f: 3, ms: 900, fx: [['rayos', 0, -210, 1.1, 500], ['polvo', 0, 0, 1.1, 700]] },
    ],
    loop: [{ f: 3, ms: 2400, breathe: .02, fx: [['brillo', 0, -420, .9, 700]] }],
  },
  ninja: {
    pop: .1, still: 3,
    in: [
      { f: 0, ms: 380, x: [-230, -80] }, { f: 1, ms: 420, x: [-80, -10], y: [-6, -40], spin: [0, 700, 45] }, { f: 1, ms: 380, x: [-10, 0], y: [-40, 0], r: [-14, 10] },
      { f: 2, ms: 480, fx: [['polvo', 0, 0, 1.3, 900]] }, { f: 3, ms: 1000, fx: [['rayos', 0, -190, 1.1, 500], ['brillo', -80, -400, 1.2, 800]] },
    ],
    loop: [{ f: 0, ms: 420, r: [0, -4] }, { f: 1, ms: 560, arc: 22 }, { f: 2, ms: 420, fx: [['polvo', 0, 0, 1.2, 800]] }, { f: 3, ms: 1500, breathe: .02, fx: [['brillo', -80, -400, 1, 700]] }],
  },
  golpe: {
    pop: .12, still: 3,
    in: [{ f: 2, ms: 600, x: [-190, 0], arc: 30, r: [-14, 6] }],
    loop: [
      { f: 0, ms: 560, r: [0, -7], shake: .3 }, { f: 1, ms: 330, shake: 1.4, fx: [['golpe', 0, -40, 1, 330], ['polvo', 0, 0, 1.2, 800]] },
      { f: 0, ms: 420, r: [0, -7] }, { f: 1, ms: 330, shake: 1.4, fx: [['golpe', 0, -40, 1, 330]] },
      { f: 2, ms: 640, arc: 32, r: [-6, 6] }, { f: 3, ms: 1500, breathe: .02, fx: [['rayos', 0, -200, 1.15, 600], ['polvo', 0, 0, 1.2, 800]] },
    ],
  },
  baila: {
    pop: .08, still: 3,
    loop: [
      ...times(3, [{ f: 0, ms: 300, arc: 5, fx: [['nota', -215, -330, .9, 900]] }, { f: 1, ms: 170 }, { f: 2, ms: 300, arc: 5, fx: [['nota', 215, -330, .9, 900]] }, { f: 1, ms: 170 }] as Beat[]),
      { f: 3, ms: 520, arc: 26, r: [-6, 6] }, { f: 3, ms: 1300, breathe: .02, fx: [['rayos', 0, -200, 1.1, 500], ['polvo', 0, 0, 1, 700]] },
    ],
  },
  taiko: {
    pop: .08, still: 3,
    loop: [
      ...times(4, [{ f: 0, ms: 250, arc: 5, fx: [['golpe', 100, -120, .7, 250]] }, { f: 1, ms: 250, arc: 5, fx: [['golpe', -100, -120, .7, 250]] }] as Beat[]),
      ...times(2, [{ f: 2, ms: 360, arc: 14 }, { f: 3, ms: 420, shake: .6, fx: [['rayos', 0, -200, 1, 400]] }] as Beat[]),
      { f: 3, ms: 1300, breathe: .02, fx: [['nota', -190, -330, 1, 900], ['nota', 190, -310, .9, 900]] },
    ],
  },
  contento: {
    pop: .04, still: 0,
    loop: [
      { f: 0, ms: 1000, shake: .3, fx: [['brillo', 60, -300, .8, 700]] }, { f: 1, ms: 520, r: [0, -3] }, ...times(4, [{ f: 2, ms: 190, r: [-1.5, 1.5] }, { f: 2, ms: 190, r: [1.5, -1.5] }]),
      { f: 3, ms: 2000, breathe: .025, r: [-1.5, 1.5], fx: [['nota', -150, -390, .8, 1200], ['nota', 170, -370, .8, 1500]] },
    ],
  },
  triste: {
    pop: .01, still: 0,
    loop: [
      { f: 0, ms: 1500, breathe: .015, r: [0, -1.5], fx: [['pesar', 0, -480, 1, 3000]] }, { f: 1, ms: 1500, shake: .25 }, { f: 2, ms: 700, r: [0, 1.5] }, { f: 2, ms: 700, r: [1.5, -1] },
      { f: 3, ms: 2200, breathe: .025, fx: [['suspiro', 130, -110, 1, 1700]] },
    ],
  },
  enfadado: {
    pop: .04, still: 0,
    loop: [
      { f: 0, ms: 1200, breathe: .015, fx: [['vena', 90, -360, 1, 1200]] }, ...times(3, [{ f: 1, ms: 170, y: [0, -6] }, { f: 1, ms: 230, shake: .8, fx: [['golpe', 0, 0, .9, 230]] }] as Beat[]),
      { f: 2, ms: 1200, shake: .9, fx: [['rayos', 0, -210, 1.1, 500], ['vena', 110, -380, 1.2, 1200]] }, { f: 3, ms: 2200, breathe: .02, fx: [['vapor', 30, -420, 1, 1500]] },
    ],
  },
  agotado: {
    pop: .02, still: 3,
    loop: [
      { f: 0, ms: 1200, breathe: .015 }, { f: 1, ms: 1000, breathe: .015, r: [0, 1.5] }, { f: 2, ms: 800, shake: .5, fx: [['golpe', 0, -390, .6, 350]] }, { f: 1, ms: 700, r: [0, 2] },
      { f: 3, ms: 2400, breathe: .03, fx: [['polvo', 0, 0, 1, 700], ['zeta', 110, -190, 1, 2300]] }, { f: 3, ms: 2400, breathe: .03, fx: [['zeta', 110, -190, 1, 2300]] },
    ],
  },
}
/**
 * «Pensativo», el mismo guion para todos (los ocho dibujos de scripts/animos.py): 0 y 1, mano en la barbilla, mirando a un lado y a otro; 2, se concentra; 3 y 4, se distrae
 * con lo suyo (GAGS); 5, ¡una idea!; 6, se le ha olvidado; 7, disimula. Cada giro empieza donde acabó el anterior, para que no dé tirones.
 */
type Gag = 'gesto' | 'ritmo' | 'juego' | 'sueño' | 'boca' | 'mareo'
const GAGS: Partial<Record<SpiritArt, Gag>> = {
  neko: 'juego', farolillo: 'juego', temari: 'juego', abaco: 'mareo', peonza: 'mareo', kokeshi: 'mareo', cojin: 'mareo', piedra: 'sueño', kotatsu: 'sueño',
  tambor: 'ritmo', tetera: 'ritmo', campanilla: 'ritmo', taza: 'boca', bento: 'boca', mortero: 'boca',
}
/** En el dibujo 2 no echan humo: hacen algo tranquilo (medir un paisaje, rezar, rizarse el bigote…) */
const CALM = new Set<SpiritArt>(['pincel', 'kendama', 'zorro', 'carpa', 'tambor', 'abaco'])
/** x, y: junto a la cabeza, donde salen los adornos */
const gag = (kind: Gag, x: number, y: number): Beat[] => ({
  // El gesto y su remate: se estira el bigote, se queda sin casco, saca una raspa…
  gesto: [{ f: 3, ms: 1150, r: [0, 1.5], breathe: .015 }, { f: 4, ms: 1150, r: [1.5, 0], shake: .15 }],
  ritmo: [...times(3, [{ f: 3, ms: 240, r: [0, -2.5], arc: 3 }, { f: 4, ms: 240, r: [-2.5, 0], arc: 3 }]).map((b, i) => (i % 3 ? b : { ...b, fx: [['nota', i ? -x : x, y, .8, 1000]] as Fx[] })), { f: 4, ms: 900, r: [0, 0], breathe: .025 }],
  juego: [{ f: 3, ms: 950, breathe: .015 }, ...times(3, [{ f: 4, ms: 190, r: [0, -2] }, { f: 3, ms: 190, r: [-2, 0] }]), { f: 4, ms: 500, r: [0, 0] }],
  'sueño': [{ f: 3, ms: 1700, breathe: .02, fx: [['zeta', x * .7, y, .9, 1700]] }, { f: 4, ms: 1300, r: [0, 2.5], breathe: .02 }, { f: 4, ms: 260, r: [2.5, 0] }],
  boca: [{ f: 3, ms: 950, r: [0, -1.5] }, { f: 4, ms: 200, r: [-1.5, 1.5] }, ...times(3, [{ f: 4, ms: 200, r: [1.5, -1.5] }, { f: 4, ms: 200, r: [-1.5, 1.5] }]), { f: 4, ms: 300, r: [1.5, 0], breathe: .02 }],
  mareo: [{ f: 3, ms: 850, r: [0, -3], shake: .2 }, { f: 4, ms: 420, r: [-3, 4] }, { f: 4, ms: 420, r: [4, -3] }, { f: 4, ms: 420, r: [-3, 0] }],
} satisfies Record<Gag, Beat[]>)[kind]
function think(art: SpiritArt): Move {
  const [, w, , , up] = SHEETS[`${art}/pensativo`], x = Math.min(170, w * .42), y = -up * .86
  return {
    pop: .045, still: 0, soft: true,
    loop: [
      { f: 0, ms: 1300, r: [0, -3], breathe: .015, fx: [['duda', x, y, 1, 1500]] }, { f: 0, ms: 500, r: [-3, 0] },
      { f: 1, ms: 1100, r: [0, 3.5], breathe: .015, fx: [['duda', -x, y, .8, 1400]] }, { f: 1, ms: 500, r: [3.5, 0] },
      CALM.has(art) ? { f: 2, ms: 1200, breathe: .015 } : { f: 2, ms: 1100, shake: .3, breathe: .02, fx: [['vapor', x * .8, y, .8, 1100]] },
      ...gag(GAGS[art] ?? 'gesto', x, y),
      { f: 5, ms: 380, arc: 16, r: [0, 0], fx: [['rayos', 0, -up * .5, .8, 500]] }, { f: 5, ms: 1000, breathe: .02, fx: [['idea', x, y - 10, 1, 1000], ['polvo', 0, 0, .8, 600]] },
      { f: 6, ms: 1500, breathe: .008, fx: [['puntos', x, y, 1, 1500]] },
      { f: 7, ms: 900, r: [0, -2], breathe: .015 }, { f: 7, ms: 900, r: [-2, 0], breathe: .015 },
    ],
  }
}
/**
 * «Comiendo», el mismo guion para todos: 0 y 1, mira el onigiri y se lo mete entero en la boca; 2 y 3, lo mismo con el dango; 4 y 5, mastica a dos carrillos; 6, traga; 7, qué rico.
 * El sonido «comiendo» (lib/sounds.ts) va al mismo compás.
 */
export type Food = 'onigiri' | 'dango'
const eat = (food: Food): Move => {
  const f = food === 'dango' ? 2 : 0
  return {
    pop: .05, still: f + 1, soft: true,
    in: [
      { f, ms: 850, shake: .3, breathe: .02, fx: [['brillo', 95, -330, .9, 700]] }, { f, ms: 250, r: [0, 5] },
      { f: f + 1, ms: 420, r: [5, -5], shake: .4, fx: [['migas', -50, -270, 1, 700]] }, { f: f + 1, ms: 180, r: [-5, 0] },
      ...([4, 5, 4, 5, 4, 5].map((f, i) => ({ f, ms: 210, r: i % 2 ? [-2, 2] : [2, -2], fx: i % 2 ? [] : [['migas', i ? 50 : -50, -260, .6, 500]] })) as Beat[]),
      { f: 6, ms: 620, breathe: .04 },
      { f: 7, ms: 420, arc: 16, fx: [['brillo', -165, -300, 1.1, 700], ['brillo', 165, -260, .8, 900], ['polvo', 0, 0, 1, 700]] },
    ],
    loop: [{ f: 7, ms: 1300, r: [0, -2.5], breathe: .03, fx: [['nota', 175, -340, .9, 1200]] }, { f: 7, ms: 1300, r: [-2.5, 0], breathe: .03, fx: [['nota', -175, -330, .8, 1200]] }],
  }
}
const EAT = { onigiri: eat('onigiri'), dango: eat('dango') }
/** Cómo se mueve una escena: su animación o, sin ella, la cara */
export const moveOf = ({ animo, id, food }: { animo: Animo; id?: AnimId; food?: Food }): Move => (!id ? FACE_MOVES[animo] : food ? EAT[food] : MOVES[id])

export const MOVES = {
  ...OWN_MOVES,
  ...Object.fromEntries(SPIRIT_ARTS.flatMap((art) => [[`${art}/pensativo`, think(art)], [`${art}/comiendo`, EAT.onigiri]])),
  ...Object.fromEntries(yokais.flatMap((y) => TEST_ANIMOS.map((a) => [`${y}/${a}`, YOKAI_MOVES[a === 'euforico' ? YOKAIS[y][0] : a === 'animado' ? YOKAIS[y][1] : a]]))),
} as Record<AnimId, Move>

/** El movimiento de las caras: un solo dibujo, de 480 x 480 y con el suelo en el borde de abajo del círculo */
export const FACE_SHEET = [1, 480, 480, 240, 470] as const
export const FACE_MOVES: Record<Animo, Move> = {
  euforico: { pop: .16, still: 0, in: [{ f: 0, ms: 600, x: [-190, 0], arc: 40, spin: [-360, 0, 50] }], loop: [{ f: 0, ms: 480, arc: 20, fx: [['polvo', 0, 0, 1, 700]] }, { f: 0, ms: 480, arc: 20 }, { f: 0, ms: 700, arc: 38, spin: [0, 360, 50] }, { f: 0, ms: 900, shake: 1, fx: [['rayos', 0, -230, 1.3, 600]] }] },
  animado: { pop: .1, still: 0, loop: [{ f: 0, ms: 380, r: [-9, 9], arc: 6, fx: [['nota', 230, -400, 1, 900]] }, { f: 0, ms: 380, r: [9, -9], arc: 6, fx: [['nota', -230, -400, 1, 900]] }] },
  contento: { pop: 0, still: 0, loop: [{ f: 0, ms: 1600, r: [-3, 3], breathe: .02 }, { f: 0, ms: 1600, r: [3, -3], breathe: .02 }] },
  triste: { pop: 0, still: 0, loop: [{ f: 0, ms: 2400, breathe: .02, r: [0, -3], fx: [['pesar', 0, -500, 1.1, 4600]] }, { f: 0, ms: 2400, breathe: .02, r: [-3, 0] }] },
  enfadado: { pop: 0, still: 0, loop: [{ f: 0, ms: 1500, breathe: .015, fx: [['vena', 170, -420, 1.2, 2100]] }, { f: 0, ms: 600, shake: .9 }, { f: 0, ms: 1400, breathe: .015, fx: [['vapor', -120, -490, 1, 1400]] }] },
  pensativo: { pop: 0, still: 0, soft: true, loop: [{ f: 0, ms: 1700, r: [-4, 4], breathe: .02, fx: [['duda', 190, -420, 1, 1500]] }, { f: 0, ms: 1700, r: [4, -4], breathe: .02 }] },
  comiendo: { pop: .08, still: 0, loop: [...times(6, [{ f: 0, ms: 210, r: [-3, 3], breathe: .04 }, { f: 0, ms: 210, r: [3, -3], breathe: .04 }] as Beat[]), { f: 0, ms: 900, arc: 14, fx: [['nota', 230, -400, 1, 900]] }] },
  agotado: { pop: 0, still: 0, loop: [{ f: 0, ms: 2200, r: [0, 9], breathe: .02 }, { f: 0, ms: 250, r: [9, -2] }, { f: 0, ms: 900, r: [-2, 0], fx: [['suspiro', 200, -200, 1, 1500]] }] },
}
