import type { SpiritArt } from './spirits'

/**
 * Dónde está la cara en cada dibujo, para ampliarla y centrarla cuando va de foto (components/Face.tsx).
 * [x, y, d]: centro de la cara y diámetro de lo que se ve, en partes del ancho del dibujo (0 a 1).
 * El círculo no puede salirse del dibujo: x, y ± d/2 siempre entre 0 y 1 (scripts/revisar_caras.mjs lo comprueba y avisa si falta alguno).
 */
export type Face = [x: number, y: number, d: number]

/** Por si un dibujo nuevo aún no está en la lista */
const ANY_FACE: Face = [.5, .45, .66]
/** Los que tienen una cara por ánimo ya vienen recortados para el círculo, con el gesto entero (scripts/espiritus.py) */
const WHOLE: Face = [.5, .5, 1]

const KOI: Face = [.54, .4, .42]
const DARUMA: Face = [.5, .43, .46]

/** Por la ruta del dibujo dentro de public, sin la extensión */
export const FACES: Record<string, Face> = {
  'avatar/neko': [.51, .47, .8],
  // Tienda
  'avatar/onigiri': [.5, .49, .54],
  'avatar/kappa': [.52, .35, .46],
  'avatar/taiyaki': [.475, .54, .58],
  'avatar/piedra': [.455, .49, .56],
  'avatar/peonza': [.51, .57, .62],
  'avatar/kokeshi': [.39, .37, .5],
  'avatar/espejo': [.46, .38, .58],
  'avatar/pincel': [.43, .38, .44],
  'avatar/cojin': [.475, .58, .66],
  'avatar/pergamino': [.52, .38, .46],
  'avatar/abaco': [.5, .35, .6],
  'avatar/bento': [.5, .45, .58],
  'avatar/temari': [.515, .465, .56],
  'avatar/campanilla': [.455, .41, .46],
  'avatar/kendama': [.44, .345, .48],
  'avatar/furoshiki': [.43, .58, .6],
  // Camino de niveles
  'avatar/tanuki': [.53, .51, .66],
  'avatar/kitsune': [.5, .43, .62],
  'avatar/maneki': [.5, .36, .54],
  'avatar/samurai': [.5, .43, .62],
  'avatar/usagi': [.52, .51, .7],
  // Semanales
  'badges/2026-12-21/8': [.52, .29, .48],
  'badges/2026-12-28/8': [.47, .46, .46],
  // Los que ya no se ganan
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].flatMap((n) => [[`badges/2026-12/0${n}`, KOI], [`badges/2026-12-21/${n}`, KOI], [`badges/2026-12-28/${n}`, DARUMA]])),
  'badges/platino/2026-12': [.5, .54, .54],
  'badges/leyenda': [.5, .49, .46],
}
export const faceOf = (id: string): Face => FACES[id] ?? (id.startsWith('spirits/') ? WHOLE : ANY_FACE)

/** Lo que se ve del dibujo cuando el espíritu acompaña y sale en grande en Perfil: más cerca que en las listas, donde va entero */
const NEAR = .74
/** Sus dibujos (moodImg), en el orden de FACE_AT */
const FACE_FILES = ['flipando', 'feliz', 'contento-1', 'contento-2', 'contento-3', 'receloso', 'hambre', 'triste', 'tocado', 'enfermo', 'desmayado']
/** Centro de la cara de cada espíritu en cada ánimo (tres para «contento»): x e y, en % del dibujo */
export const FACE_AT: Record<SpiritArt, string> = {
  abaco: '51 37  53 40  47 37  53 40  55 32  49 35  48 35  49 50  48 42  50 44  39 52',
  abanico: '51 38  50 32  46 34  47 34  58 36  56 32  50 32  50 35  52 36  50 43  50 54',
  armadura: '50 44  47 46  40 45  47 50  65 38  59 44  52 44  49 50  48 52  50 52  38 63',
  bento: '51 47  52 53  30 48  53 57  60 47  54 56  58 53  50 60  52 60  50 62  59 70',
  campanilla: '50 32  53 36  32 40  47 42  56 34  54 40  58 42  50 44  48 46  47 44  36 58',
  carpa: '50 26  50 30  45 22  45 34  66 24  54 32  52 32  51 36  52 40  53 42  34 48',
  cojin: '51 44  50 47  42 42  50 53  58 40  52 47  47 41  49 53  47 49  50 51  56 62',
  daruma: '50 30  50 38  42 38  47 44  44 34  50 40  51 40  50 44  48 46  50 42  38 56',
  espejo: '51 44  50 62  36 48  48 51  66 44  54 47  64 44  50 44  48 53  51 50  50 56',
  farolillo: '50 38  50 42  38 44  47 56  65 38  59 46  50 47  51 50  47 52  50 48  39 68',
  furoshiki: '51 47  48 52  32 42  52 52  60 30  59 48  53 50  50 54  52 58  50 59  41 68',
  kasa: '51 32  50 41  47 38  50 48  45 32  56 32  60 34  51 44  53 47  52 42  32 50',
  kendama: '51 28  50 32  42 43  48 45  53 34  56 35  50 38  51 41  53 47  54 41  36 59',
  kokeshi: '47 32  52 40  32 40  46 44  64 32  52 38  50 38  50 46  48 50  49 50  39 56',
  kotatsu: '54 44  50 47  34 57  50 68  60 50  56 50  50 47  49 50  56 53  50 52  53 59',
  mortero: '51 53  50 56  32 47  52 47  62 44  56 56  54 52  50 53  53 59  51 59  59 56',
  neko: '51 34  50 32  42 34  47 52  58 24  54 38  56 38  50 40  52 47  48 46  54 69',
  peonza: '51 29  50 40  40 46  52 60  58 42  54 46  59 44  49 50  48 48  50 49  41 58',
  pergamino: '51 35  50 44  50 32  49 43  55 35  59 41  56 40  53 47  56 53  48 52  64 59',
  piedra: '50 53  50 56  28 50  55 53  57 38  56 56  50 53  50 62  56 60  53 58  48 70',
  pincel: '50 30  50 41  41 30  46 42  57 27  63 40  68 41  53 53  38 41  56 44  38 59',
  sandalia: '51 38  52 47  50 48  48 52  53 32  62 46  62 48  51 50  53 50  51 56  56 69',
  tambor: '51 42  48 53  41 42  55 50  66 40  62 38  58 46  51 47  53 50  50 53  46 56',
  taza: '50 53  52 58  36 52  52 72  60 45  59 53  59 47  50 56  48 56  50 59  59 56',
  temari: '47 40  48 47  32 42  54 45  60 32  38 38  69 40  50 47  41 59  62 46  59 68',
  tetera: '51 53  44 46  38 45  48 50  64 40  56 46  60 47  50 59  47 58  48 56  46 56',
  zorro: '47 41  50 46  36 44  58 50  60 32  47 44  52 41  51 44  44 47  50 50  48 68',
}
/** De cerca, centrado en la cara y sin salirse del dibujo. Lo que no es un espíritu con caras se queda como en faceOf. */
export function nearFace(id: string): Face {
  const [, art, mood] = id.match(/^spirits\/(\w+)\/([\w-]+)$/) ?? []
  const at = FACE_AT[art as SpiritArt]?.split(/ +/).map(Number), i = FACE_FILES.indexOf(mood) * 2
  if (!at || i < 0) return faceOf(id)
  const inside = (v: number) => Math.min(1 - NEAR / 2, Math.max(NEAR / 2, v / 100))
  return [inside(at[i]), inside(at[i + 1]), NEAR]
}
