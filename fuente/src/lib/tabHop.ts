/** El icono de la pestaña que se elige salta: se aplasta un poco, sube estirado y girando a la derecha, flota y baja con un rebote mínimo. */
const UP = -5, TILT = 6
/** Lo que flota en el aire, y cuándo llega arriba y al suelo, en ms */
const FLOAT = 800, TOP = 300, DROP = TOP + FLOAT, LAND = DROP + 190, END = LAND + 330
const pose = (y: number, turn: number, x = 1, h = 1) => `translateY(${y}px) rotate(${turn}deg) scale(${x}, ${h})`
const FRAMES: [number, string, string?][] = [
  [0, pose(0, 0), 'ease-out'],
  [90, pose(1, 0, 1.07, .91), 'cubic-bezier(.2, .6, .35, 1)'],
  [200, pose(UP * .8, TILT * .75, .95, 1.07), 'ease-out'],
  [TOP, pose(UP, TILT), 'ease-in-out'],
  [TOP + FLOAT / 2, pose(UP - 1, TILT), 'ease-in-out'],
  [DROP, pose(UP, TILT), 'cubic-bezier(.5, 0, .9, .6)'],
  [LAND - 30, pose(UP * .15, TILT * .15, .97, 1.04), 'linear'],
  [LAND + 30, pose(.5, 0, 1.05, .94), 'ease-out'],
  [LAND + 150, pose(-1.5, 0, .99, 1.01), 'ease-in-out'],
  [END, pose(0, 0)],
]
let last: Animation | undefined
/** Pestañas cuyo icono ya ha saltado desde que se abrió la app o se volvió a ella. No se guarda: al abrirla otra vez vuelven a saltar */
const hopped = new Set<string>()
document.addEventListener('visibilitychange', () => { if (document.hidden) hopped.clear() })
export function firstTap(tab: string) {
  if (hopped.has(tab)) return false
  hopped.add(tab)
  return true
}
export function hopTab(art: HTMLElement | null) {
  last?.cancel()
  if (!art || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  last = art.animate(FRAMES.map(([at, transform, easing]) => ({ offset: at / END, transform, easing })), END)
}
