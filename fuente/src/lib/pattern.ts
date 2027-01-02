/**
 * Trama tradicional japonesa de cada zona de la Ruta: el fondo de sus dibujos, que van sin él (scripts/cartas_ruta.py).
 * Cada una tiene que ver con su zona o su animal. En la cabecera y las tarjetas va en dorado y crema sobre un tono oscuro, como el camino de niveles (path.css); en el mapa, solo un color claro.
 */
import type { CSSProperties } from 'react'
import { ZONES } from '../data/route'

/** Color en el mapa, tono oscuro, ancho y alto de la baldosa, y sus líneas («olas», las de waves) o rellenos (con `fill`) */
type Pattern = [color: string, dark: string, w: number, h: number, lines: string, fill?: string]
/** Olas de seigaiha: círculos que se tapan de arriba abajo, así que llevan el tono oscuro dentro */
const waves = (dark: string) => [-9, 0, 9, 18, 27, 36].flatMap((y, i) => (i % 2 ? [0, 36] : [-18, 18, 54]).flatMap((x) => [17.4, 13, 9, 5].map((r, k) => `<circle cx="${x}" cy="${y + 9}" r="${r}" fill="${dark}" stroke="${k ? '#fff3d6' : '#e9b949'}" stroke-opacity="${k ? .26 : .6}" stroke-width="${k ? .9 : 1.2}"/>`))).join('')

const PATTERNS: Record<string, Pattern> = {
  // Uji: las hileras redondas de los campos de té
  k01: ['#c3d48a', '#2f5233', 40, 40, 'M0 20a20 20 0 0 1 40 0M8 20a12 12 0 0 1 24 0M-20 40a20 20 0 0 1 40 0M-12 40a12 12 0 0 1 24 0M20 40a20 20 0 0 1 40 0M28 40a12 12 0 0 1 24 0'],
  // Nagasaki: los cristales de colores de sus iglesias
  k02: ['#e9b28a', '#274a72', 40, 40, 'M20 0l20 20-20 20L0 20z', 'M20 11l9 9-9 9-9-9zM0-9l9 9-9 9-9-9zM40-9l9 9-9 9-9-9zM0 31l9 9-9 9-9-9zM40 31l9 9-9 9-9-9z'],
  // Edo: ichimatsu, el ajedrezado de un actor de kabuki
  t01: ['#8fc4bd', '#1c3a63', 40, 40, '', 'M0 0h20v20H0zM20 20h20v20H20z'],
  // Nikkō: asanoha, la hoja de cáñamo de sus santuarios
  t02: ['#f0c674', '#24483b', 48, 83.14, 'M24 0v83.14M0 13.86L48 41.57M48 13.86L0 41.57M0 41.57l48 27.71M48 41.57L0 69.28M0 13.86L24 0l24 13.86M0 69.28l24 13.86 24-13.86M0 13.86v55.42M48 13.86v55.42M24 27.71L0 13.86M24 27.71l24-13.86M24 55.43L0 69.28M24 55.43l24 13.85M12 20.8v41.5M36 20.8v41.5'],
  // Akita: mameshibori, los lunares del pañuelo
  t03: ['#93c1c9', '#1d4a5c', 32, 32, '', 'M12 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0M28 24a4 4 0 1 1-8 0a4 4 0 1 1 8 0'],
  // Hokkaidō: hishi, rombos como cristales de hielo
  t04: ['#a5c9d6', '#24406f', 44, 28, 'M0 14L22 0l22 14-22 14zM11 14l11-7 11 7-11 7zM-11 0L0 7l11-7M33 0l11 7 11-7M-11 28L0 21l11 7M33 28l11-7 11 7'],
  // Nagano: seigaiha, las olas, por el agua del onsen
  t05: ['#f0b196', '#1c3a63', 36, 18, 'olas'],
  // Shirakawa-gō: tatewaku, el vapor que sube del arrozal
  t06: ['#b4cc84', '#2c4a38', 36, 56, 'M9 0c14 14 14 14 0 28s-14 14 0 28M27 0c-14 14-14 14 0 28s14 14 0 28'],
  // Kioto: shippō, los círculos enlazados
  t07: ['#9cc4a4', '#3a3160', 40, 40, 'M20 0a20 20 0 0 1 0 40a20 20 0 0 1 0-40M0-20a20 20 0 0 1 0 40M0 20a20 20 0 0 1 0 40M40-20a20 20 0 0 0 0 40M40 20a20 20 0 0 0 0 40'],
  // Kumano: uroko, las escamas que protegen del mal
  t08: ['#eba78f', '#1f5562', 36, 32, '', 'M0 32L18 0l18 32z'],
  // Osaka: kōshi, la celosía de las tiendas
  t09: ['#f3cf80', '#1f3a66', 30, 30, 'M6 0v30M12 0v30M0 6h30M0 12h30'],
  // Miyajima: kanoko, las manchas del ciervo
  t10: ['#8cc2cc', '#1b4f5e', 28, 28, 'M7 1l6 6-6 6-6-6zM21 15l6 6-6 6-6-6z', 'M7 5l2 2-2 2-2-2zM21 19l2 2-2 2-2-2z'],
  // Matsuyama: igeta, los pozos del tejido Iyo-kasuri
  t11: ['#ccd68c', '#2b3f6b', 40, 40, 'M8 2v20M16 2v20M2 8h20M2 16h20M28 22v20M36 22v20M22 28h20M22 36h20'],
  // Aso: yagasuri, las plumas de las flechas del yabusame
  t12: ['#a4cdb0', '#25503f', 32, 44, '', 'M0 0l8 8 8-8v22l-8 8-8-8zM16 22l8 8 8-8v22l-8 8-8-8zM16-22l8 8 8-8V0l-8 8-8-8z'],
  // Okinawa: kikkō, el caparazón de la tortuga
  t13: ['#f3b49c', '#174d74', 36, 62.35, 'M18 0v10.39M18 10.39L0 20.78M18 10.39l18 10.39M0 20.78v20.79M36 20.78v20.79M0 41.57l18 10.39 18-10.39M18 51.96v10.39M18 17l-12 7v14.5l12 7 12-7V24zM0 14l12-7V0M36 14L24 7V0M0 48l12 7v8M36 48l-12 7v8'],
}

const SCALE = 1.5
const made = new Map<string, CSSProperties>()
/** Fondo de los dibujos de un tema o subtema de la Ruta; undefined si no es de ella */
export function patternOf(id: string): CSSProperties | undefined {
  const topic = id.slice(0, 3), p = PATTERNS[topic]
  return p && backOf(topic, p, p[1])
}
function backOf(key: string, [, , w, h, lines, fill]: Pattern, dark: string) {
  if (!made.has(key)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * SCALE}" height="${h * SCALE}" viewBox="0 0 ${w} ${h}">${fill ? `<path d="${fill}" fill="#fff3d6" fill-opacity=".13"/>` : ''}${lines === 'olas' ? waves(dark) : lines ? `<path d="${lines}" fill="none" stroke="#e9b949" stroke-opacity=".5" stroke-width="1.3"/>` : ''}</svg>`
    const shade = [1, 3, 5].map((i) => parseInt(dark.slice(i, i + 2), 16)).join(' ')
    made.set(key, { '--shade': shade, backgroundColor: dark, backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, backgroundPosition: '50% 0' } as CSSProperties)
  }
  return made.get(key)!
}
const tile = (w: number, h: number, inner: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`)}")`
const line = (d: string, color = '#fff3d6', opacity = .26) => `<path d="${d}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="1.6" stroke-linejoin="round"/>`
const blot = (d: string, opacity = .13) => `<path d="${d}" fill="#fff3d6" fill-opacity="${opacity}"/>`
const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`
/** Trama de cada header de Home con el fondo liso (la de la Ruta es la de su zona). Los dibujos con mucho detalle, solo formas sencillas en trazo; los demás, rellenos, como el ajedrezado de Edo */
const HOME: Record<string, string> = {
  // Lunares de mameshibori, grandes y pequeños
  vocabulario: tile(56, 56, blot(circle(14, 14, 8) + circle(42, 42, 8) + circle(42, 14, 3) + circle(14, 42, 3), .18)),
  // Las casillas del papel de caligrafía, con sus guías
  alfabetos: tile(60, 60, line('M6 6h48v48H6z', '#fff3d6', .3) + line('M30 6v48M6 30h48', '#fff3d6', .14)),
  // Seigaiha, las olas de las estampas
  leyendas: tile(72, 36, waves('#6d212b').replace(/stroke-opacity="[.\d]+"/g, 'stroke-opacity=".2"')),
  // Las ondas del sonido
  karaoke: tile(60, 60, line(circle(30, 30, 21) + circle(30, 30, 11), '#fff3d6', .3)),
  // Viñetas
  historietas: tile(64, 56, line('M5 5h32v18H5zM45 5h14v18H45zM5 32h14v18H5zM27 32h32v18H27z', '#fff6e0', .55)),
  // Yagasuri, las plumas de las flechas: volar
  guerrilla: tile(48, 66, `<g transform="scale(1.5)">${blot('M0 0l8 8 8-8v22l-8 8-8-8zM16 22l8 8 8-8v22l-8 8-8-8zM16-22l8 8 8-8V0l-8 8-8-8z')}</g>`),
  practica: tile(56, 56, line('M28 6l22 22-22 22L6 28z')),
  // Asanoha, la hoja de cáñamo
  misiones: tile(72, 124.7, `<g transform="scale(1.5)">${line(PATTERNS.t02[4], '#fff3d6', .24)}</g>`),
  // Uroko, las escamas que protegen
  desbloqueo: tile(56, 48, blot('M14 0l14 24H0zM42 0l14 24H28zM0 24l14 24H-14zM28 24l14 24H14zM56 24l14 24H42z', .1)),
  // Kanoko, como los fotogramas de una película
  reels: tile(52, 52, blot('M13 2l11 11-11 11L2 13zM39 28l11 11-11 11-11-11z', .15) + line('M13 9l4 4-4 4-4-4zM39 35l4 4-4 4-4-4z', '#fff3d6', .4)),
  // Monedas antiguas, con su agujero cuadrado
  gangas: tile(64, 64, `<path d="${circle(16, 16, 13)}M11 11h10v10H11z${circle(48, 48, 13)}M43 43h10v10H43z" fill="#fff3d6" fill-opacity=".16" fill-rule="evenodd"/>`),
  examen: tile(56, 56, line('M28 6l22 22-22 22L6 28z')),
  // Kikkō, el caparazón de la tortuga
  ruta: tile(54, 93.53, `<g transform="scale(1.5)">${line('M18 0v10.39M18 10.39L0 20.78M18 10.39l18 10.39M0 20.78v20.79M36 20.78v20.79M0 41.57l18 10.39 18-10.39M18 51.96v10.39', '#fff3d6', .2)}</g>`),
}
const pillBack = (dark: string, shade: string) => ({ '--shade': shade, backgroundColor: dark, backgroundImage: `linear-gradient(rgb(${shade} / .35), rgb(${shade} / .35)), ${tile(72, 36, waves(dark))}` }) as CSSProperties
const PILL = pillBack('#6b2c49', '107 44 73'), PILL_HISTORY = pillBack('#24483b', '36 72 59'), PILL_LESSON = pillBack('#1c3a63', '28 58 99'), PILL_TEST = pillBack('#3a3160', '58 49 96')
/** Fondo de las mini pills: seigaiha, las olas; las de historia, en verde, las de una lección, en azul, y las de los tests, en morado */
export const pillPattern = ({ history, lesson, test }: { history?: true; lesson?: unknown; test?: true }) => (test ? PILL_TEST : history ? PILL_HISTORY : lesson ? PILL_LESSON : PILL)
/** Trama de «Conoce Japón»: la de la zona, la misma que en la Ruta, sobre el azul de Home y en crema suave, porque sus dibujos ya tienen mucho detalle */
const zoneBack = (id: string) => {
  const [, , w, h, lines, fill] = PATTERNS[ZONES.find((z) => z.id === id)?.topic ?? 't05']
  return tile(w * SCALE, h * SCALE, `<g transform="scale(${SCALE})">${lines === 'olas' ? waves('#34658f') : (fill ? blot(fill, .12) : '') + (lines ? line(lines, '#fff3d6', .22) : '')}</g>`)
}
/** Trama de un header de Home. `img`: su dibujo, que si trae el fondo pintado necesita la máscara de scripts/tramas_home.py para no tapar las figuras */
export function homePattern(place: string, img: string): CSSProperties | undefined {
  const zone = img.startsWith('zona-'), back = zone ? zoneBack(img.slice(5)) : HOME[place.replace(/-n\d$/, '')]
  return back ? { backgroundImage: back, '--flat': zone || img === 'desbloqueo' ? 'linear-gradient(#000, #000)' : `url(./media/trama-${img}.webp)` } as CSSProperties : undefined
}
/** Fondo de las ventanas de premio (.prize-back, en styles.css): un color para cada uno y una trama que va con él. El omamori conserva su azul */
const PRIZES = {
  // Kikkō, el caparazón de la tortuga: larga vida y suerte
  omamori: ['t13', '#1b3a66'],
  // Shippō, los siete tesoros
  perlas: ['t07', '#1b4f5e'],
  // Yagasuri, las plumas de las flechas: deprisa
  bebida: ['t12', '#7a2e24'],
  // Asanoha, la hoja de cáñamo, que protege
  protector: ['t02', '#24483b'],
  // Igeta, el tejido de los pozos
  examen: ['t11', '#5a3a1c'],
  // Hishi, los rombos
  piedra: ['t04', '#3a3160'],
  // Tatewaku, el vapor que sube
  espiritu: ['t06', '#5b2750'],
  // Seigaiha, las olas
  mensaje: ['t05', '#6b2c49'],
  // Ichimatsu, el ajedrezado de Edo
  marco: ['t01', '#6b3a14'],
  // Kanoko, las manchas del ciervo: fiesta
  misiones: ['t10', '#2c3f7a'],
  // Seigaiha, las olas de las que sale el primer sol
  anio: ['t05', '#7d2519'],
} as const
export type Prize = keyof typeof PRIZES
export const prizeBack = (prize: Prize) => {
  const [from, dark] = PRIZES[prize]
  return backOf(`premio-${prize}`, PATTERNS[from], dark)
}
/** Fondo de cada página del resumen del año (Wrapped.tsx): como los Reels, cada una con su color y su trama */
const YEAR: Record<string, [from: string, dark: string]> = {
  // Seigaiha, las olas de las que sale el primer sol
  inicio: ['t05', '#7d2519'],
  // Ichimatsu, las casillas de un calendario
  dias: ['t01', '#24483b'],
  // Uroko, que también son llamas
  racha: ['t08', '#1c3a63'],
  marco: ['t11', '#6b3a14'],
  // Shippō, los siete tesoros
  cifras: ['t07', '#3a3160'],
  // Asanoha, la hoja de cáñamo, que crece deprisa
  nivel: ['t02', '#1b4f5e'],
  // Tatewaku, el vapor que sube
  badges: ['t06', '#5b2750'],
  // Kanoko, las manchas del ciervo: fiesta
  compartir: ['t10', '#2c3f7a'],
}
export const yearBack = (step: string) => backOf(`anio-${step}`, PATTERNS[YEAR[step][0]], YEAR[step][1])
/** Dibujo grande, sin fondo, de un tema (el de su vocabulario) o un subtema de la Ruta */
export const cutOf = (id: string) => `./ruta/h-${id.replace(/v$/, '')}.webp`
