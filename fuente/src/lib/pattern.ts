/**
 * Trama tradicional japonesa de cada zona de la Ruta: el fondo de sus dibujos, que van sin él (scripts/cartas_ruta.py).
 * Cada una tiene que ver con su zona o su animal. En la cabecera y las tarjetas va en dorado y crema sobre un tono oscuro, como el camino de niveles (path.css); en el mapa, solo un color claro.
 */
import type { CSSProperties } from 'react'

/** Color en el mapa, tono oscuro, ancho y alto de la baldosa, y sus líneas («olas», las de waves) o rellenos (con `fill`) */
type Pattern = [color: string, dark: string, w: number, h: number, lines: string, fill?: string]
/** Olas de seigaiha: círculos que se tapan de arriba abajo, así que llevan el tono oscuro dentro */
const waves = (dark: string) => [-9, 0, 9, 18, 27, 36].flatMap((y, i) => (i % 2 ? [0, 36] : [-18, 18, 54]).flatMap((x) => [17.4, 13, 9, 5].map((r, k) => `<circle cx="${x}" cy="${y + 9}" r="${r}" fill="${dark}" stroke="${k ? '#fff3d6' : '#e9b949'}" stroke-opacity="${k ? .26 : .6}" stroke-width="${k ? .9 : 1.2}"/>`))).join('')

const PATTERNS: Record<string, Pattern> = {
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
  if (!p) return
  if (!made.has(topic)) {
    const [, dark, w, h, lines, fill] = p
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * SCALE}" height="${h * SCALE}" viewBox="0 0 ${w} ${h}">${fill ? `<path d="${fill}" fill="#fff3d6" fill-opacity=".13"/>` : ''}${lines === 'olas' ? waves(dark) : lines ? `<path d="${lines}" fill="none" stroke="#e9b949" stroke-opacity=".5" stroke-width="1.3"/>` : ''}</svg>`
    const shade = [1, 3, 5].map((i) => parseInt(dark.slice(i, i + 2), 16)).join(' ')
    made.set(topic, { '--shade': shade, backgroundColor: dark, backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, backgroundPosition: '50% 0' } as CSSProperties)
  }
  return made.get(topic)
}
/** Solo el color, para las cartas pequeñas del mapa */
export const colorOf = (topic: string) => PATTERNS[topic]?.[0]
/** Dibujo grande, sin fondo, de un tema (el de su vocabulario) o un subtema de la Ruta */
export const cutOf = (id: string) => `./ruta/h-${id.replace(/v$/, '')}.webp`
