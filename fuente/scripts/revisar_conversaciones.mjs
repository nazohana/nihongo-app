// Comprueba content/conversaciones.txt, sus audios y con qué frecuencia salen en los tests. Desde fuente/: node scripts/revisar_conversaciones.mjs
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'vite'
const mem = {}
globalThis.window ??= {}
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, removeItem: (k) => { delete mem[k] } }
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const load = (f) => vite.ssrLoadModule(`/src/${f}`)
const { talks, talkAct } = await load('lib/talks.ts'), { TALK_AUDIO } = await load('data/talkAudio.ts'), { tokenize } = await load('lib/words.ts')
const { TOPICS } = await load('data/topics/index.ts'), { buildSubsTest } = await load('lib/mix.ts'), { isIllustrated, minPics } = await load('lib/visual.ts'), { getState } = await load('lib/store.ts')
const { textActivity, describeText } = await load('lib/comprehension.ts'), { swapFor } = await load('lib/swap.ts')
const errors = [], unknown = new Map(), ids = new Set(), sw = readFileSync('public/sw.js', 'utf8')
for (const t of talks()) {
  const bad = (m) => errors.push(`${t.id}: ${m}`)
  if (ids.has(t.id)) bad('id repetido')
  ids.add(t.id)
  if (!(t.level >= 1 && t.level <= 23) || !t.topics.every((x) => TOPICS.some((y) => y.id === x))) bad('tema no válido')
  if (t.like.some((x) => !talks().some((y) => y.id === x))) bad('«parecidas» no existe')
  if (!t.people.A || !t.people.B || t.people.A.voice === t.people.B.voice) bad('hacen falta dos voces distintas')
  for (const f of [`scenes/c-${t.id}.webp`, `talks/${t.id}.m4a`]) if (!existsSync(`public/${f}`)) bad(`falta ${f}`)
  if (!sw.includes(`'${t.id}'`)) bad('falta en TALKS, de public/sw.js')
  const key = createHash('sha256').update(t.lines.map((l) => `${t.people[l.who].voice}:${l.jp}`).join('\n')).digest('hex').slice(0, 12)
  if (TALK_AUDIO[t.id]?.key !== key) bad('el audio no es el de este texto: python3 scripts/conversaciones.py ' + t.id)
  if (t.asks.length < 2 || t.asks.at(-1).to !== t.lines.length) bad('faltan preguntas, o hay notas de voz tras la última')
  if (t.asks.filter((q) => q.scene).length !== 1) bad('una pregunta, y solo una, va con «??»')
  t.asks.forEach((q, i) => {
    if (q.to <= (t.asks[i - 1]?.to ?? 0)) bad(`sin nada nuevo que oír: ${q.q}`)
    if (q.options.length < 3 || q.options.length > 4 || q.options.filter((o) => o.correct).length !== 1 || !q.why) bad(`opciones o explicación: ${q.q}`)
    if (new Set(q.options.map((o) => o.text)).size !== q.options.length || new Set(q.options.map((o) => !!o.img)).size !== 1) bad(`opciones repetidas o mezcladas: ${q.q}`)
    for (const o of q.options) if (o.img && !existsSync(`public/scenes/${o.img}.webp`)) bad(`no existe la viñeta ${o.img}`)
  })
  for (const l of [...t.lines, ...t.asks.map((q) => ({ jp: q.why, es: '-' }))]) {
    if (!l.es) bad(`sin traducción: ${l.jp}`)
    if (/[\u3400-\u9fff々]/.test(l.jp.replace(/[\u3400-\u9fff々]+\{[^}]+\}/g, ''))) bad(`kanji sin lectura: ${l.jp}`)
    for (const x of tokenize(l.jp)) if (x.word && !x.entry && !x.name) unknown.set(x.text, `${t.id}: ${l.jp}`)
  }
  for (const guess of [true, false]) { const a = talkAct(t, guess); if (guess && a.steps.filter((s) => s.options.length === 4 && s.options.every((o) => o.img?.startsWith('c-'))).length !== 1) bad('no se puede preguntar por la situación') }
  const again = textActivity(`charla:${t.id}`)
  if (again?.talk !== t.id || !describeText(`charla:${t.id}`).jp || swapFor(again, [again], { scope: 't04' })?.kind !== 'talk') bad('no vuelve en Repaso o no se puede cambiar')
}
if (unknown.size) console.log('Palabras sin significado (añádelas a src/data/glosario.ts):\n' + [...unknown].map(([w, x]) => `  ${w} (${x})`).join('\n'))

// En los tests: siempre algo que escuchar, del nivel, y el mínimo de ilustradas
const level = new Map(talks().map((t) => [t.id, t.level]))
for (const n of [6, 8, 10, 12]) {
  let tests = 0, withTalk = 0, silent = 0
  for (const t of TOPICS) for (const s of t.subtopics) if (s.items.length || s.words) for (let i = 0; i < 7; i++) {
    getState().log = { x: [i, 0, 0, 0, 0] }
    const acts = buildSubsTest([s], n), mine = acts.filter((a) => a.kind === 'talk'), travel = t.id === 't00'
    tests++
    if (acts.length !== n) errors.push(`${s.id}: ${acts.length} preguntas de ${n}`)
    // En Japonés de guerrilla, con 12, a veces no hay ilustraciones distintas para todas
    if (acts.filter(isIllustrated).length < minPics(n) - (travel ? 1 : 0)) errors.push(`${s.id}: pocas ilustradas con ${n}`)
    if (mine.length > 1) errors.push(`${s.id}: ${mine.length} conversaciones en un test`)
    if (mine.length) withTalk++
    if (!travel && mine.some((a) => level.get(a.talk) > +t.id.slice(1))) errors.push(`${s.id}: conversación demasiado avanzada`)
    if (!travel && !acts.some((a) => a.kind === 'talk' || (a.kind === 'choice' && (a.speak || a.lines)))) silent++
  }
  console.log(`Tests de ${n}: ${Math.round((withTalk / tests) * 100)}% con conversación; sin nada que escuchar, ${silent} de ${tests}`)
}
console.log(`${ids.size} conversaciones, ${talks().reduce((n, t) => n + t.lines.length, 0)} notas de voz`)
for (const e of new Set(errors)) console.error('✗ ' + e)
await vite.close()
process.exit(errors.length ? 1 : 0)
