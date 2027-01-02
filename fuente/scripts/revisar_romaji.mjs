// Comprueba que, al corregir, siempre sale cómo se lee en rōmaji lo japonés. Desde fuente/: node scripts/revisar_romaji.mjs (con --ver enseña un ejemplo de cada tipo)
import { createServer } from 'vite'
const mem = {}
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, removeItem: (k) => { delete mem[k] } }
globalThis.document = { visibilityState: 'visible', hidden: false, documentElement: { classList: { add() {}, remove() {}, toggle() {} }, style: {} }, addEventListener() {}, removeEventListener() {}, createElement: () => ({ style: {}, canPlayType: () => '' }) }
globalThis.window ??= Object.assign(globalThis, { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) })
const vite = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const load = (f) => vite.ssrLoadModule(`/src/${f}.ts`)
const E = await load('lib/engine'), M = await load('lib/mix'), J = await load('lib/jlpt'), S = await load('lib/stories'), C = await load('lib/mission'), A = await load('lib/media')
const { TOPICS } = await load('data/topics/index'), { KANA } = await load('data/kana'), { KANJI } = await load('data/kanji'), { VOCAB } = await load('data/vocab'), { SONGS } = await load('data/songs')

const { withRomaji, readingOf } = await load('lib/sayRomaji'), P = await load('lib/pill')
const JA = /[ぁ-んァ-ヶ一-龯]/, LATIN = /\([^)]*[a-z]{1,}[^)]*\)|[Ss]e lee:? «[〜¿¡\d ]*[a-zāīūēō]/i
const bad = new Map(), kinds = new Map()
/** Preguntas de leer o escribir kana: la respuesta ya es su lectura. Los textos largos, no */
const skip = (a) => a.passage || a.lines || a.prompt?.length > 90 || a.refs[0]?.src === 'kana' || a.kind === 'song' || a.kind === 'talk' || a.kind === 'manga' || a.kind === 'comic' || !JA.test(JSON.stringify([a.prompt, a.options, a.chunks, a.pairs, a.items]))
const check = (id, text, a) => { const out = withRomaji(text), full = `${out} ${readingOf(a, text) ?? ''}`; if (!LATIN.test(full)) bad.set(id, full.slice(0, 160)); else kinds.set(id, full) }
const see = (acts) => { for (const x of acts) for (const a of [x, x.alt]) if (a && !skip(a)) {
  const m = (a.means ?? []).map((m) => (m.jp ? `«${m.jp}» significa «${m.es}»` : `Significa: «${m.es}»`)).join(' ')
  check(`${a.kind} · ${a.label} · bien`, m, a); check(`${a.kind} · ${a.label} · mal`, `${a.explanation} ${m}`, a)
} }
for (let i = 0; i < 1500; i++) { const p = P.feedPill(); if (p.refs[0]?.src !== 'kana' && !(p.history && !p.jp)) check(`reel · ${p.script} · ${p.title.replace(/«.*»/, '')}`.slice(0, 70), `${p.jp && `«${p.jp}» `}${p.note}`, p.act) }
for (const t of TOPICS) for (const s of t.subtopics) if (s.items.length || s.words) for (let i = 0; i < 6; i++) see(M.buildSubsTest([s], 12))
for (let i = 0; i < 20; i++) { see(E.buildKanaTest(KANA, 12)); see(E.buildKanjiTest(KANJI, 12)); see(M.buildVocabTest(VOCAB, 12)) }
for (const l of ['N5', 'N4']) for (let i = 0; i < 3; i++) { see(J.buildJlpt(l)); see(M.buildExam(l)) }
for (const s of S.stories()) for (const w of S.slotWords(s, true).slice(0, 2)) see(S.comicQuiz(s, w, S.buildComic(s, w)).concat(S.comicOrder(s, w, S.buildComic(s, w))))
for (const t of C.themes()) see(C.missionTest(t, 0))
for (const s of SONGS) see(A.buildSong(s))
if (process.argv.includes('--ver')) for (const [l, p] of kinds) console.log(l, '→', p)
for (const [l, p] of bad) console.log('✗ sin lectura:', l, '|', p)
console.log(bad.size ? `${bad.size} sin lectura` : `Todo bien: ${kinds.size} casos`)
await vite.close()
process.exit(bad.size ? 1 : 0)
