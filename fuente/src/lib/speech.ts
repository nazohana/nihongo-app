import { useSyncExternalStore } from 'react'
import { gapParts, toKana } from './furigana'
import { wakeAudio } from './audioSession'
import { isIos } from './install'
import { getSettings } from './store'
import { soundOff, soundOn } from './sounding'
import type { SpokenLine } from './types'

const synth: SpeechSynthesis | undefined = 'speechSynthesis' in window ? window.speechSynthesis : undefined

/** Voces sintéticas antiguas de Apple (Eloquence): son las que suenan a robot, y a veces las únicas japonesas que Safari enseña (WebKit 250665) */
const isRobotic = (v: SpeechSynthesisVoice) => /eloquence/i.test(v.voiceURI) || /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/.test(v.name)
const isBetter = (v: SpeechSynthesisVoice) => /enhanced|premium/i.test(v.voiceURI + v.name)

let hasJapanese = false
/** La voz que se pide. Con null la elige el sistema según el idioma. */
let voice: SpeechSynthesisVoice | null = null
function pickVoice() {
  const all = synth?.getVoices().filter((v) => v.lang.replace('_', '-').startsWith('ja')) ?? []
  hasJapanese = all.length > 0
  const vs = all.filter((v) => !isRobotic(v))
  voice = vs.find(isBetter) || null
  // Safari no enseña a las webs las voces descargadas (WebKit 290497), pero sin pedirle ninguna usa la que el sistema tenga para el japonés, que es la de Ajustes.
  const safari = isIos() || all.some((v) => v.voiceURI.startsWith('com.apple.'))
  if (!voice && !safari) voice = vs.find((v) => v.localService) || vs[0] || null
}
if (synth) {
  pickVoice()
  synth.onvoiceschanged = pickVoice
}

export function hasJapaneseVoice() {
  return hasJapanese
}

/** La voz no ha llegado a arrancar ni al reintentarlo. (El modo silencio no se puede detectar: ahí sí «arranca».) */
let failed = false
const listeners = new Set<() => void>()
function setFailed(v: boolean) {
  if (failed === v) return
  failed = v
  listeners.forEach((l) => l())
}
export function useSpeechFailed() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => failed)
}

/** Pausa tras cancel(): en Safari, su aviso llega tarde y da por terminada la frase siguiente (WebKit 191745 y 238189). */
const AFTER_CANCEL = 120
/** Si en este tiempo la voz no ha empezado, se da por atascada. */
const START_LIMIT = 2500

type Piece = { text: string; pitch: number }
/** Silencio que se deja donde va la palabra que falta */
const GAP = 700
/** Se guardan mientras suenan: Safari puede descartar las frases en cola si nadie las referencia (WebKit 241678). */
let current: SpeechSynthesisUtterance[] = []
let timer = 0
/** Lo que se está diciendo (sounding.ts) y cuándo se da por acabado si el navegador no avisa, que a veces pasa */
let saying: unknown = null
let limit = 0
function hush() { clearTimeout(limit); soundOff(saying) }

function reset() {
  clearTimeout(timer)
  hush()
  current = []
  synth?.cancel()
}

/** next: lo que se lee después, tras una pausa. Se encadena en vez de ponerlo en la cola, que lo diría todo seguido. */
function start(pieces: Piece[], rate: number, retry: boolean, next?: Piece[]) {
  if (!synth) return
  if (!hasJapanese) pickVoice()
  wakeAudio()
  if (synth.paused) synth.resume()
  const mine = pieces.map(({ text, pitch }) => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'ja-JP'
    // Al reintentar se deja que el sistema elija la voz, por si la de la lista no está descargada.
    if (voice && !retry) u.voice = voice
    u.rate = rate
    u.pitch = pitch
    return u
  })
  current = mine
  mine[0].onstart = () => { if (current === mine) { clearTimeout(timer); setFailed(false) } }
  // Sin ningún toque todavía, Safari no deja hablar: no es un fallo, y reintentarlo no sirve
  mine[0].onerror = (e) => { if (current === mine && e.error === 'not-allowed') { clearTimeout(timer); hush(); current = [] } }
  mine[mine.length - 1].onend = () => {
    if (current !== mine) return
    if (!next) { hush(); current = []; return }
    clearTimeout(timer)
    timer = window.setTimeout(() => start(next, rate, false), GAP)
  }
  timer = window.setTimeout(() => {
    reset()
    if (retry) { setFailed(true); return }
    sound(pieces, rate, next)
    timer = window.setTimeout(() => start(pieces, rate, true, next), AFTER_CANCEL)
  }, START_LIMIT)
  mine.forEach((u) => synth.speak(u))
}

/** Avisa de que esto suena. El tope: lo más lento que se puede leer, con margen para arrancar */
function sound(pieces: Piece[], rate: number, next: Piece[] = []) {
  soundOn(saying)
  clearTimeout(limit)
  limit = window.setTimeout(hush, START_LIMIT * 2 + [...pieces, ...next].reduce((n, p) => n + p.text.length, 0) * 400 / rate)
}

/** Velocidades que se pueden elegir en Perfil */
export const RATES = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2]
/** Nivel, desde 1, de una velocidad. Las guardadas de antes que caen entre dos (0,85) pasan a la más cercana, que es la que suena y la que se ve */
export const rateLevel = (r: number) => RATES.reduce((best, v, i) => (Math.abs(v - r) <= Math.abs(RATES[best] - r) + 1e-9 ? i : best), 0) + 1

function say(what: unknown, pieces: Piece[], rate = RATES[rateLevel(getSettings().speechRate) - 1], next?: Piece[]) {
  if (!synth || !pieces.length) return
  const busy = current.length > 0 || synth.speaking || synth.pending
  clearTimeout(timer)
  // Sin nada sonando se habla en el acto: Safari exige que la primera vez sea dentro del toque.
  if (!busy) { hush(); saying = what; sound(pieces, rate, next); start(pieces, rate, false, next); return }
  reset()
  saying = what
  sound(pieces, rate, next)
  timer = window.setTimeout(() => start(pieces, rate, false, next), AFTER_CANCEL)
}

export function speak(text: string, rate?: number) {
  say(text, [{ text: toKana(text).replace(/[〜~＿]/g, ''), pitch: 1 }], rate)
}

/** Lee una frase con hueco («冷たい[水]が 飲みたいです») sin decir la palabra que falta, que es la respuesta: en su lugar hay una pausa. */
export function speakGap(text: string, rate?: number) {
  const [first, second] = gapParts(text).map((t) => [{ text: t, pitch: 1 }])
  if (first) say(text, first, rate, second)
}

const TONE = { n: 1, f: 1.25, m: 0.75 }

/** Lee un diálogo seguido, con un tono distinto para cada persona. */
export function speakLines(lines: SpokenLine[], rate?: number) {
  say(lines, lines.map((l) => ({ text: toKana(l.t), pitch: TONE[l.v] })), rate)
}

export function stopSpeaking() {
  reset()
}

// Al salir de la app a mitad de una frase, la voz de Safari puede quedarse atascada: se corta antes.
document.addEventListener('visibilitychange', () => { if (document.hidden) reset() })

/** Safari pide que la primera frase se diga dentro de un toque. Con el primero se dice una sin volumen, y así las que se leen solas (reels, escucha) ya suenan. */
function unlockVoice() {
  document.removeEventListener('click', unlockVoice)
  if (!synth || current.length || synth.speaking || synth.pending) return
  const u = new SpeechSynthesisUtterance('あ')
  u.lang = 'ja-JP'
  u.volume = 0
  u.rate = 2
  synth.speak(u)
}
if (synth && isIos()) document.addEventListener('click', unlockVoice)
