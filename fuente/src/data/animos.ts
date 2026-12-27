/**
 * Animaciones por estado de ánimo. Cada estado tiene nombre, para poder hablar de él, y cada espíritu sus propias animaciones (SETS).
 * Cuándo sale cada estado se decide en lib/animos.ts. Cómo se mueve, aquí abajo; lo pinta components/Animo.tsx.
 * Los buenos son enérgicos y divertidos; los malos, escenas de cada día, lentas. Nadie va vestido: como mucho, dos cosas que lo distinguen (peluca, espada, abanicos…).
 */
import type { Mood, SpiritArt } from './spirits'

export const ANIMOS = {
  euforico: { name: 'Eufórico', good: true },
  animado: { name: 'Animado', good: true },
  contento: { name: 'Contento', good: true },
  triste: { name: 'Triste', good: false },
  enfadado: { name: 'Enfadado', good: false },
  agotado: { name: 'Agotado', good: false },
} as const
export type Animo = keyof typeof ANIMOS

/** Dibujos sueltos que acompañan: qué, dónde (en px de la lámina, desde el punto del suelo; hacia arriba, negativo), tamaño y cuánto duran en ms */
export type FxKind = 'rayos' | 'polvo' | 'brillo' | 'nota' | 'pesar' | 'vena' | 'vapor' | 'suspiro' | 'zeta' | 'golpe' | 'tronco'
export type Fx = [kind: FxKind, x: number, y: number, size: number, ms: number]
/**
 * Un momento de la animación: qué dibujo se ve y cuánto dura. Mientras, el cuerpo entero puede ir de un sitio a otro (x, y: % del ancho; r: grados), saltar (arc: alto),
 * temblar (shake), respirar (breathe) o dar una voltereta (spin: de qué ángulo a cuál y alrededor de qué altura, en % del alto). Lo demás gira y se estira desde el suelo.
 */
export interface Beat { f: number; ms: number; x?: [number, number]; y?: [number, number]; r?: [number, number]; spin?: [number, number, number]; arc?: number; shake?: number; breathe?: number; fx?: Fx[] }
/** in: entrada, solo la primera vez; loop: lo que se repite. pop: cuánto se aplasta el cuerpo en cada cambio de dibujo. still: el dibujo que se ve con «Reducir movimiento». */
export interface Move { in?: Beat[]; loop: Beat[]; pop: number; still: number }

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
} as const
export type AnimId = keyof typeof SHEETS

/** Las de cada espíritu en cada estado; si hay varias, salen por turnos. Quien no está aquí usa las caras que ya tiene (FACES). */
export const SETS: Partial<Record<SpiritArt, Record<Animo, readonly AnimId[]>>> = {
  neko: {
    euforico: ['neko/ninja', 'neko/samurai', 'neko/rock'], animado: ['neko/taiko', 'neko/abanicos'], contento: ['neko/sushi', 'neko/aseo', 'neko/caja'],
    triste: ['neko/triste'], enfadado: ['neko/enfadado'], agotado: ['neko/agotado'],
  },
  kasa: {
    euforico: ['kasa/rock'], animado: ['kasa/abanicos'], contento: ['kasa/dango'],
    triste: ['kasa/triste'], enfadado: ['kasa/enfadado'], agotado: ['kasa/agotado'],
  },
}
/** Para los espíritus que aún no tienen animaciones propias: su cara de siempre, en su círculo, con el movimiento del estado (FACE_MOVES) */
export const FACES: Record<Animo, Mood> = { euforico: 'flipando', animado: 'feliz', contento: 'contento', triste: 'triste', enfadado: 'receloso', agotado: 'enfermo' }

const times = (n: number, beats: Beat[]) => Array.from({ length: n }, () => beats).flat()
/** Rasgueo de la guitarra: va al compás del sonido «shamisen», que empieza a la vez (HERO_SOUND, en lib/animos.ts): golpe fuerte al principio y a los 2,11 s */
const ROCK_IN = 1000

export const MOVES: Record<AnimId, Move> = {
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
  // El tronco llega volando con el sonido «tajo» (a los 1,35 s) y se corta 0,82 s después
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
}

/** El movimiento de las caras: un solo dibujo, de 480 x 480 y con el suelo en el borde de abajo del círculo */
export const FACE_SHEET = [1, 480, 480, 240, 470] as const
export const FACE_MOVES: Record<Animo, Move> = {
  euforico: { pop: .16, still: 0, in: [{ f: 0, ms: 600, x: [-190, 0], arc: 40, spin: [-360, 0, 50] }], loop: [{ f: 0, ms: 480, arc: 20, fx: [['polvo', 0, 0, 1, 700]] }, { f: 0, ms: 480, arc: 20 }, { f: 0, ms: 700, arc: 38, spin: [0, 360, 50] }, { f: 0, ms: 900, shake: 1, fx: [['rayos', 0, -230, 1.3, 600]] }] },
  animado: { pop: .1, still: 0, loop: [{ f: 0, ms: 380, r: [-9, 9], arc: 6, fx: [['nota', 230, -400, 1, 900]] }, { f: 0, ms: 380, r: [9, -9], arc: 6, fx: [['nota', -230, -400, 1, 900]] }] },
  contento: { pop: 0, still: 0, loop: [{ f: 0, ms: 1600, r: [-3, 3], breathe: .02 }, { f: 0, ms: 1600, r: [3, -3], breathe: .02 }] },
  triste: { pop: 0, still: 0, loop: [{ f: 0, ms: 2400, breathe: .02, r: [0, -3], fx: [['pesar', 0, -500, 1.1, 4600]] }, { f: 0, ms: 2400, breathe: .02, r: [-3, 0] }] },
  enfadado: { pop: 0, still: 0, loop: [{ f: 0, ms: 1500, breathe: .015, fx: [['vena', 170, -420, 1.2, 2100]] }, { f: 0, ms: 600, shake: .9 }, { f: 0, ms: 1400, breathe: .015, fx: [['vapor', -120, -490, 1, 1400]] }] },
  agotado: { pop: 0, still: 0, loop: [{ f: 0, ms: 2200, r: [0, 9], breathe: .02 }, { f: 0, ms: 250, r: [9, -2] }, { f: 0, ms: 900, r: [-2, 0], fx: [['suspiro', 200, -200, 1, 1500]] }] },
}
