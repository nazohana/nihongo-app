/**
 * Tema del N5 (1 a 13) en el que se aprende lo que pide cada pregunta de vocabulario y gramática del Test JLPT N5, en el orden de su banco (n5.ts); en los textos, una lista por texto.
 * Sirve para colocar en la Ruta (lib/place.ts). 0: lo que pide no se enseña en ningún tema. Los ejercicios que faltan, lectura y escucha, mezclan muchos temas y no cuentan.
 */
import type { Mondai } from './types'

export const JLPT_TOPICS: Partial<Record<Mondai, (number | number[])[]>> = {
  kanji: [10, 6, 5, 6, 11, 9, 1, 6, 8, 4, 8, 6, 10, 9, 3, 5],
  hyoki: [7, 4, 8, 6, 3, 2, 8, 5, 9, 11, 9, 7],
  bunmyaku: [11, 11, 9, 0, 9, 10, 10, 9, 12, 0, 11, 8, 9, 8],
  iikae: [13, 3, 5, 10, 4, 6, 9],
  bunpou: [8, 8, 8, 5, 10, 12, 11, 10, 11, 9, 7, 11, 11, 11, 8, 0, 0, 0, 9, 13],
  narabe: [0, 8, 0, 0, 10, 0, 7, 5],
  bunsho: [[8, 8, 10], [5, 11, 11], [9, 0, 5], [11, 6, 13]],
}
