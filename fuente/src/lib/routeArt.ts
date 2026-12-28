/**
 * Dibujos de la pestaña «Ruta» (scripts/ruta.py) y en qué orden se piden, para que el mapa ya esté al entrar:
 * durante la portada, la parte del camino en la que se está con sus cartas; al entrar en la Ruta, el resto, de lo más cercano a lo más lejano.
 */
import { FROM, stepOf, toOf, ZONES, type Zone } from '../data/route'
import { visibleTopics } from './modules'
import { currentTopic, stepNow, stepsOf, toriiAfter, type Step } from './route'
import { getState } from './store'
import { toriiNo } from './torii'

/** Trozos de cada mapa, de arriba abajo, y las filas que cada uno repite del siguiente */
export const TILES = 3
const LAP = 4
export const tileOf = (zone: string, k: number) => `./ruta/${zone}-${k + 1}.webp`
/** Sitio de un trozo dentro de su mapa, en % */
export const tileBox = (k: number, { tall }: Zone) => ({ top: `${(k / TILES) * 100}%`, height: `${(1 / TILES + (k < TILES - 1 ? LAP / tall : 0)) * 100}%` })
export const artOf = (s: Step) => (s.kind === 'torii' ? `./ruta/torii-${toriiNo(s.id)}.webp` : s.kind === 'test' ? './ruta/a-castillo.webp' : `./ruta/c-${s.kind === 'vocab' ? s.topic.id : s.id}.webp`)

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
const VIEW = .6
const COMMON = ['t-vocab', 't-grammar', 't-test', 'nube-1', 'nube-2'].map((n) => `./ruta/${n}.webp`)

/** Los trozos y las cartas de todas las zonas abiertas, desde donde se está: primero lo que se ve, y ahí antes el suelo que las cartas */
function byDistance() {
  const s = getState(), open = visibleTopics(s, 'N5'), now = currentTopic(s) ?? open[open.length - 1]
  /** Altura aproximada de un punto, en zonas desde el principio del camino */
  const at = (z: number, k: number, n: number) => { const { zone } = zones[z]; return z + (FROM + (toOf(zone) - FROM) * (k / (n - 1))) / stepOf(zone) }
  const zones = open.map((topic) => { const zone = ZONES.find((z) => z.topic === topic.id)!; return { zone, steps: stepsOf(topic, zone) } })
  const i = open.indexOf(now), { steps } = zones[i], next = stepNow(s)
  /** El torii va pasado el test, al final de su zona */
  const here = next?.kind === 'torii' ? i + 1 : at(i, next ? steps.findIndex((x) => x.id === next.id) : 0, steps.length)
  const tiles = zones.flatMap(({ zone }, z) => Array.from({ length: TILES }, (_, k) => ({ src: tileOf(zone.id, k), at: z + ((k + .5) * zone.tall) / TILES / stepOf(zone) })))
  const cards = zones.flatMap(({ zone, steps }, z) => [...(toriiAfter(open[z]) ? [`./ruta/lado-${toriiNo(toriiAfter(open[z])!.id)}.webp`, ...(ZONES[ZONES.indexOf(zone) + 1] ? [tileOf(ZONES[ZONES.indexOf(zone) + 1].id, -1)] : []), artOf(toriiAfter(open[z])!)].map((src) => ({ src, at: z + 1 })) : []), ...steps.map((x, k) => ({ src: artOf(x), at: at(z, k, steps.length) })), { src: `./ruta/a-${zone.animal}.webp`, at: z + zone.spot[1] / stepOf(zone) }])
  const sort = (l: typeof tiles) => l.map((x) => ({ src: x.src, far: Math.abs(x.at - here) })).sort((a, b) => a.far - b.far)
  const near = (l: ReturnType<typeof sort>) => l.filter((x) => x.far < VIEW).map((x) => x.src)
  return { first: [...near(sort(tiles)), ...COMMON, ...near(sort(cards))], all: sort([...tiles, ...cards]).map((x) => x.src) }
}

/** Durante la portada */
export const loadHere = () => { void loadAll(byDistance().first, 6, true) }
/** Al entrar en la Ruta */
export const loadRest = () => { const { first, all } = byDistance(); void loadAll([...first, ...all], 4) }
