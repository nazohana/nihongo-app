import type { SongClip } from './types'
import { rateLevel, RATES, stopSpeaking } from './speech'
import { getSettings } from './store'
import { soundOff, soundOn } from './sounding'

/** Los diálogos están grabados para la velocidad con la que empieza la app (0,9); si se cambia en Perfil, cambian con ella */
export const recordedRate = (slow: boolean) => (RATES[rateLevel(getSettings().speechRate) - 1] / .9) * (slow ? .75 : 1)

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
/** Lo que suena (sounding.ts) */
let playing: unknown = null

export function stopClip() {
  turn++
  clearInterval(timer)
  player?.pause()
  soundOff(playing)
}

/** Por qué segundo va el fragmento que suena; nulo si no suena ninguno */
export const clipTime = () => (player && !player.paused && !player.ended ? player.currentTime : null)

/** Canta un fragmento. Falla si no se puede cargar o si el navegador no deja sonar sin un toque. */
export const playClip = (clip: SongClip, rate = 1) => playParts(clip.song, [clip.t], rate, clip)

/** Silencio que se deja tras una parte antes de saltar a otra que no la sigue; el audio lo lleva (GAP, en scripts/voces_jlpt.py) */
const PAUSE = .38
/** Varias partes de un audio, en cualquier orden. Falla igual que playClip. */
export async function playParts(song: string, parts: number[][], rate = 1, what: unknown = song) {
  stopSpeaking(); stopClip()
  const mine = turn
  // Desde el toque, aunque aún se esté descargando
  soundOn(playing = what)
  try { await run(song, parts, rate, mine) } catch (e) { if (mine === turn) soundOff(what); throw e }
}
async function run(song: string, parts: number[][], rate: number, mine: number) {
  const el = (player ??= new Audio())
  const url = await songUrl(song)
  if (mine !== turn) return
  if (el.src !== url) {
    el.src = url
    await new Promise<void>((ok, no) => { el.onloadedmetadata = () => ok(); el.onerror = () => no(new Error('audio')); el.load() })
    if (mine !== turn) return
  }
  el.playbackRate = rate
  el.currentTime = Math.max(0, parts[0][0] - .08)
  await el.play()
  if (mine !== turn) return
  let i = 0
  timer = window.setInterval(() => {
    // Lo ha parado el sistema: una llamada, otra app…
    if (el.paused) soundOff(playing)
    const end = parts[i][1], next = parts[i + 1]
    if (!next) { if (el.ended || el.currentTime >= end + .05) stopClip(); return }
    if (el.currentTime < end + PAUSE) return
    i++
    // La que va justo detrás suena sin cortes; a las demás se salta
    if (Math.abs(next[0] - end) > 1 || next[0] < end) el.currentTime = next[0] - .05
  }, 25)
}
