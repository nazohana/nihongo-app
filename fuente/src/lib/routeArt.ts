/**
 * Dibujos de la pestaña «Ruta» (scripts/ruta.py) y en qué orden se piden, para que el mapa ya esté al entrar:
 * durante la portada, la parte del camino en la que se está con sus cartas; al entrar en la Ruta, el resto, de lo más cercano a lo más lejano.
 */
import { ART_FIT } from '../data/artFit'
import { ZONES, type Zone } from '../data/route'
import { topicsOf } from '../data/topics'
import { omamoriImg } from '../components/LevelPath'
import { weekOf } from './badges'
import { visibleTopics } from './modules'
import { currentTopic, stepNow, stepsOf, toriiIn, type Step } from './route'
import { getState } from './store'
import { hasTorii, toriiImg } from './torii'

/** Trozos de cada mapa, de arriba abajo, y las filas que cada uno repite del siguiente */
export const TILES = 3
const LAP = 4
export const tileOf = (zone: string, k: number) => `./ruta/${zone}-${k + 1}.webp`
/** Lo que sigue a cada dibujo por los lados, en pantallas más anchas que el mapa (scripts/lados_ruta.py) */
export const sideOf = (name: string, side: 'izq' | 'der') => `./ruta/${name}-${side}.webp`
/** Sitio de un trozo dentro de su mapa, en % */
export const tileBox = (k: number, { tall }: Zone) => ({ top: `${(k / TILES) * 100}%`, height: `${(1 / TILES + (k < TILES - 1 ? LAP / tall : 0)) * 100}%` })
export const artOf = (s: Step) => (s.kind === 'torii' ? toriiImg(s.id) : s.kind === 'test' ? './ruta/a-castillo.webp' : `./ruta/c-${s.kind === 'vocab' ? s.topic.id : s.id}.webp`)
/** Lo que mide su dibujo y cuánto se mueve para caber entero en el círculo (--s, --x y --y, en route.css) */
export const fitOf = (s: Step) => { const [size, x, y] = ART_FIT[artOf(s).slice(7, -5)] ?? [70, 0, 0]; return { '--s': `${size}%`, '--x': `${x}%`, '--y': `${y}%` } }

/** En un teléfono no se piden nunca los dibujos de los lados, que son para tablet y ordenador: tampoco tumbado */
export const isPhone = () => Math.min(screen.width, screen.height) <= 620
/** Los que un teléfono tuviera guardados de antes para usar la app sin conexión (public/sw.js) */
async function dropSides() {
  if (!isPhone() || !('caches' in window)) return
  for (const name of await caches.keys()) {
    const kept = await caches.open(name)
    for (const q of await kept.keys()) if (/\/ruta\/[a-z]+-(izq|der)\.webp$/.test(q.url)) await kept.delete(q)
  }
}

/** Lo ya pedido; se guarda para que el navegador no lo suelte */
const asked = new Map<string, Promise<unknown>>()
const load = (src: string, now?: boolean) => {
  if (!asked.has(src)) {
    const img = new Image()
    // Lo que se va a ver pasa por delante de los dibujos de Home que quedan más abajo
    if (now) img.fetchPriority = 'high'
    img.src = src
    // Si falla, se podrá volver a pedir
    asked.set(src, img.decode().catch(() => asked.delete(src)))
  }
  return asked.get(src)!
}
async function loadAll(list: string[], atOnce: number, now?: boolean) {
  const todo = [...list]
  await Promise.all(Array.from({ length: atOnce }, async () => { for (let f; (f = todo.shift()); ) await load(f, now) }))
}

/** Lo que se ve de una vez en una pantalla de móvil, en zonas */
const VIEW = .7
const common = () => [omamoriImg('azul', weekOf()), './shop/lazo.webp', ...['t-vocab', 't-grammar', 't-test', 'pie', 'nubes', 'cima', 'estaciones', 'nieve'].map((n) => `./ruta/${n}.webp`)]

/** Los trozos y las cartas de todas las zonas abiertas, desde donde se está: primero lo que se ve, y ahí antes el suelo que las cartas */
function byDistance() {
  const s = getState(), open = visibleTopics(s, 'N5'), now = currentTopic(s) ?? open[open.length - 1]
  /** Altura aproximada de un punto, en zonas desde el principio del camino, que está abajo */
  const at = (z: number, k: number, n: number) => z + (k + 1) / n
  const zones = open.map((topic) => { const zone = ZONES.find((z) => z.topic === topic.id)!; return { zone, steps: stepsOf(topic, zone) } })
  const i = open.indexOf(now), { steps } = zones[i], next = stepNow(s)
  const here = at(i, next ? steps.findIndex((x) => x.id === next.id) : 0, steps.length)
  const tiles = zones.flatMap(({ zone }, z) => Array.from({ length: TILES }, (_, k) => ({ src: tileOf(zone.id, k), at: z + 1 - (k + .5) / TILES })))
  // De la que viene detrás de la última abierta asoma lo de abajo
  const above = topicsOf('N5')[topicsOf('N5').indexOf(open[open.length - 1]) + 1], lands = zones.map(({ zone }) => zone)
  if (above) { const zone = ZONES.find((z) => z.topic === above.id)!; lands.push(zone); tiles.push({ src: tileOf(zone.id, TILES - 1), at: zones.length + .2 }) }
  if (innerWidth > 620 && !isPhone()) lands.forEach((zone, z) => (['izq', 'der'] as const).forEach((side) => tiles.push({ src: sideOf(zone.id, side), at: z + (z < zones.length ? .5 : .2) })))
  const cards = zones.flatMap(({ zone, steps }, z) => [...steps.map((x, k) => ({ src: artOf(x), at: at(z, k, steps.length) })), { src: `./ruta/a-${zone.animal}.webp`, at: z + 1 - zone.spot[1] / zone.tall }, ...(hasTorii(open[z]) ? [{ src: artOf(toriiIn(open[z])), at: z + 1 - zone.torii[1] / zone.tall }] : [])])
  const sort = (l: typeof tiles) => l.map((x) => ({ src: x.src, far: Math.abs(x.at - here) })).sort((a, b) => a.far - b.far)
  const near = (l: ReturnType<typeof sort>) => l.filter((x) => x.far < VIEW).map((x) => x.src)
  return { first: [...near(sort(tiles)), ...common(), ...near(sort(cards))], all: sort([...tiles, ...cards]).map((x) => x.src) }
}

/** Durante la portada */
export const loadHere = () => { void loadAll(byDistance().first, 6, true) }
/** Al entrar en la Ruta */
export const loadRest = () => { void dropSides(); const { first, all } = byDistance(); void loadAll([...first, ...all], 4) }
