/**
 * Avisos sobre preguntas de los tests: bien respondidas y dadas por mal, que no se entienden o que están mal (components/Report.tsx).
 * Se guardan en este dispositivo hasta que se pueden mandar a `reportes`, en Firestore, para lo que hace falta una cuenta y conexión.
 * De ahí los pasa scripts/avisos.gs a un documento de Google Docs y los borra. No llevan nada de quién los manda.
 */
import { doc, setDoc, type Firestore } from 'firebase/firestore/lite'
import type { Result } from '../components/Quiz'
import { fillBlank, toPlain } from './furigana'
import { refKey } from './store'
import { mangaById } from './mangas'
import { talkById } from './talks'
import type { Activity } from './types'

export type ReportKind = 'correcta' | 'entender' | 'mal'
/** Los límites de texto son los de firestore.rules */
interface Report { id: string; tipo: ReportKind; /** La pregunta, como titular */ pregunta: string; /** Una cosa por línea */ detalle: string; at: number }
const TITLE_MAX = 300, DETAIL_MAX = 3000

const KEY = 'nihongo-reportes-1'
const MAX = 100
const load = (): Report[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] } }
let queue = load()
function save(next: Report[]) {
  queue = next
  try { localStorage.setItem(KEY, JSON.stringify(queue)) } catch { /* sin espacio: se manda si no se cierra la app */ }
}

const clip = (s: string, max: number) => (s.length > max ? s.slice(0, max - 1) + '…' : s)
const flat = (s: string) => toPlain(s).replace(/\s*\n\s*/g, ' ').trim()
const gap = (s: string) => flat(fillBlank(s, '＿＿'))

/** Lo que se pregunta, en una línea */
function titleOf(a: Activity): string {
  const label = flat(a.label)
  if (a.kind === 'pairs') return `${label}: ${a.pairs.map((p) => flat(p.left)).join(' · ')}`
  if (a.kind === 'match') return `${label}: ${a.items.map((x) => flat(x.answer)).join(' · ')}`
  if (a.kind === 'song') return `${label}: ${flat(a.song.title)} · ${flat(a.find.shown)}`
  if (a.kind === 'talk') return `${label}: ${talkById(a.talk)?.title ?? a.talk}`
  if (a.kind === 'manga') return `${label}: ${mangaById(a.manga)?.title ?? a.manga}`
  if (a.kind === 'comic') return label
  return a.prompt ? `${label}: ${gap(a.prompt)}` : label
}
/** Lo que hace falta para revisarla sin buscarla en la app */
function detailOf(a: Activity, r: Result, test: string): string {
  const lines: [string, string | undefined][] = [['Test', test]]
  if (a.kind === 'choice') lines.push(
    ['Contexto', a.context ?? a.hint],
    ['Opciones', a.options.map((o) => flat(o.text)).join(' / ')],
    ['Se respondió', r.pick === undefined ? undefined : flat(a.options[r.pick].text)],
    ['La app da por buena', a.options.filter((o) => o.correct).map((o) => flat(o.text)).join(' / ')],
  )
  else if (a.kind === 'write') lines.push(['Contexto', a.context], ['Se respondió', r.val], ['La app da por buena', [a.shown, ...a.answers].map(flat).filter((x, i, l) => l.indexOf(x) === i).join(' / ')])
  else if (a.kind === 'order') lines.push(['Se respondió', r.val && flat(r.val)], ['La app da por buena', flat(a.chunks.join(' '))])
  else if (a.kind === 'pairs') lines.push(['Parejas', a.pairs.map((p) => `${flat(p.left)} = ${flat(p.right)}`).join(' / ')])
  else if (a.kind === 'match') lines.push(['Se respondió', r.order?.map(flat).join(' / ')], ['La app da por buena', a.items.map((x) => flat(x.answer)).join(' / ')])
  else if (a.kind === 'sequence') lines.push(['Se respondió', r.order?.join(' / ')], ['La app da por buena', a.steps.join(' / ')])
  else if (a.kind === 'game') lines.push(['Se respondió', r.order?.join(' / ')], ['La app da por buena', JSON.stringify('goal' in a.play ? a.play.goal : '')])
  else if (a.kind === 'talk' || a.kind === 'manga' || a.kind === 'comic') lines.push(
    a.kind === 'talk' ? ['Conversación', talkById(a.talk)?.lines.map((l) => flat(l.jp)).join(' / ')] : a.kind === 'manga' ? ['Manga', a.manga] : ['Historieta', a.story],
    ...a.steps.flatMap((s, i): [string, string][] => { const o = s.options[+(r.order?.[i] ?? -1)]; return !o || o.correct ? [] : [[flat(s.q), `se respondió «${flat(o.text)}»; la app da por buena «${flat(s.options.find((x) => x.correct)!.text)}»`]] }),
  )
  const images = a.kind === 'choice' || a.kind === 'write' || a.kind === 'order' || a.kind === 'comic' ? a.images : undefined
  lines.push(['Ilustraciones', images?.join(', ')], ['Explicación de la app', flat(a.explanation)], ['Referencia', a.refs.map(refKey).join(', ')])
  return lines.flatMap(([k, v]) => (v ? [`${k}: ${v}`] : [])).join('\n')
}

export function addReport(tipo: ReportKind, a: Activity, r: Result, test: string) {
  const at = Date.now(), id = `${at.toString(36)}-${Math.random().toString(36).slice(2, 12)}`
  save([...queue, { id, tipo, pregunta: clip(titleOf(a), TITLE_MAX), detalle: clip(detailOf(a, r, test), DETAIL_MAX), at }].slice(-MAX))
}

let sending = false
/** Manda los que esperan, de uno en uno. Lo que falle se queda para la próxima. */
export async function sendReports(db: Firestore) {
  if (sending) return
  sending = true
  try {
    while (queue.length) {
      const { id, ...data } = queue[0]
      await setDoc(doc(db, 'reportes', id), data)
      save(queue.filter((x) => x.id !== id))
    }
  } catch { /* sin conexión, o las reglas aún no están publicadas */ } finally { sending = false }
}
