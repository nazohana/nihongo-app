// Comprueba el banco del Test JLPT y monta exámenes de prueba. Desde fuente/: node scripts/revisar_jlpt.mjs
import { createServer } from 'vite'
const mem = {}
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, removeItem: (k) => { delete mem[k] } }
const vite = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const { buildJlpt, JLPT_LENGTH } = await vite.ssrLoadModule('/src/lib/jlpt.ts')
const { JLPT_PICS } = await vite.ssrLoadModule('/src/data/jlpt/pics.ts')
const { JLPT_ES } = await vite.ssrLoadModule('/src/data/jlpt/es.ts')
const { isIllustrated, minPics, picturesOf } = await vite.ssrLoadModule('/src/lib/visual.ts')
const { existsSync } = await import('node:fs')
let bad = 0
const err = (...x) => { bad++; console.log('✗', ...x) }
/** Kanji sin su lectura, quitando lo que se pregunta (entre << >>) */
const bare = (s) => /[一-龯々](?![一-龯々]*\{)/.test(s.replace(/<<.*?>>/g, ''))
for (const [lv, file] of [['N5', 'n5'], ['N4', 'n4']]) {
  const bank = (await vite.ssrLoadModule(`/src/data/jlpt/${file}.ts`))[lv]
  for (const [m, list] of Object.entries(bank)) {
    const seen = new Set(), es = JLPT_ES[lv][m] ?? []
    if (m !== 'narabe' && (es.length !== list.length || list.some((e, i) => [es[i]].flat().length !== (e.qs?.length ?? 1)))) err(lv, m, 'faltan o sobran traducciones (es.ts)')
    for (const [i, e] of list.entries()) {
      const id = `${lv}-${m}-${i}`
      const qs = m === 'narabe' ? [] : e.qs ?? (e.lines ? [[e.q, e.options, e.explain]] : [e])
      const n = m === 'hatsuwa' || m === 'sokuji' ? 3 : 4
      for (const [q, o, x] of qs) {
        if (o.length !== n || new Set(o).size !== n) err(id, 'opciones', o)
        if (!x) err(id, 'sin explicación')
        if (bare(q) || (m !== 'hyoki' && o.some(bare))) err(id, 'kanji sin lectura', q, o)
      }
      for (const s of [e.text, e.scene, ...(e.lines ?? []), ...(m === 'narabe' ? [e[0], ...e[1], e[2]] : [])]) if (s && bare(s)) err(id, 'kanji sin lectura', s)
      const key = JSON.stringify(e.text ?? e.lines ?? e[0]) + (m === 'narabe' ? e[1] : '')
      if (seen.has(key)) err(id, 'repetida')
      seen.add(key)
    }
  }
  const pics = Object.values(JLPT_PICS[lv]).flat()
  if (new Set(pics).size !== pics.length) err(lv, 'viñetas repetidas:', pics.filter((p, i) => pics.indexOf(p) !== i))
  for (const p of pics) if (!existsSync(`public/scenes/${p}.webp`)) err(lv, 'no existe la viñeta', p)
  for (const [k, p] of Object.entries(JLPT_PICS[lv])) {
    const [m, i] = k.split('-')
    if (!bank[m]?.[i] || (Array.isArray(p) && (m !== 'kadai' && m !== 'pointo' || p.length !== bank[m][i].options.length))) err(lv, 'viñeta sin su pregunta', k)
  }
  const tests = Array.from({ length: 30 }, () => buildJlpt(lv))
  const few = Math.min(...tests.map((t) => t.filter(isIllustrated).length))
  if (few < minPics(JLPT_LENGTH)) err(lv, 'pocas ilustradas:', few)
  if (tests.some((t) => { const l = t.flatMap(picturesOf); return new Set(l).size !== l.length })) err(lv, 'viñeta repetida en un examen')
  console.log(lv, 'ilustradas, como poco:', few)
  delete mem['nihongo-jlpt-vistas']
  const ids = [1, 2, 3].map(() => buildJlpt(lv).map((a) => a.refs[0].id))
  for (const x of ids) if (x.length !== JLPT_LENGTH || new Set(x).size !== JLPT_LENGTH) err(lv, 'preguntas:', x.length)
  console.log(lv, 'preguntas del segundo intento que ya salieron en el primero:', ids[1].filter((x) => ids[0].includes(x)).length)
}
console.log(bad ? `${bad} errores` : 'Todo bien')
await vite.close()
process.exit(bad ? 1 : 0)
