const DIGITS = '〇一二三四五六七八九'
/** 23 → 二十三 (de 1 a 9999) */
export function kanjiNumber(n: number): string {
  return [[1000, '千'], [100, '百'], [10, '十'], [1, '']].map(([unit, name]) => {
    const d = Math.floor(n / (unit as number)) % 10
    return !d ? '' : (d === 1 && unit !== 1 ? '' : DIGITS[d]) + name
  }).join('')
}
