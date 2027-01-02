/** Otra pregunta en lugar de una que no se entiende o está mal (components/Report.tsx): de lo mismo que se practica y sin repetir nada del test. */
import { TOPIC_WORDS, VOCAB } from '../data/vocab'
import { CASUAL_CAT } from '../data/casual'
import { KANA } from '../data/kana'
import { kanaOf, knownAt } from '../data/kanaRoute'
import { KANJI } from '../data/kanji'
import { TOPICS } from '../data/topics'
import { TRAVEL } from '../data/topics/t00'
import { Asked, drawOne, grammarUnits, kanaUnits, kanjiUnits, PIC_KINDS, SUB_BY_ITEM, unitsFromRefs, vocabUnits, VOCAB_BY_ID, type Unit } from './engine'
import { swapGame } from './games'
import { jlptSwap } from './jlpt'
import { isLegend } from './legends'
import { PLACEMENT_KINDS, PLACEMENT_PICS } from './placement'
import { conjTargets } from './practice'
import { swapManga } from './mangas'
import { onlyWith } from './kanaWords'
import { getState } from './store'
import { swapTalk, talkById } from './talks'
import type { Activity, ItemRef, Subtopic } from './types'
import { isIllustrated } from './visual'
import { phraseRefs, tokenize } from './words'

const topicWords = (id: string) => vocabUnits(TOPIC_WORDS[id] ?? [], +id.slice(1))
const topicSubs = (sub: Subtopic) => TOPICS.find((t) => t.id === sub.id.slice(0, 3))!.subtopics
const conjSubs = (id: string) => TOPICS.flatMap((t) => t.subtopics).filter((s) => conjTargets(s.id).some((t) => t.id === id))

/** De lo mismo que esa pregunta, de más a menos parecido */
function near(r: ItemRef, topic?: string, byCat = false): Unit[][] {
  if (r.src === 'grammar') { const sub = SUB_BY_ITEM.get(r.id); return sub ? [grammarUnits([sub]), grammarUnits(topicSubs(sub))] : [] }
  if (r.src === 'conj') { const subs = conjSubs(r.id); return subs.length ? [grammarUnits(subs)] : [] }
  if (r.src === 'kana') { const k = KANA.find((x) => x.k === r.id); return [kanaUnits(KANA.filter((x) => x.group === k?.group))] }
  if (r.src === 'kanji') { const k = KANJI.find((x) => x.k === r.id); return [kanjiUnits(KANJI.filter((x) => x.group === k?.group))] }
  if (r.src === 'vocab') {
    const w = VOCAB_BY_ID.get(r.id)
    const home = topic ?? Object.keys(TOPIC_WORDS).sort().find((t) => TOPIC_WORDS[t].some((x) => x.jp === w?.jp))
    const cat = vocabUnits(VOCAB.filter((x) => x.cat === w?.cat && (x.src !== 'N4' || w?.src === 'N4'))), words = home ? [topicWords(home)] : []
    return byCat ? [cat, ...words] : [...words, cat]
  }
  return []
}

/** Palabras de los textos del test: la misión, la canción o la historieta */
function wordsIn(acts: Activity[]): Unit[] {
  const texts = acts.flatMap((a) => (a.kind === 'choice' ? [a.passage ?? '', a.promptLang === 'ja' ? a.prompt : ''] : a.kind === 'sequence' ? [a.prompt] : a.kind === 'song' ? a.song.lines.flat().map((w) => w.dic) : a.kind === 'talk' ? talkById(a.talk)?.lines.map((l) => l.jp) ?? [] : []))
  const refs = new Map(texts.flatMap((t) => phraseRefs(tokenize(t))).map((r) => [r.id, r]))
  return unitsFromRefs([...refs.values()]).filter((u) => u.src === 'vocab')
}

const idOf = (u: Unit) => (u.src === 'conj' || u.src === 'loose' ? u.ref.id : u.src === 'jlpt' || u.src === 'text' ? u.id : u.src === 'kana' || u.src === 'kanji' ? u.item.k : u.item.id)

/** `topic`: el tema de esa pregunta en la prueba de nivel. Nulo si no hay ninguna otra que hacer. */
export function swapFor(a: Activity, acts: Activity[], { scope, review, topic, plain }: { scope: string; review?: boolean; topic?: string; /** Sin dibujos ni audios: los de esa no llegan */ plain?: boolean }): Activity | null {
  // Las de un relato solo son sobre él: no hay otras
  if (isLegend(scope)) return null
  // En las rutas 1 y 2, solo con las letras que ya se han visto
  if (/^k\d/.test(scope)) return onlyWith(knownAt(scope), () => {
    const asked = new Asked(), units = kanaUnits(KANA.filter((k) => kanaOf(scope).includes(k.k)))
    for (const x of acts) asked.add(x)
    return (isIllustrated(a) && !plain ? drawOne(units, asked, () => PIC_KINDS) : null) ?? drawOne(units, asked, () => (plain ? ['read', 'find', 'write'] : undefined))
  })
  const first = a.refs[0]
  if (first?.src === 'jlpt') { const other = jlptSwap(first.id, acts); if (other) return other }
  if (a.kind === 'talk' && !plain) { const other = swapTalk(a.talk, acts, scope.startsWith(TRAVEL)); if (other) return other }
  if (a.kind === 'manga' && !plain) { const other = swapManga(a.manga, acts); if (other) return other }
  const asked = new Asked()
  for (const x of acts) asked.add(x)
  if (a.kind === 'game' && !topic && !plain) { const other = swapGame(a, (x) => (asked.add(x) ? x : null)); if (other) return other }
  const home = topic ?? scope.match(/^t\d\d/)?.[0]
  const lists: { units: Unit[]; repeat: boolean }[] = []
  // Primero con frases o palabras que no hayan salido y, si no quedan, otra pregunta sobre las del test
  const use = (...of: Unit[][]) => { for (const repeat of [false, true]) lists.push(...of.map((units) => ({ units, repeat }))) }
  // En Repaso, antes que nada algo más de lo pendiente
  if (review && first) use(unitsFromRefs(Object.values(getState().review).map((e) => e.ref).filter((r) => r.src === first.src)))
  if (first) use(...near(first, home, scope.startsWith('voc')))
  use(...(home ? [topicWords(home)] : []), wordsIn(acts))
  use(vocabUnits(VOCAB.filter((w) => w.src !== 'N4' && w.cat !== CASUAL_CAT)))
  const same = new Set<string>(a.refs.map((r) => r.id))
  const kinds = topic ? PLACEMENT_KINDS : undefined
  for (const { units, repeat } of lists) {
    const others = units.filter((u) => !same.has(idOf(u)))
    // Si llevaba ilustración, la nueva también, si se puede
    const made = (isIllustrated(a) && !plain ? drawOne(others, asked, () => (topic ? PLACEMENT_PICS : PIC_KINDS), [], !repeat) : null) ?? drawOne(others, asked, () => kinds, [], !repeat)
    if (made) return made
  }
  return null
}
