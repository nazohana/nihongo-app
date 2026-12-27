import type { Mood, SpiritArt } from './spirits'

/**
 * Dónde está la cara en cada dibujo, para ampliarla y centrarla cuando va de foto (components/Face.tsx).
 * [x, y, d]: centro de la cara y diámetro de lo que se ve, en partes del ancho del dibujo (0 a 1).
 * El círculo no puede salirse del dibujo: x, y ± d/2 siempre entre 0 y 1 (scripts/revisar_caras.mjs lo comprueba y avisa si falta alguno).
 */
export type Face = [x: number, y: number, d: number]

/** Por si un dibujo nuevo aún no está en la lista */
export const ANY_FACE: Face = [.5, .45, .66]

const SPIRIT_FACE: Record<SpiritArt, Face> = { kasa: [.5, .56, .86], daruma: [.5, .56, .86] }
/** Las caras de la segunda lámina se dibujaron algo más pequeñas: se amplían más. La del desmayado deja sitio al alma que se le escapa. null: el encuadre de su espíritu. */
const CLOSE: Face = [.5, .53, .76]
const MOOD_FACE: Record<Mood, Face | null> = { triste: null, contento: null, feliz: null, enfermo: CLOSE, hambre: CLOSE, tocado: CLOSE, receloso: CLOSE, flipando: CLOSE, desmayado: [.55, .52, .84] }
const KOI: Face = [.54, .4, .42]
const DARUMA: Face = [.5, .43, .46]

/** Por la ruta del dibujo dentro de public, sin la extensión */
export const FACES: Record<string, Face> = {
  // Los que tienen una cara por ánimo
  ...Object.fromEntries(Object.entries(SPIRIT_FACE).flatMap(([a, face]) => Object.entries(MOOD_FACE).map(([m, own]) => [`spirits/${a}/${m}`, own ?? face]))),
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
