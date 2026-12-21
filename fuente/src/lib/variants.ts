/**
 * Variantes equivalentes para las respuestas escritas en japonés (en hiragana, sin espacios).
 * じゃないです = じゃありません = ではありません = ではないです, ません = ないです, etc.
 */
const I2A: Record<string, string> = { い: 'わ', き: 'か', ぎ: 'が', し: 'さ', ち: 'た', に: 'な', び: 'ば', み: 'ま', り: 'ら' }
const A2I: Record<string, string> = Object.fromEntries(Object.entries(I2A).map(([i, a]) => [a, i]))

/** Raíz de ます → posibles formas ない (ichidan y godan; します/きます irregulares). */
function naiForms(stem: string): string[] {
  const out = new Set([stem + 'な'])
  const last = stem.slice(-1)
  if (I2A[last]) out.add(stem.slice(0, -1) + I2A[last] + 'な')
  if (stem.endsWith('き')) out.add(stem.slice(0, -1) + 'こな')
  return [...out]
}
/** Forma ない (sin el ない) → posibles raíces de ます. */
function masuStems(base: string): string[] {
  const out = new Set([base])
  const last = base.slice(-1)
  if (A2I[last]) out.add(base.slice(0, -1) + A2I[last])
  if (base.endsWith('こ')) out.add(base.slice(0, -1) + 'き')
  return [...out]
}

/** Unifica las negaciones de です y de los adjetivos い en una sola forma. */
export function canonJa(s: string): string {
  return s
    .replace(/(では|じゃ)(ありませんでした|なかったです)/g, 'じゃなかったです')
    .replace(/(では|じゃ)(ありません|ないです)/g, 'じゃないです')
    .replace(/くありませんでした/g, 'くなかったです')
    .replace(/くありません/g, 'くないです')
}

/** Todas las variantes aceptables de una respuesta (ya normalizada a hiragana). */
export function expandJa(ans: string): string[] {
  const out = new Set([canonJa(ans)])
  for (const a of [...out]) {
    let m: RegExpMatchArray | null
    // ません(でした) → ない(かった)です
    if ((m = a.match(/^(.*?)ませんでした$/))) naiForms(m[1]).forEach((n) => out.add(n + 'かったです'))
    else if ((m = a.match(/^(.*?)ません$/))) naiForms(m[1]).forEach((n) => out.add(n + 'いです'))
    // ない(かった)です → ません(でした)
    if (!/じゃな|くな/.test(a)) {
      if ((m = a.match(/^(.*?)なかったです$/))) masuStems(m[1]).forEach((st) => out.add(st + 'ませんでした'))
      else if ((m = a.match(/^(.*?)ないです$/))) masuStems(m[1]).forEach((st) => out.add(st + 'ません'))
    }
  }
  return [...out]
}

export const sameJa = (user: string, expected: string) => expandJa(expected).includes(canonJa(user))
