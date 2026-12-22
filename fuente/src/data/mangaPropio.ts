/** Viñetas propias, una o más por subtema. El texto está en content/vinetas_propias.txt y el dibujo lo monta scripts/vinetas_propias.py. */
import raw from '../../content/vinetas_propias.txt?raw'
import type { MangaPanel } from './manga'

/** `sub`: subtema que practica; `level`: primer tema en el que se entiende. */
export type LeveledPanel = MangaPanel & { sub?: string; level: number }

export const MANGA_OWN: LeveledPanel[] = raw.split(/^# /m).slice(1).map((b) => {
  const [head, jp, es, ...rest] = b.trim().split('\n')
  const [id, who, , alt] = head.split('|')
  const wrong = rest.filter((l) => l.startsWith('- ')).map((l) => { const [es, why] = l.slice(2).split('|'); return { es, why } })
  const note = rest.find((l) => l.startsWith('! '))?.slice(2)
  if (wrong.length !== 3 || !note) throw new Error(`vinetas_propias.txt: revisa ${id}`)
  return { id: `p-${id}`, credit: 'Viñeta propia, dibujada con IA.', who, alt, jp, es, wrong, note, words: [], sub: id.slice(0, 5), level: +id.slice(1, 3) }
})

/**
 * Tema a partir del cual se entiende cada viñeta de OpenMantra (m) y Pepper&Carrot, por su gramática y con
 * una palabra nueva como mucho. Las que no están no salen: tienen demasiadas palabras nuevas.
 */
export const PANEL_LEVEL: Record<string, number> = {
  m30: 3, m24: 8, m23: 10, m04: 13, m05: 13, m06: 13, m08: 13, m10: 13, m13: 13, m20: 13, m22: 13, m25: 13, m26: 13,
  m11: 13, m39: 13, m31: 14, m28: 16,
  m16: 14, m17: 14, m19: 14, m21: 14, m32: 14, m35: 14, m01: 15, m03: 15, m07: 15, m33: 15, m34: 15,
  m14: 16, m27: 16, m09: 17, m38: 18, m15: 19, m18: 19, m02: 20, m36: 21,
  '01': 15, '14': 20, '16': 20, '11': 4, '02': 9, '03': 9, '06': 10, '20': 13, '22': 13, '23': 13, '21': 14, '05': 15, '09': 15, '12': 15, '19': 17, '07': 19, '18': 20, '10': 21, '17': 21,
}
