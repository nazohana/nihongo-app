// Comprueba los minijuegos (src/data/games.ts) y que todo test lleva alguno. Desde fuente/: node scripts/revisar_juegos.mjs [vueltas]
import { createServer } from 'vite'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
const mem = {}
globalThis.localStorage ??= { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, removeItem: (k) => { delete mem[k] } }
globalThis.document ??= { addEventListener() {}, documentElement: { dataset: {}, style: {} } }
globalThis.window ??= globalThis
globalThis.addEventListener ??= () => {}
const vite = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const load = (f) => vite.ssrLoadModule(f)
const { GAMES, BOXES, SCENES } = await load('/src/data/games.ts')
const { gameById, describeGame, gameTopic, swapGame, gamePics } = await load('/src/lib/games.ts')
const { TOPICS } = await load('/src/data/topics/index.ts')
const { tokenize } = await load('/src/lib/words.ts')
const sw = readFileSync('public/sw.js', 'utf8')
const games = readFileSync('src/data/games.ts', 'utf8') + readFileSync('src/components/GameAct.tsx', 'utf8')
let bad = 0
const err = (...x) => { bad++; console.log('✗', ...x) }
const unknown = new Map()
function text(id, jp) {
  if (/[一-龯々](?![一-龯々]*\{)/.test(jp)) err(id, 'kanji sin lectura:', jp)
  for (const t of tokenize(jp)) if (!t.entry && /[ぁ-んァ-ヶ一-龯]/.test(t.text ?? '')) unknown.set(t.text, id)
}
const pic = (id, x) => { const n = x.split('/')[1]; if (!existsSync(`public/${x}.webp`)) err(id, 'no existe', x); if (!sw.includes(`"${n}"`) && !sw.includes(`'${n}'`)) err(id, 'falta en sw.js', x) }
const subs = TOPICS.flatMap((t) => t.subtopics.map((s) => s.id))
for (const s of subs) if (!s.endsWith('v') && (GAMES[s]?.length ?? 0) < 2) err(s, 'tiene', GAMES[s]?.length ?? 0)
for (const s of Object.keys(GAMES)) if (!subs.includes(s)) err(s, 'no es un subtema')
const types = {}, seen = new Map()
for (const [sub, list] of Object.entries(GAMES)) list.forEach((game, i) => {
  const id = `g-${sub}-${i + 1}`, a = gameById(id), { play } = game
  types[play.type] = (types[play.type] ?? 0) + 1
  if (!a || !describeGame(id) || gameTopic(id) !== sub.slice(0, 3)) return err(id, 'no se monta')
  const same = JSON.stringify([game.jp, play.goal]); if (seen.has(same) && !sub.startsWith('t00')) err(id, 'repite', seen.get(same)); seen.set(same, id)
  text(id, game.jp)
  if (/[ぁ-んァ-ヶ]/.test(game.es)) err(id, 'la traducción lleva japonés')
  if (play.type === 'board') {
    const keys = play.items.map((x) => x.key), spots = play.box ? [play.box] : play.spots.map((s) => s.key)
    if (play.box) pic(id, BOXES[play.box].img)
    for (const x of [...play.items, ...play.spots]) { if (x.img) pic(id, x.img); else if (x.text) { if (/[一-龯]/.test(x.text)) text(id, x.text) } else if (!x.yen && x.key[0] !== '_') err(id, 'sin dibujo ni texto', x.key) }
    if (new Set(spots).size !== spots.length) err(id, 'sitios repetidos')
    if (keys.length > 8) err(id, 'demasiadas piezas', keys.length)
    if (play.yen) { let sums = new Set([0]); for (const k of keys) sums = new Set([...sums, ...[...sums].map((n) => n + +k)]); if (!sums.has(play.yen)) err(id, 'no se puede pagar', play.yen); if (keys.reduce((n, k) => n + +k, 0) === play.yen) err(id, 'se paga con todo') }
    else {
      const left = [...keys]
      for (const [to, need] of Object.entries(play.goal)) { if (!spots.includes(to)) err(id, 'no está el sitio', to); if (!need.length) err(id, 'sitio vacío', to); for (const k of need) { const j = left.indexOf(k); if (j < 0) err(id, 'falta la pieza', k); else left.splice(j, 1) } }
      if (!left.length && spots.length === 1 && !play.ordered) err(id, 'no hay que elegir')
    }
  }
  if (play.type === 'find') { pic(id, 'scenes/' + play.scene); if (!SCENES[play.scene]?.[play.goal]) err(id, 'no está en el dibujo', play.goal) }
  if (play.type === 'room') { if (Object.keys(play.start).every((k) => play.start[k] === play.goal[k])) err(id, 'ya está hecho'); if (Object.keys(play.start).length > 3) err(id, 'demasiadas cosas') }
  if (play.type === 'clock' && (play.start % 720 === play.goal % 720 || play.goal % 5)) err(id, 'hora')
  if (play.type === 'day' && (play.goal > play.days || play.days > 31 || play.days < 28)) err(id, 'día')
  if (!swapGame(a, (x) => x)) err(id, 'sin otro para cambiarlo')
})
for (const f of readdirSync('public/games')) if (!games.includes(`'${f.slice(0, -5)}'`) && !games.includes(f)) console.log('Sin usar:', f)
console.log([...seen].length, 'minijuegos:', types)
if (unknown.size) console.log('Sin significado en el diccionario:', [...unknown].map((x) => x.join(' ← ')).join(' · '))

// «Arrastra a la caja…»: todo lo que va a un sitio tiene dibujo, y las piezas de una pregunta son del mismo
const { homeOf } = await load('/src/data/games.ts'), { WORD_PICS, KANJI_PICS } = await load('/src/data/scenes.ts'), sorted = {}
for (const [w, imgs] of Object.entries({ ...KANJI_PICS, ...WORD_PICS })) { const h = homeOf(w, imgs); (sorted[h?.box ?? 'sin sitio'] ??= []).push(w); if (h && !existsSync(`public/scenes/${h.img}.webp`)) err('sin viñeta', h.img) }
const { wordVisuals, hasHome } = await load('/src/lib/visual.ts')
for (const w of (await load('/src/data/vocab.ts')).VOCAB) { const word = w.jp.replace(/\{[^}]*\}/g, ''); if (hasHome(word)) for (let i = 0; i < 20; i++) if (!wordVisuals(w, (await load('/src/data/vocab.ts')).VOCAB, () => ({ src: 'vocab', id: w.id }), () => '')?.acts.picDrag()) { err('con pocos compañeros:', word, homeOf(word, WORD_PICS[word]).box); break } }
if (process.argv.includes('sitios')) console.log(sorted)
// Todo test, salvo el JLPT, lleva uno
const mix = await load('/src/lib/mix.ts'), engine = await load('/src/lib/engine.ts')
const { VOCAB, TOPIC_WORDS } = await load('/src/data/vocab.ts'), { KANJI } = await load('/src/data/kanji.ts')
const kana = await load('/src/data/kana.ts'), { placementTest } = await load('/src/lib/placement.ts')
const { SONGS } = await load('/src/data/songs.ts').catch(() => ({ SONGS: [] })), { buildSong } = await load('/src/lib/media.ts')
const { isIllustrated, minPics } = await load('/src/lib/visual.ts')
const N = +process.argv[2] || 2, stats = {}, boxes = {}
function check(name, acts, n) {
  const s = (stats[name] ??= { tests: 0, sin: 0, varios: 0, corto: 0, repite: 0, sinPics: 0 }), g = acts.filter((a) => a.kind === 'game')
  s.tests++
  if (!g.length) { s.sin++; if (s.sin < 4) err(name, 'sin minijuego', acts.length, acts.map((a) => a.kind).join()) }
  if (g.length > 1) s.varios++
  if (n && acts.length < n) s.corto++
  const drawn = acts.filter(isIllustrated).length; if (drawn < (/misi|karaoke/.test(name) ? Math.ceil(acts.length / 3) : minPics(acts.length))) s.sinPics++
  s.dibujos = Math.round((((s.dibujos ?? 0) * (s.tests - 1) + (drawn / acts.length) * 100) / s.tests) * 10) / 10
  const q = acts.map(engine.questionOf); if (new Set(q).size < q.length) s.repite++
  for (const a of g) {
    gamePics(a)
    if (!a.list) continue
    if (a.play.items.length < 3) err(name, 'pocas piezas', a.label)
    const homes = new Set(a.play.items.map((x) => { const img = x.img.split('/')[1]; return homeOf('', [img])?.box }))
    if (homes.size > 1 || !homes.has(a.play.box)) err(name, 'piezas de otro sitio', a.label, [...homes].join())
    boxes[a.play.box] = (boxes[a.play.box] ?? 0) + 1
  }
}
const all = TOPICS.flatMap((t) => t.subtopics), lens = [6, 8, 10, 12]
for (let i = 0; i < N; i++) for (const n of lens) {
  for (const s of all) check(s.id.startsWith('t00') ? 'viaje' : 'subtema', mix.buildSubsTest([s], n), n)
  for (const t of TOPICS) { check(t.id === 't00' ? 'viaje entero' : 'tema', mix.buildSubsTest(t.subtopics, n), n); if (TOPIC_WORDS[t.id]?.length) check('vocabulario', mix.buildVocabTest(TOPIC_WORDS[t.id], n), n) }
  for (const l of ['N5', 'N4']) check('práctica ' + l, mix.buildExam(l, n), n)
}
const KANA = kana.KANA ?? Object.values(kana).flat().filter((x) => x?.k)
for (let i = 0; i < N * 6; i++) {
  const n = lens[i % 4], some = (l, k) => [...l].sort(() => Math.random() - .5).slice(0, k)
  check('kana', engine.buildKanaTest(some(KANA, 1 + (i * 7) % 20), n), n)
  check('kanji', engine.buildKanjiTest(some(KANJI, 1 + (i * 5) % 12), n), n)
  check('repaso', engine.buildReviewTest([...some(VOCAB, i % 5).map((w) => ({ src: 'vocab', id: w.id })), { src: 'scene', id: 'g-t02s1-1' }, ...some(KANA, i % 3).map((k) => ({ src: 'kana', id: k.id ?? k.k }))], n), n)
  check('nivel', placementTest(i % 11).activities)
}
const mission = await load('/src/lib/mission.ts')
for (const t of mission.themes()) for (const stage of [0, 1, 2]) if (t.tales[stage]) check('misión', mission.missionTest(t, stage))
for (const s of SONGS) check('karaoke', buildSong(s))
for (const g of kana.KANA_GROUPS) check('kana grupo', engine.buildKanaTest(KANA.filter((k) => k.group === g.id), 8), 8)
console.table(stats)
console.log('Sitios:', boxes)
console.log(bad ? `${bad} fallos` : 'Todo bien')
await vite.close()
process.exit(bad ? 1 : 0)
