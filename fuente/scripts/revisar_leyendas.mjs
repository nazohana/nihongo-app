// Comprueba content/leyendas.txt. Desde fuente/: node scripts/revisar_leyendas.mjs
import { existsSync } from 'node:fs'
import { createServer } from 'vite'

globalThis.window ??= {}
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { legends, legendSpec } = await vite.ssrLoadModule('/src/lib/legends.ts')
const errors = [], seen = new Set()
for (const l of legends()) {
  const bad = (m) => errors.push(`${l.id}: ${m}`)
  if (seen.has(l.id)) bad('id repetido')
  seen.add(l.id)
  if (!['mito', 'historia'].includes(l.kind) || !l.title || !l.when || !l.about) bad('faltan datos')
  if (l.pages.length !== 6) bad(`${l.pages.length} páginas`)
  l.pages.forEach((p, i) => {
    if (!existsSync(`public/leyendas/${l.id}-${i + 1}.webp`)) bad(`no existe el dibujo ${i + 1}`)
    if (!p || p.length > 420) bad(`página ${i + 1}: ${p?.length} letras, máximo 420`)
  })
  if (l.names.length < 3 || l.names.length > 5 || l.names.some((n) => !n.say || !n.es)) bad('nombres')
  for (const s of [l.jp, ...l.names.map((n) => n.jp)]) if (/[\u3400-\u9fff々]/.test(s.replace(/[\u3400-\u9fff々]+\{[^}]+\}/g, ''))) bad(`kanji sin lectura: ${s}`)
  if (l.asks.length !== 4) bad('tienen que ser 4 preguntas')
  for (const q of l.asks) if (q.wrong.length !== 3 || !q.why || !(q.pic >= 1 && q.pic <= 6) || new Set([q.a, ...q.wrong]).size !== 4) bad(`respuestas: ${q.q}`)
  if (new Set(l.asks.map((q) => q.pic)).size !== 4) bad('dibujo repetido en las preguntas')
  legendSpec(l)
}
console.log(`${seen.size} relatos`)
errors.forEach((e) => console.error('✗ ' + e))
await vite.close()
process.exit(errors.length ? 1 : 0)
