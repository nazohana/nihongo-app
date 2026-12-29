// Comprueba src/data/faces.ts: que ningún avatar se quede sin encuadre y que ninguno se salga de su dibujo.
// Uso: node scripts/revisar_caras.mjs
import { existsSync, readdirSync } from 'node:fs'
import { FACE_AT, FACES } from '../src/data/faces.ts'

const pub = new URL('../public/', import.meta.url)
const list = (dir, ok = () => true) => readdirSync(new URL(dir, pub)).filter((f) => f.endsWith('.webp') && ok(f)).map((f) => `${dir}/${f.slice(0, -5)}`)
const weeks = readdirSync(new URL('badges', pub)).filter((d) => /^\d{4}-\d\d(-\d\d)?$/.test(d))
const all = [
  ...list('avatar', (f) => f !== 'tori.webp'), // el pájaro ya no se usa
  ...weeks.flatMap((w) => list(`badges/${w}`, (f) => /^\d+\.webp$/.test(f))), ...list('badges/platino'), 'badges/leyenda',
]
// Los espíritus con una cara por ánimo ya vienen encuadrados: solo se mira que estén los once: nueve ánimos, y «contento» con tres
const spirits = readdirSync(new URL('spirits', pub)).filter((d) => !/^(piedras|comida|pieza\.webp)$/.test(d))
const bad = [
  ...spirits.filter((d) => FACE_AT[d]?.split(/ +/).length !== 22).map((d) => `sin el centro de sus once dibujos (FACE_AT): ${d}`),
  ...spirits.filter((d) => list(`spirits/${d}`, (f) => f !== 'cuerpo.webp').length !== 11).map((d) => `no tiene once dibujos: ${d}`),
  ...all.filter((id) => !FACES[id]).map((id) => `sin encuadre: ${id}`),
  ...Object.keys(FACES).filter((id) => !existsSync(new URL(`${id}.webp`, pub))).map((id) => `no existe: ${id}`),
  ...Object.entries(FACES).filter(([, [x, y, d]]) => [x, y].some((v) => v - d / 2 < 0 || v + d / 2 > 1)).map(([id]) => `se sale del dibujo: ${id}`),
]
console.log(bad.length ? bad.join('\n') : `${all.length} avatares, todos con la cara encuadrada, y ${spirits.length} espíritus con sus once caras`)
process.exitCode = bad.length ? 1 : 0
