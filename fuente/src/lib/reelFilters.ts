/** Los filtros de «Libre», en los Reels: los chips de al lado de sus pestañas (components/ReelsTabs.tsx). Unos son un área entera (lib/skills.ts) y otros, palabras de unas categorías de Vocabulario con sus conjugaciones */
import { VOCAB } from '../data/vocab'
import { kindOf, type WordKind } from './conjugate'
import { grammarUnits, vocabUnits } from './engine'
import { first, knownLessons } from './pillTests'
import type { Pill } from './pill'
import { AREA_NAME, type Area } from './skills'
import { getState, isAudioOff } from './store'
import { hasPic } from './visual'

const AREA_CHIPS = ['palabra', 'kanji', 'gramatica', 'expresion', 'escucha', 'hira', 'kata', 'historia'] as const satisfies readonly Area[]
/** `lessons`: las de la Ruta que van de eso */
const WORDS = {
  verbos: { name: 'Verbos', cats: /^verbos/, conj: 'verb' },
  contadores: { name: 'Contadores', cats: /^contadores$/, lessons: ['t03s2', 't09s2'] },
  adjetivos: { name: 'Adjetivos', cats: /^adj/, conj: 'adjI' },
} satisfies Record<string, { name: string; cats: RegExp; conj?: WordKind; lessons?: string[] }>
type WordFilter = keyof typeof WORDS
export type ReelFilter = Area | WordFilter
const SHORT: Partial<Record<Area, string>> = { historia: 'Historia' }
const chip = (id: ReelFilter) => ({ id, name: id in WORDS ? WORDS[id as WordFilter].name : SHORT[id as Area] ?? AREA_NAME[id as Area] })
const ORDER: ReelFilter[] = ['palabra', 'verbos', 'contadores', 'kanji', 'adjetivos', ...AREA_CHIPS.slice(2)]
/** Los chips, en su orden. Sin sonido no hay nada que escuchar */
export const reelFilters = () => ORDER.filter((id) => id !== 'escucha' || !isAudioOff()).map(chip)

/** Una vez de cada tantas, aunque ya se hayan practicado unas categorías, sale de cualquiera de las del filtro */
const ANY = .35
/** Las palabras de un filtro: mejor de las categorías ya practicadas. Las del N4, solo con el N4 abierto */
function wordsOf(id: WordFilter) {
  const { unlocked, completed } = getState(), all = VOCAB.filter((w) => WORDS[id].cats.test(w.cat) && (w.src !== 'N4' || unlocked.N4))
  const mine = all.filter((w) => `voc-${w.cat}` in completed)
  return mine.length && Math.random() > ANY ? mine : all
}
/** Sus ejercicios, que se turnan (feedPill, en lib/pill.ts) */
export function wordKinds(id: WordFilter): Record<string, () => Pill | undefined> {
  const { name, conj, lessons } = WORDS[id] as { name: string; conj?: WordKind; lessons?: string[] }
  const word = (kinds: string[], ok: (w: (typeof VOCAB)[number]) => boolean = () => true) => () => first(vocabUnits(wordsOf(id).filter(ok)), kinds, name)
  return {
    significa: word(['jpToEs']), dice: word(['esToJp']), hueco: word(['gap']), dibujo: word(['picToWord', 'wordToPic'], hasPic),
    ...(!isAudioOff() && { oido: word(['listen']) }),
    ...(conj && { conjuga: () => first(knownLessons().flatMap((s) => grammarUnits([s])).filter((u) => u.src === 'conj' && kindOf(u.ref.base) === conj), ['build', 'form', 'name', 'base'], name) }),
    ...(lessons && { frase: () => first(grammarUnits(knownLessons().filter((s) => lessons.includes(s.id))).filter((u) => u.src === 'grammar' && !u.item.hide), ['blank', 'jpToEs', 'esToJp'], name) }),
  }
}
export const isWordFilter = (id: ReelFilter): id is WordFilter => id in WORDS
