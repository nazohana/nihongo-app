import { toKana } from './furigana'
import { getSettings } from './store'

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
