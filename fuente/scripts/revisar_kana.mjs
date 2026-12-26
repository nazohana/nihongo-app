// Comprueba content/kana.txt y prueba tests de cada grupo. Desde fuente/: node scripts/revisar_kana.mjs
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const K = await vite.ssrLoadModule('/src/lib/kanaWords.ts')
const E = await vite.ssrLoadModule('/src/lib/engine.ts')
const { KANA, KANA_GROUPS } = await vite.ssrLoadModule('/src/data/kana.ts')
const { existsSync } = await import('node:fs')
let bad = 0
const err = (...x) => { bad++; console.log('✗', ...x) }
const all = K.kanaTexts(), seen = new Set()
for (const t of all) {
  if (seen.has(t.kana)) err('repetida', t.kana)
  seen.add(t.kana)
  if (!t.es) err('sin traducción', t.kana)
  for (const p of t.pics) if (!existsSync(`public/scenes/${p}.webp`)) err('no existe la viñeta', t.kana, p)
  if (!t.pics.length) console.log('  sin ilustración, no se pregunta:', t.kana)
  if (!K.sameReading(t.romaji, t.kana)) err('su lectura no vale', t.kana, t.romaji)
  if (K.lookalikes(t, '').length < 3) err('faltan opciones', t.kana)
  if (!t.sentence && !K.typedForm(t)) console.log('  no se pide teclear:', t.kana, t.romaji)
}
const no = (a, b) => K.sameReading(a, b) && err('no debería valer', a, b)
const yes = (a, b) => K.sameReading(a, b) || err('debería valer', a, b)
yes('koohii', 'コーヒー'); yes('ko-hi-', 'コーヒー'); yes('Kōhī', 'コーヒー'); yes('kohi', 'コーヒー'); yes('Tōkyō', 'とうきょう')
yes('syasin', 'しゃしん'); yes('neko wa shiroi', 'ねこは しろい。'); yes('nekohasiroi', 'ねこは しろい。'); yes('zassi', 'ざっし'); yes('kippu', 'きっぷ')
no('neko', 'いぬ'); no('kipu', 'きっぷ'); no('', 'ねこ')
for (const g of KANA_GROUPS) {
  const chars = KANA.filter((k) => k.group === g.id), max = Math.max(...chars.map((c) => K.kanaLevel(c.k)))
  const mine = all.filter((t) => t.level === max && t.script === g.id.slice(0, 4))
  const none = chars.filter((c) => !K.textsWith(c.k, false).length).map((c) => c.k)
  console.log(g.id, mine.filter((t) => !t.sentence).length, 'palabras,', mine.filter((t) => t.sentence).length, 'frases; sin palabra:', none.join(' ') || '-')
  for (let i = 0; i < 60; i++) {
    const acts = E.buildKanaTest(chars, 12)
    if (acts.length !== 12) err(g.id, 'actividades:', acts.length)
    for (const a of acts) if (/palabra|frase|qué pone|Escríbelo/.test(a.label) && !a.images && !(a.kind === 'choice' && a.options[0].img) && a.kind !== 'match') err('sin ilustración:', a.label, a.prompt)
    for (const a of acts) if (a.kind === 'choice' && (new Set(a.options.map((o) => o.text)).size !== a.options.length || a.options.length < 4)) err('opciones', a.prompt, a.options.map((o) => o.text))
    if (!i) for (const a of acts.slice(5)) console.log('   ', a.label, '|', a.prompt, '|', a.kind === 'choice' ? a.options.map((o) => (o.correct ? '*' : '') + o.text).join(' / ') : a.shown ?? (a.cards ?? a.list).join(' / '))
  }
}
console.log(bad ? `${bad} errores` : `Todo bien: ${all.length} textos`)
await vite.close()
process.exit(bad ? 1 : 0)
