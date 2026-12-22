// Banco de preguntas con el formato del JLPT. Todas están escritas para la app: no copian preguntas oficiales.
// - Todos los kanji llevan su lectura entre llaves, menos lo que se pregunta, que va entre << >>.
// - En las opciones, la primera es siempre la correcta (se barajan al crear el test).

export type JlptLevel = 'N5' | 'N4'

/** Tipos de もんだい del examen */
export type Mondai =
  | 'kanji' | 'hyoki' | 'bunmyaku' | 'iikae' | 'youhou'
  | 'bunpou' | 'narabe' | 'bunsho' | 'tanbun' | 'chubun' | 'joho'
  | 'kadai' | 'pointo' | 'hatsuwa' | 'sokuji'

/** Pregunta suelta: [enunciado, opciones, explicación] */
export type Simple = [q: string, options: string[], explain: string]
/** Ordenar la frase (★): [principio, las 4 piezas en orden, final, traducción] */
export type Order = [before: string, parts: [string, string, string, string], after: string, es: string]
/** Texto con una o varias preguntas */
export interface Reading { text: string; qs: Simple[] }
/** Diálogo: situación, líneas «f:» o «m:», pregunta, opciones, explicación */
export interface Dialog { scene: string; lines: string[]; q: string; options: string[]; explain: string }

export interface JlptBank {
  kanji: Simple[]; hyoki: Simple[]; bunmyaku: Simple[]; iikae: Simple[]; youhou: Simple[]
  bunpou: Simple[]; narabe: Order[]
  bunsho: Reading[]; tanbun: Reading[]; chubun: Reading[]; joho: Reading[]
  kadai: Dialog[]; pointo: Dialog[]; hatsuwa: Simple[]; sokuji: Simple[]
}
