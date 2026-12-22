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

/* ---------- Números escritos con cifras ---------- */
const ES_U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
  'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis',
  'veintisiete', 'veintiocho', 'veintinueve']
const ES_D = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']
const ES_C = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos']
/** 4 → «cuatro», 120 → «ciento veinte», 3000 → «tres mil» (hasta 999 999). */
export function numToEs(n: number): string {
  if (n < 30) return ES_U[n]
  if (n < 100) return ES_D[Math.floor(n / 10)] + (n % 10 ? ' y ' + ES_U[n % 10] : '')
  if (n === 100) return 'cien'
  if (n < 1000) return ES_C[Math.floor(n / 100)] + (n % 100 ? ' ' + numToEs(n % 100) : '')
  if (n < 1e6) { const k = Math.floor(n / 1000); return (k === 1 ? 'mil' : numToEs(k) + ' mil') + (n % 1000 ? ' ' + numToEs(n % 1000) : '') }
  return String(n)
}

const JA_U = [[''], ['いち'], ['に'], ['さん'], ['よん', 'し'], ['ご'], ['ろく'], ['なな', 'しち'], ['はち'], ['きゅう', 'く']]
const JA_100: Record<number, string> = { 1: 'ひゃく', 3: 'さんびゃく', 6: 'ろっぴゃく', 8: 'はっぴゃく' }
const JA_1000: Record<number, string> = { 1: 'せん', 3: 'さんぜん', 8: 'はっせん' }
const cross = (a: string[], b: string[]) => a.flatMap((x) => b.map((y) => x + y))
/** 4 → [よん, し], 300 → [さんびゃく] … lecturas posibles en hiragana (hasta 99 999). */
export function numToJa(n: number): string[] {
  if (n === 0) return ['ゼロ', 'れい', 'ぜろ']
  if (n >= 100000) return []
  const man = Math.floor(n / 10000), th = Math.floor(n / 1000) % 10, h = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10, u = n % 10
  let out = ['']
  if (man) out = cross(out, (man === 1 ? ['いち'] : JA_U[man]).map((x) => x + 'まん'))
  if (th) out = cross(out, [JA_1000[th] ?? JA_U[th][0] + 'せん'])
  if (h) out = cross(out, [JA_100[h] ?? JA_U[h][0] + 'ひゃく'])
  if (t) out = cross(out, t === 1 ? ['じゅう'] : JA_U[t].filter((x) => x !== 'し' && x !== 'く').map((x) => x + 'じゅう'))
  if (u) out = cross(out, JA_U[u])
  return out
}
