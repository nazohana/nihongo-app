/**
 * El botón o gesto de atrás del dispositivo hace lo mismo que el ‹ o la ✕ de lo que se ve.
 * Cada pantalla interior o ventana abierta es un paso del historial (useBack). Al ir atrás se cierra la de más arriba; al cerrarla
 * con su botón, se quita su paso. Solo se sale de la app desde la portada de Temas.
 */
import { createContext, useContext, useLayoutEffect, useRef } from 'react'
import { flushSync } from 'react-dom'

/** De abajo arriba: pantallas de Temas, estar en otra pestaña, pantallas de esa pestaña y lo que se abre encima de todo. */
const ORDER = ['temas', 'pestaña', 'pagina', 'encima'] as const
/** `oculta`: pestaña que no se ve; sus pantallas esperan sin contar. Las de Temas cuentan siempre, porque atrás lleva a ellas. */
type Place = (typeof ORDER)[number] | 'oculta'
export const BackPlace = createContext<Place>('encima')

interface Layer { place: Place; steps: number; back: () => void }
/** Abiertas, de la primera a la última */
let layers: Layer[] = []
/** Pasos nuestros que hay por detrás en el historial */
let depth = 0
/** Se está volviendo atrás para quitar pasos que sobran */
let trimming = false
let timer: ReturnType<typeof setTimeout> | undefined
/** Margen antes de quitar pasos: a menudo, al cerrar una ventana se abre otra, que aprovecha el mismo */
const TRIM_MS = 250

const total = () => layers.reduce((n, l) => n + (l.place === 'oculta' ? 0 : l.steps), 0)
const top = () => {
  for (const place of [...ORDER].reverse()) { const l = layers.filter((x) => x.place === place).pop(); if (l) return l }
}
/**
 * Chrome se salta al ir atrás los pasos añadidos sin que se haya tocado la pantalla. Una ventana puede abrirse sola tras ir atrás
 * (los premios de un test) o no dejarse cerrar: con unos pasos de reserva, puestos al tocar, no se sale de la app al volver a ir atrás.
 */
const RESERVE = 3
const reserve = () => (top()?.place === 'encima' ? RESERVE : 0)

function sync() {
  if (trimming) return
  clearTimeout(timer)
  const need = total(), want = need + reserve()
  const upTo = navigator.userActivation?.isActive === false ? need : want
  while (depth < upTo) history.pushState({ back: ++depth }, '')
  if (depth > want) timer = setTimeout(() => {
    trimming = true
    history.go(total() + reserve() - depth)
  }, TRIM_MS)
}

function onPop() {
  const from = depth
  depth = history.state?.back ?? 0
  if (trimming) { trimming = false; return sync() }
  // Hacia delante no hay nada que abrir: sync vuelve a quitar esos pasos
  const goal = total() - Math.max(0, from - depth)
  for (let n = total(); n > goal && n > 0; n = total()) {
    flushSync(() => top()!.back())
    if (total() >= n) break // no se cierra, o ha salido otra en su lugar
  }
  sync()
}

/** Se llama una vez, al montar la app */
export function startBack() {
  depth = history.state?.back ?? 0 // si la app se ha recargado con algo abierto, sobran sus pasos
  history.scrollRestoration = 'manual'
  window.addEventListener('popstate', onPop)
  window.addEventListener('click', sync) // repone la reserva
  sync()
  return () => { clearTimeout(timer); window.removeEventListener('popstate', onPop); window.removeEventListener('click', sync) }
}

/**
 * Mientras `open`, ir atrás llama a `back`, que debe hacer lo mismo que el botón de volver o de cerrar.
 * Con un número, son varios pasos: cada `back` deshace uno. Si `back` no cierra nada, se sigue donde se estaba.
 */
export function useBack(open: boolean | number, back: () => void, at?: Place) {
  const around = useContext(BackPlace)
  const place = at ?? around, steps = Number(open)
  const layer = useRef<Layer>({ place, steps, back })
  useLayoutEffect(() => {
    const l = layer.current
    const changed = l.place !== place || l.steps !== steps
    Object.assign(l, { place, steps, back })
    if (changed) queueMicrotask(sync)
  })
  useLayoutEffect(() => {
    if (!steps) return
    const l = layer.current
    layers.push(l)
    queueMicrotask(sync)
    return () => { layers = layers.filter((x) => x !== l); queueMicrotask(sync) }
  }, [!steps])
}
