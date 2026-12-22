import { toKana } from './furigana'
import { getSettings } from './store'
import type { SpokenLine } from './types'

let voice: SpeechSynthesisVoice | null = null
function pickVoice() {
  if (!('speechSynthesis' in window)) return
  const vs = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').startsWith('ja'))
  voice = vs.find((v) => v.localService) || vs[0] || null
}
if ('speechSynthesis' in window) {
  pickVoice()
  speechSynthesis.onvoiceschanged = pickVoice
}

export function hasJapaneseVoice() {
  return !!voice
}

export function speak(text: string, rate?: number) {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(toKana(text).replace(/[〜~＿]/g, ''))
  u.lang = 'ja-JP'
  if (voice) u.voice = voice
  u.rate = rate ?? getSettings().speechRate
  speechSynthesis.speak(u)
}

const TONE = { n: 1, f: 1.25, m: 0.75 }

/** Lee un diálogo seguido, con un tono distinto para cada persona. */
export function speakLines(lines: SpokenLine[], rate?: number) {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  for (const l of lines) {
    const u = new SpeechSynthesisUtterance(toKana(l.t))
    u.lang = 'ja-JP'
    if (voice) u.voice = voice
    u.rate = rate ?? getSettings().speechRate
    u.pitch = TONE[l.v]
    speechSynthesis.speak(u)
  }
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}
