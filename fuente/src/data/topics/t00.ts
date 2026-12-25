/** Japonés de guerrilla: frases para viajar, antes del N5. Se edita en content/guerrilla.txt. */
import raw from '../../../content/guerrilla.txt?raw'
import type { GrammarItem, Subtopic, Topic } from '../../lib/types'

export const TRAVEL = 't00'

const cells = (line: string) => line.split('|').map((x) => x.trim())
const subtopics: (Subtopic & { desc: string })[] = []
for (const line of raw.split('\n')) {
  if (line.startsWith('//')) continue
  const sub = subtopics[subtopics.length - 1]
  const items = sub?.items
  if (line.startsWith('@sub ')) {
    const [title, desc] = cells(line.slice(5))
    subtopics.push({ id: `${TRAVEL}s${subtopics.length + 1}`, title, desc, theory: '', items: [] })
  } else if (line.startsWith('= ')) {
    const [jp, es, when, like] = cells(line.slice(2))
    items.push({ id: `g00${String(subtopics.length).padStart(2, '0')}${String(items.length + 1).padStart(2, '0')}`, jp, es, when, like })
  } else if (line.startsWith('b ')) {
    const item: GrammarItem = items[items.length - 1], [t, why] = cells(line.slice(2))
    ;(item.blank ??= []).push({ t, why })
  } else if (sub && !items.length) sub.theory += line + '\n'
}
for (const s of subtopics) s.theory += `\n## Las frases\n${s.items.map((it) => `> ${it.jp.replace(/[[\]]/g, '')} | ${it.es}`).join('\n')}`

export const TRAVEL_DESC: Record<string, string> = Object.fromEntries(subtopics.map((s) => [s.id, s.desc]))

export const t00: Topic = {
  id: TRAVEL,
  title: 'Japonés de guerrilla',
  jp: '旅{たび}の 日本語{にほんご}',
  intro: `Lo básico para viajar a Japón ¡y no morir en el intento! Aquí no hay gramática ni hace falta saber leer japonés: son frases hechas para pedir, preguntar y quedar bien.

- Toca cualquier frase para oírla y repítela en voz alta.
- Debajo del japonés siempre verás cómo se pronuncia.
- Los tests te ponen en situación: qué dirías en la tienda, en el tren o en un apuro.`,
  subtopics,
}
