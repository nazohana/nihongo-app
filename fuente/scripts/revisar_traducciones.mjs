// Comprueba que, al responder, siempre se da el significado en español, lo lleve ya el ejercicio o no. Desde fuente/: node scripts/revisar_traducciones.mjs
import { createServer } from 'vite'
const mem = {}
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, removeItem: (k) => { delete mem[k] } }
const vite = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const load = (f) => vite.ssrLoadModule(`/src/${f}.ts`)
const E = await load('lib/engine'), M = await load('lib/mix'), J = await load('lib/jlpt'), S = await load('lib/stories'), C = await load('lib/mission'), A = await load('lib/media')
const { TOPICS } = await load('data/topics/index'), { KANA } = await load('data/kana'), { KANJI } = await load('data/kanji'), { VOCAB } = await load('data/vocab'), { SONGS } = await load('data/songs')

const isEs = (lang) => lang === 'es'
/** El español que ya se ve en el ejercicio */
function given(a) {
  if (a.kind === 'choice') return (isEs(a.promptLang) && a.prompt) || a.context || a.options.every((o) => o.caption || (isEs(o.lang) && !/[ぁ-んァ-ヶ一-龯]/.test(o.text)))
  if (a.kind === 'write') return (isEs(a.promptLang) && a.prompt && !/[ぁ-んァ-ヶ一-龯]/.test(a.prompt)) || (a.context && !a.context.startsWith('Pista')) || isEs(a.answerLang)
  if (a.kind === 'pairs') return a.pairs.every((p) => isEs(p.leftLang) || isEs(p.rightLang))
  // En las conversaciones, cada nota de voz se abre con su traducción
  return a.kind === 'order' || a.kind === 'talk' || a.kind === 'manga' || a.kind === 'comic'
}
/** Caracteres sueltos: no significan nada */
const single = (a) => a.refs[0]?.src === 'kana' && (a.kind === 'pairs' || (a.prompt ?? '').length < 4) && !/palabra|frase|pone/.test(a.label)
const bad = new Map(), kinds = new Map()
const see = (acts) => { for (const x of acts) for (const a of [x, x.alt]) if (a) {
  kinds.set(a.label, (kinds.get(a.label) ?? 0) + 1)
  if (!given(a) && !a.hint && !a.means?.length && !single(a)) bad.set(a.label, a.prompt)
  if (a.means?.some((m) => !m.es || m.es === 'undefined')) bad.set(a.label, 'significado vacío')
} }
for (const t of TOPICS) for (const s of t.subtopics) if (s.items.length || s.words) for (let i = 0; i < 6; i++) see(M.buildSubsTest([s], 12))
for (let i = 0; i < 20; i++) { see(E.buildKanaTest(KANA, 12)); see(E.buildKanjiTest(KANJI, 12)); see(M.buildVocabTest(VOCAB, 12)) }
for (const l of ['N5', 'N4']) for (let i = 0; i < 3; i++) { see(J.buildJlpt(l)); see(M.buildExam(l)) }
for (const s of S.stories()) for (const w of S.slotWords(s, true).slice(0, 2)) see(S.comicQuiz(s, w, S.buildComic(s, w)).concat(S.comicOrder(s, w, S.buildComic(s, w))))
for (const t of C.themes()) see(C.missionTest(t, 0))
for (const s of SONGS) see(A.buildSong(s))
for (const [l, p] of bad) console.log('✗ sin traducción:', l, '|', p)
console.log(bad.size ? `${bad.size} errores` : `Todo bien: ${kinds.size} tipos de pregunta`)
await vite.close()
process.exit(bad.size ? 1 : 0)
