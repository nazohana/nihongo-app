import type { SongClip } from './types'
import { stopSpeaking } from './speech'

/**
 * El audio se descarga entero y se usa desde memoria: Safari pide los audios por trozos (Range)
 * y el service worker no puede servirle trozos desde la caché sin conexión.
 */
const urls = new Map<string, Promise<string>>()
export function songUrl(id: string) {
  let u = urls.get(id)
  if (!u) {
    u = fetch(`./${id.includes('/') ? id : `songs/${id}`}.m4a`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob() }).then((b) => URL.createObjectURL(b.type.startsWith('audio') ? b : new Blob([b], { type: 'audio/mp4' })))
    u.catch(() => urls.delete(id))
    urls.set(id, u)
  }
  return u
}

// Un único reproductor para todos los fragmentos: cuando ha sonado con un toque, Safari ya le deja sonar solo.
let player: HTMLAudioElement | null = null
let timer = 0
/** Cada llamada deja sin efecto las anteriores que aún estén cargando. */
let turn = 0

export function stopClip() {
  turn++
  clearInterval(timer)
  player?.pause()
}

/** Por qué segundo va el fragmento que suena; nulo si no suena ninguno */
export const clipTime = () => (player && !player.paused && !player.ended ? player.currentTime : null)

/** Canta un fragmento. Falla si no se puede cargar o si el navegador no deja sonar sin un toque. */
export async function playClip(clip: SongClip, rate = 1) {
  stopSpeaking(); stopClip()
  const mine = turn
  const el = (player ??= new Audio())
  const url = await songUrl(clip.song)
  if (mine !== turn) return
  if (el.src !== url) {
    el.src = url
    await new Promise<void>((ok, no) => { el.onloadedmetadata = () => ok(); el.onerror = () => no(new Error('audio')); el.load() })
    if (mine !== turn) return
  }
  el.playbackRate = rate
  el.currentTime = Math.max(0, clip.t[0] - .08)
  await el.play()
  if (mine !== turn) return
  timer = window.setInterval(() => { if (el.ended || el.currentTime >= clip.t[1] + .05) stopClip() }, 25)
}
