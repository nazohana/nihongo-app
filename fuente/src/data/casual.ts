/** Expresiones coloquiales (content/coloquial.txt): una categoría de Vocabulario, con su frase de ejemplo, y ejercicios de los Reels (lib/pill.ts). */
import raw from '../../content/coloquial.txt?raw'
import type { VocabWord } from '../lib/types'
import type { Expression } from './expressions'
import { toPlain } from '../lib/reading'

export interface Casual { word: VocabWord; phrase: Expression }
/** Su categoría: fuera de ella no salen en los tests, que son para el JLPT */
export const CASUAL_CAT = 'coloquial'
export const CASUAL: Casual[] = raw.split('\n').filter((l) => l.trim() && !l.startsWith('//')).map((line) => {
  const [jp, es, use, note, where, ex, exEs, wrong] = line.split('|').map((x) => x.trim()), wrongs = (wrong ?? '').split(' / ')
  if (wrongs.length !== 3 || !/^[IN]$/.test(use)) throw new Error(`coloquial.txt: línea incompleta «${jp}»`)
  return {
    word: { id: `${CASUAL_CAT}-${toPlain(jp)}`, jp, es, cat: CASUAL_CAT, src: use === 'I' ? 'INFORMAL' : undefined, note: note || undefined, ex: { jp: ex, es: exEs } },
    phrase: { where, jp: ex, es: exEs, wrong: wrongs as Expression['wrong'] },
  }
})

/** Palabras de esas frases que fuera de ellas son otra cosa (え, «dibujo») o no salen */
export const CASUAL_GLOSS = [['え', '¿eh?, ¿qué? (sorpresa)'], ['信{しん}じられない', 'no poder creérselo (信じる)'], ['冗談{じょうだん}', 'broma'], ['でしょ', '¿verdad? (でしょう)'], ['遅刻{ちこく}する', 'llegar tarde'], ['っけ', '¿…era? (al intentar recordar)'], ['いいな', 'qué bien, quién pudiera'], ['そういう', 'así, de ese tipo']].map(([jp, es]) => ({ jp, es }))
