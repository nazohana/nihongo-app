/**
 * Vocabulario de cada tema y palabras añadidas (content/vocab_temas.txt), sacadas de las listas
 * de las lecciones 1 a 25 de Minna no Nihongo y, para los temas N4, del vocabulario N4 habitual.
 */
import raw from '../../content/vocab_temas.txt?raw'
import type { VocabWord } from '../lib/types'
import { BASE_VOCAB } from './vocabBase'
import { CASUAL } from './casual'
import { toKana, toPlain } from '../lib/reading'

const key = (jp: string) => toPlain(jp).replace(/\s/g, '')

/** Grupo de los verbos de la lista original (el resto lo lleva en su línea). */
const BASE_GROUPS: Record<string, string> = {
  起きます: '2', 寝ます: '2', 働きます: '1', 勉強します: '3', 休みます: '1', 行きます: '1', 来ます: '3', 帰ります: '1', 食べます: '2', 飲みます: '1', 見ます: '2', 聞きます: '1',
  読みます: '1', 書きます: '1', 買います: '1', します: '3', 会います: '1', あげます: '2', もらいます: '1', 教えます: '2', 習います: '1', わかります: '1-', あります: '1-', います: '2-', 待ちます: '1',
  話します: '1', 住みます: '1', 知ります: '1',
}
function withGroup(w: VocabWord, g?: string): VocabWord {
  const n = g ? parseInt(g) : 0
  return n ? { ...w, g: n as 1 | 2 | 3, limited: g!.endsWith('-') } : w
}

export const VOCAB: VocabWord[] = BASE_VOCAB.map((w) => (w.cat === 'verbos' ? withGroup(w, BASE_GROUPS[key(w.jp)]) : w))
const byKey = new Map<string, VocabWord>()
for (const w of VOCAB) if (!byKey.has(key(w.jp))) byKey.set(key(w.jp), w)

/** Palabras de cada tema (t01, t02…), en orden de la lección. */
export const TOPIC_WORDS: Record<string, VocabWord[]> = {}
{
  const pending: [string, string, number][] = []
  let topic = ''
  for (const line of raw.split('\n')) {
    if (!line.trim() || line.startsWith('//')) continue
    if (line.startsWith('@')) TOPIC_WORDS[(topic = line.slice(1).trim())] = []
    else if (line.startsWith('+')) line.slice(1).trim().split(/\s+/).forEach((k) => pending.push([topic, k, 0]))
    else {
      const [cat, jp, es, src, g] = line.split('|').map((x) => x.trim())
      const w = withGroup({ id: `${cat}-${key(jp)}`, jp, es, cat, src }, g)
      // Misma escritura y otra lectura: 開{あ}きます / 開{ひら}きます
      if (VOCAB.some((v) => v.id === w.id && v.jp !== jp)) w.id += '-' + toKana(jp).replace(/\s/g, '')
      if (VOCAB.some((v) => v.id === w.id)) throw new Error(`vocab_temas.txt: palabra repetida ${w.id}`)
      VOCAB.push(w)
      if (!byKey.has(key(jp))) byKey.set(key(jp), w)
      TOPIC_WORDS[topic].push(w)
    }
  }
  for (const [t, k] of pending.reverse()) {
    const w = byKey.get(k)
    if (!w) throw new Error(`vocab_temas.txt: «${k}» (${t}) no existe`)
    if (!TOPIC_WORDS[t].includes(w)) TOPIC_WORDS[t].unshift(w)
  }
}
// Las coloquiales, las últimas: no son de ningún tema
for (const { word } of CASUAL) {
  if (byKey.has(key(word.jp))) throw new Error(`coloquial.txt: «${word.jp}» ya está en el vocabulario`)
  VOCAB.push(word)
}
