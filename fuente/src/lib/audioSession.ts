import { isIos } from './install'

/*
 * En iPhone y iPad, el modo silencio calla la voz del sistema y Web Audio, pero no los <audio>.
 * Con la sesión en «playback» (WebKit 237322) y un <audio> mudo que haya sonado, suenan los tres. A cambio, se para la música de otras apps.
 */
let blank: HTMLAudioElement | null = null

/** 0,05 s de silencio en WAV: 8 kHz, mono, 8 bits */
function blankUrl() {
  const n = 400, v = new DataView(new ArrayBuffer(44 + n))
  const text = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)))
  text(0, 'RIFF'); v.setUint32(4, 36 + n, true); text(8, 'WAVEfmt '); v.setUint32(16, 16, true)
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true)
  v.setUint16(32, 1, true); v.setUint16(34, 8, true); text(36, 'data'); v.setUint32(40, n, true)
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128)
  return URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }))
}

/** Prepara el iPhone o el iPad para que se oiga lo siguiente. La primera vez tiene que ser dentro de un toque; después vale en cualquier momento. */
export function wakeAudio() {
  if (!isIos()) return
  const session = (navigator as { audioSession?: { type: string } }).audioSession
  try { if (session && session.type !== 'playback') session.type = 'playback' } catch { /* Safari antiguo: queda el <audio> */ }
  blank ??= new Audio(blankUrl())
  blank.play().catch(() => {})
}
