/**
 * Conversaciones de dos personas para escuchar, en forma de chat con notas de voz (components/TalkAct.tsx). El guion está en content/conversaciones.txt,
 * los audios los graba scripts/conversaciones.py y cada una lleva su ilustración (public/scenes/c-<id>.webp).
 * Unas veces la ilustración sale desde el principio, para situarse, y otras hay que deducir de lo que se oye cuál es, entre cuatro.
 */
import raw from '../../content/conversaciones.txt?raw'
import { TALK_AUDIO } from '../data/talkAudio'
import { TRAVEL } from '../data/topics/t00'
import { pickFresh, random, shuffle } from './random'
import type { Activity, Focus, SongClip, TalkOption, TalkStep } from './types'

type Who = 'A' | 'B'
export interface TalkLine { who: Who; jp: string; es: string }
interface Ask { /** Cuántas notas de voz se han oído al preguntar */ to: number; q: string; /** Se puede cambiar por «¿Qué está pasando?» */ scene: boolean; options: TalkOption[]; why: string }
export interface Talk { id: string; level: number; topics: string[]; title: string; /** Con cuáles se confunde su ilustración */ like: string[]; people: Record<Who, { name: string; voice: string }>; lines: TalkLine[]; asks: Ask[] }

/** Crédito obligatorio de cada voz */
export const VOICE: Record<string, string> = { f1: '四国めたん', f2: '波音リツ', m1: '玄野武宏', m2: '青山龍星' }
export const creditOf = (t: Talk) => Object.values(t.people).map((p) => `VOICEVOX:${VOICE[p.voice]}`).join(' y ')

function parse(): Talk[] {
  const out: Talk[] = []
  for (const line of raw.split('\n').map((l) => l.trim())) {
    if (!line || line.startsWith('//')) continue
    const t = out[out.length - 1], ask = t?.asks[t.asks.length - 1], rest = line.replace(/^(\?\??|[@=!-])\s*/, '')
    if (line[0] === '@') {
      const [id, level, topics, title, like] = rest.split('|').map((x) => x.trim())
      out.push({ id, level: +level, topics: topics.split(','), title, like: like ? like.split(',') : [], people: {} as Talk['people'], lines: [], asks: [] })
    } else if (/^[AB]\|/.test(line)) { const [who, name, voice] = line.split('|'); t.people[who as Who] = { name, voice } }
    else if (/^[AB]:/.test(line)) { const [jp, es] = line.slice(2).split(' | ').map((x) => x.trim()); t.lines.push({ who: line[0] as Who, jp, es }) }
    else if (line[0] === '?') t.asks.push({ to: t.lines.length, q: rest, scene: line.startsWith('??'), options: [], why: '' })
    else if (line[0] === '!') ask.why = rest
    else { const pic = rest.match(/^#(\S+)\s+(.*)$/); ask.options.push({ text: pic ? pic[2] : rest, ...(pic && { img: pic[1] }), correct: line[0] === '=' }) }
  }
  return out
}
let all: Talk[] | null = null
export const talks = () => (all ??= parse())
export const talkById = (id: string) => talks().find((t) => t.id === id)

export const scenePic = (t: Talk) => `c-${t.id}`
/** Notas de voz seguidas, de la `from` a la `to` (sin incluirla), dentro de su audio */
export function talkClip(t: Talk, from: number, to: number): SongClip { const at = TALK_AUDIO[t.id].t; return { song: `talks/${t.id}`, t: [at[from][0], at[to - 1][1]] } }
export const talkSound = (t: Talk, i: number) => { const { t: at, wave } = TALK_AUDIO[t.id]; return { from: at[i][0], to: at[i][1], wave: wave[i] } }

/** Otras tres ilustraciones que no valgan también para lo que se oye */
function others(me: Talk): Talk[] {
  const clash = (a: Talk, b: Talk) => a.like.includes(b.id) || b.like.includes(a.id)
  return shuffle(talks().filter((t) => t !== me && !clash(t, me))).slice(0, 3)
}

/** `guess`: hay que adivinar la situación. Si no, la ilustración sale desde el principio. */
export function talkAct(t: Talk, guess = random() < 0.5): Activity {
  const steps = t.asks.map(({ to, q, scene, options, why }): TalkStep => (guess && scene
    ? { to, q: '¿Qué está pasando?', options: shuffle([t, ...others(t)].map((x) => ({ text: x.title, img: scenePic(x), correct: x === t }))), why }
    : { to, q, options: shuffle(options), why }))
  const base = { kind: 'talk' as const, talk: t.id, steps, ...(!guess && { pic: scenePic(t) }), explanation: t.lines.map((l) => l.es).join(' '), refs: [{ src: 'text' as const, id: `charla:${t.id}` }] }
  return { ...base, label: 'Escucha la conversación y responde', alt: { ...base, read: true, label: 'Lee la conversación y responde' } }
}

/** Cuántas de las últimas no se repiten, mientras haya otras */
const KEEP = 12
const fresh = (tiers: Talk[][]) => { const t = pickFresh('talk', tiers, (x) => x.id, KEEP); return t ? talkAct(t) : null }
/** Una al azar: mejor de los temas del test y, si ya han salido, de cualquiera de los anteriores. Nunca de un tema más avanzado. */
export function talkFor(f: Focus): Activity | null {
  const topics = new Set(f.subs.map((s) => s.slice(0, 3))), known = talks().filter((t) => t.level <= f.top)
  // Para el N4, las del final del N5 antes que las primeras
  return fresh([known.filter((t) => t.topics.some((x) => topics.has(x))), f.top > 13 ? known.filter((t) => t.level > 8) : [], known])
}
/** Las situaciones de viaje, para Japonés de guerrilla */
export const travelTalk = () => fresh([talks().filter((t) => t.topics.includes(TRAVEL))])
/** Otra parecida que no esté en el test */
export function swapTalk(id: string, acts: Activity[], travel: boolean): Activity | null {
  const me = talkById(id), used = new Set(acts.flatMap((a) => (a.kind === 'talk' ? [a.talk] : [])))
  const free = talks().filter((t) => !used.has(t.id) && (travel ? t.topics.includes(TRAVEL) : t.level <= (me?.level ?? 1)))
  return fresh([free.filter((t) => t.topics.some((x) => me?.topics.includes(x))), free])
}
