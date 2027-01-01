import { useSyncExternalStore } from 'react'

/** Qué está sonando: el texto, las frases o el fragmento que se ha pedido. Nulo si nada. Lo avisan speech.ts y songAudio.ts; con ello el botón de escuchar sigue hundido hasta que acaba (Listen.tsx) */
let now: unknown = null
const listeners = new Set<() => void>()
const set = (what: unknown) => { if (now !== what) { now = what; listeners.forEach((l) => l()) } }
export const soundOn = (what: unknown) => set(what)
/** Solo si sigue siendo ese: lo que acaba tarde no apaga lo que ya ha empezado */
export const soundOff = (what: unknown) => { if (now === what) set(null) }
export const useSounding = (...what: unknown[]) => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => now !== null && what.includes(now))
