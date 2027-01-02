/**
 * La ruta 0: los dos alfabetos, antes de las rutas del N5. Primero el hiragana, en Uji, y luego el katakana, en Nagasaki (sus mapas, en data/route.ts).
 * No son temas de ningún nivel: no están en TOPICS ni cuentan para los niveles, los omamoris, los torii ni las pruebas de nivel. Qué letras lleva cada lección, en `kana`.
 */
import type { Subtopic, Topic } from '../lib/types'
import { KANA } from './kana'
import { topicsOf } from './topics'

const of = (group: string, from = 0, to = 99) => KANA.filter((k) => k.group === group).slice(from, to).map((k) => k.k)
/** Cómo se parte cada alfabeto: cinco filas de cinco, y otras cinco; lo que queda del básico; las marcas y las combinadas */
const lessons = (topic: string, hira: boolean): Subtopic[] => {
  const g = hira ? 'hira' : 'kata', [a, ko, sa, to, na, ho, ma, n] = hira ? 'あこさとなほまん' : 'アコサトナホマン'
  const sub = (i: number, title: string, kana: string[]): Subtopic => ({ id: `${topic}s${i}`, title, theory: '', items: [], kana })
  return [
    sub(1, `De ${a} a ${ko}`, of(`${g}-basico`, 0, 10)), sub(2, `De ${sa} a ${to}`, of(`${g}-basico`, 10, 20)), sub(3, `De ${na} a ${ho}`, of(`${g}-basico`, 20, 30)), sub(4, `De ${ma} a ${n}`, of(`${g}-basico`, 30)),
    sub(5, hira ? 'Con dos rayitas o un círculo: が, ぱ…' : 'Con dos rayitas o un círculo: ガ, パ…', of(`${g}-dakuten`)),
    sub(6, hira ? 'Dos letras en una: きゃ, しゅ…' : 'Dos letras en una: キャ, ファ…', [...of(`${g}-combinado`), ...of(`${g}-extranjero`)]),
  ]
}

export const KANA_TOPICS: Topic[] = [
  { id: 'k01', title: 'Hiragana', jp: 'ひらがな', level: 'kana', subtopics: lessons('k01', true),
    intro: 'El hiragana es el primer alfabeto que se aprende en Japón. Cada letra es una sílaba: か se lee «ka» y siempre suena igual.\n\nCon él se escriben las palabras japonesas y la gramática, y también la lectura de los kanji. Aprende unas pocas letras en cada lección y, al final, haz el test. Si ya lo sabes, ve directamente al test.' },
  { id: 'k02', title: 'Katakana', jp: 'カタカナ', level: 'kana', subtopics: lessons('k02', false),
    intro: 'El katakana tiene los mismos sonidos que el hiragana, con otra forma más recta: か y カ se leen «ka».\n\nSe usa para las palabras que vienen de otros idiomas, como ケーキ (tarta), y para los nombres extranjeros, seguramente también el tuyo. La raya ー alarga la vocal de antes. Si ya lo sabes, ve directamente al test.' },
]
/** Todas las rutas del mapa, en orden: la 0 y las del N5 */
export const ROUTE_TOPICS: Topic[] = [...KANA_TOPICS, ...topicsOf('N5')]
/** El número de su barra: los dos alfabetos son la ruta 0 */
export const routeNo = (t: Topic) => (t.level === 'kana' ? 0 : topicsOf('N5').indexOf(t) + 1)

const script = (topic: string) => KANA_TOPICS.find((t) => t.id === topic)
/** Las letras de una lección o, en el test de un alfabeto, todas */
export const kanaOf = (id: string): string[] => { const t = script(id.slice(0, 3)), subs = t?.subtopics ?? []; return (id === t?.id ? subs : subs.filter((s) => s.id === id)).flatMap((s) => s.kana!) }
/** Las que ya se han visto al llegar a esa lección: las suyas y las de las anteriores. En el katakana, también todo el hiragana. «っ», que dobla la letra que sigue, llega con las marcas */
export function knownAt(id: string): Set<string> {
  const topic = id.slice(0, 3), n = id === topic ? 99 : +id.slice(4), subs = KANA_TOPICS.flatMap((t) => (t.id < topic ? t.subtopics : t.id === topic ? t.subtopics.slice(0, n) : []))
  return new Set([...subs.flatMap((s) => s.kana!), ...(topic === 'k01' ? (n >= 5 ? ['っ'] : []) : n >= 5 ? ['っ', 'ッ'] : ['っ'])])
}
/** Los grupos de la sección Alfabetos que practican lo mismo: con ellos completados, la lección ya está hecha */
const GROUPS = (g: string) => [`${g}-basico`, `${g}-basico`, `${g}-basico`, `${g}-basico`, `${g}-dakuten`, `${g}-combinado`]
export const groupsOf = (id: string): string[] => { const g = id.startsWith('k01') ? 'hira' : 'kata', own = GROUPS(g)[+id.slice(4) - 1]; return id.length === 3 ? [...new Set(GROUPS(g)), ...(g === 'kata' ? ['kata-extranjero'] : [])] : own === 'kata-combinado' ? [own, 'kata-extranjero'] : [own] }
/** Los que quedan completados al aprobar: los que se han practicado enteros */
export const completesOf = (id: string): string[] => [id, ...(/^k\d\ds[1-4]$/.test(id) ? [] : groupsOf(id))]
