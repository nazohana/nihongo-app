import { useEffect, useRef } from 'react'

/** Fuerza de la llama, de 0 a 1: igual hasta los 9 días y, desde los 10, más con cada día (1 al año de racha) */
export const flamePower = (days: number) => (days < 10 ? 0 : Math.min(1, .25 + .75 * Math.log(days / 10) / Math.log(36.5)))
/** Lo contenta que está: sonríe, abre la boca, se ríe con los ojos cerrados y, desde los 100 días, le brillan de emoción */
export const flameMood = (days: number) => (days < 10 ? 0 : days < 30 ? 1 : days < 100 ? 2 : 3)

type P = readonly [number, number]
/** Contornos en curvas de Bézier, como la llama de los iconos (icons/racha.webp): punto inicial y, por cada curva, sus dos tiradores y su final */
const OUTER: P[] = [[145, 22], [186, 44], [200, 76], [188, 110], [200, 108], [210, 102], [217, 92], [214, 124], [252, 146], [252, 192], [252, 244], [204, 272], [147, 272], [88, 272], [40, 238], [40, 184], [40, 160], [50, 142], [63, 124], [68, 136], [76, 141], [86, 140], [68, 100], [92, 82], [114, 68], [136, 56], [147, 42], [145, 22]]
const INNER: P[] = [[140, 116], [162, 128], [174, 146], [168, 166], [176, 166], [182, 161], [186, 154], [188, 172], [208, 184], [208, 210], [208, 242], [180, 260], [147, 260], [112, 260], [84, 240], [84, 208], [84, 170], [138, 164], [140, 116]]
/** Lengua de fuego con la base en (0, 0), para las que se abren detrás y las que se sueltan */
const TONGUE: P[] = [[12, -100], [14, -80], [38, -64], [38, -31], [38, -6], [18, 6], [0, 6], [-20, 6], [-38, -8], [-38, -33], [-38, -66], [2, -68], [12, -100]]

const X = 146, BASE = 272
const toPath = (pts: P[]) => pts.reduce((d, [x, y], i) => d + (i ? (i % 3 === 1 ? 'C' : ' ') : 'M') + x.toFixed(1) + ' ' + y.toFixed(1), '') + 'Z'
const clamp = (v: number) => Math.min(1, Math.max(0, v))
/** Llega, se pasa un poco y vuelve */
const back = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2
/** Azar fijo, de 0 a 1, para repartir los puntos de fuego */
const chance = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v) }
const COLORS = ['#e9a91f', '#ee7a2b', '#d8371f']
/** Lo que tarda en abrirse, en segundos, y la espera hasta que la ventana ha subido */
const WAIT = .45, BLOOM = 1.5

/** Llama de la racha: brota de una chispa, se abre y se despierta sonriendo. Con más días, más grande, más viva y más contenta. */
export function Flame({ days }: { days: number }) {
  const svg = useRef<SVGSVGElement>(null)
  const p = flamePower(days), mood = flameMood(days)
  const petals = p === 0 ? 0 : mood > 1 ? 4 : 2, licks = p === 0 ? 0 : 1 + mood, dots = Math.round(12 + p * 24)
  useEffect(() => {
    const q = <T extends SVGElement>(s: string) => [...svg.current!.querySelectorAll<T>(s)]
    const outer = q('.f-outer'), inner = q('.f-inner'), face = q('.f-face')[0], awake = q('.f-awake')[0], asleep = q('.f-asleep')[0]
    const petal = q('.f-petal'), lick = q('.f-lick'), dot = q('.f-dot'), halo = q('.f-halo')[0]
    const size = .92 + p * .3, pace = 4.2 + p * 3.4, amp = 6 + p * 9
    const draw = (time: number) => {
      const g = clamp((time - WAIT) / BLOOM)
      const open = back(clamp((g - .18) / .82)), bud = back(clamp(g / .5))
      // Mientras crece se agita más
      const a = amp * (1 + 1.2 * (1 - g))
      const sway = (h: number, k = 0) => a * (h ** 1.5 * Math.sin(time * pace - h * 3.4 + k) + .4 * h * Math.sin(time * pace * 1.7 - h * 7 + k))
      const warp = (pts: P[], sx: number, sy: number, k = 0): P[] => pts.map(([x, y]) => {
        const h = Math.max(0, (BASE - y) / 250)
        const side = 1 + .035 * (1 + p) * Math.sin(time * pace * 1.2 - h * 6 + (x > X ? 1.6 : 0))
        return [X + (x - X) * sx * side + sway(h, k) * sy, BASE - (BASE - y) * sy * (1 + (.03 + p * .03) * h * Math.sin(time * pace * 1.35 + k))]
      })
      const so = Math.max(.001, size * open), si = Math.max(.001, size * Math.max(.45 * bud, open))
      const dO = toPath(warp(OUTER, so * (.82 + .18 * g), so)), dI = toPath(warp(INNER, si, si * (1 + .25 * (1 - g)), .5))
      outer.forEach((e) => e.setAttribute('d', dO))
      outer.forEach((e) => e.setAttribute('visibility', open > .15 ? 'visible' : 'hidden'))
      inner.forEach((e) => e.setAttribute('d', dI))
      // La cara acompaña un poco al balanceo y da botes si está muy contenta
      const hop = mood > 1 ? -Math.abs(Math.sin(time * pace * .7)) * (2 + mood) * g : 0
      face.setAttribute('transform', `translate(${X + sway(.24, .5) * size} ${BASE - 62 * si + hop}) scale(${si}) rotate(${Math.sin(time * pace * .5) * (2 + p * 4)})`)
      const wake = g > .8
      const pop = wake ? 1 + .25 * Math.max(0, 1 - (time - WAIT - BLOOM * .8) / .3) : 1
      awake.setAttribute('visibility', wake ? 'visible' : 'hidden')
      awake.setAttribute('transform', `scale(${pop})`)
      asleep.setAttribute('visibility', wake ? 'hidden' : 'visible')
      halo.setAttribute('transform', `translate(${X} 158) scale(${clamp(bud) * (.96 + p * .16 + .02 * Math.sin(time * pace * .8))})`)
      petal.forEach((e, i) => {
        const side = i % 2 ? 1 : -1, far = i < petals - 2
        const o = back(clamp((g - .45 - (far ? .1 : 0)) / .45)), len = (far ? 1.15 : 1.75) * (.85 + p * .5) * o
        const pts = TONGUE.map(([x, y]): P => {
          const h = -y / 100
          return [x * -side * len * .85 + sway(Math.max(0, h) * .8, i * 1.9) * o, y * len * (1 + .08 * h * Math.sin(time * pace * 1.2 + i * 2))]
        })
        e.setAttribute('d', toPath(pts))
        e.setAttribute('transform', `translate(${X + side * (far ? 72 : 78) * size} ${BASE - (far ? 34 : 44) * size}) rotate(${side * (far ? 58 : 16) * clamp(o)})`)
      })
      lick.forEach((e, i) => {
        // Se sueltan de la punta y suben encogiéndose
        const u = (time * (.55 + p * .3) + i / lick.length) % 1, k = g < 1 ? 0 : .42 * (1 - u) * Math.min(1, u * 8)
        e.setAttribute('d', toPath(TONGUE))
        e.setAttribute('transform', `translate(${X + [0, 44, -46, 20][i] * size + Math.sin(time * 3 + i * 2) * 9} ${BASE - (i % 3 ? 165 : 235) * size - u * 95}) rotate(${Math.sin(time * 4 + i) * 14}) scale(${k})`)
      })
      dot.forEach((e, i) => {
        const r1 = chance(i), r2 = chance(i + 50), r3 = chance(i + 90)
        const u = (time * (.28 + r2 * .22 + p * .22) + r3) % 1
        const x = X + (r1 * 2 - 1) * (112 + p * 40) + Math.sin(time * 2.4 + i) * 9 * u
        e.setAttribute('cx', x.toFixed(1))
        e.setAttribute('cy', (BASE - 12 - u * (250 + p * 90)).toFixed(1))
        e.setAttribute('r', (clamp((g - .3) * 3) * (8 + r2 * (7 + p * 4)) * Math.min(1, u * 6) * (1 - u) ** .6).toFixed(2))
      })
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw(20)
    let frame = 0, start = 0
    const step = (now: number) => { start ||= now; draw((now - start) / 1000); frame = requestAnimationFrame(step) }
    draw(0)
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [p, mood, petals, licks, dots])
  const ink = '#3f2619'
  return (
    <svg ref={svg} className="flame" viewBox="-54 -112 400 400" aria-hidden>
      <defs>
        {/* Olas seigaiha, como en los iconos */}
        <pattern id="flame-waves" width="22" height="11" patternUnits="userSpaceOnUse"><path d="M0 11a11 11 0 0 1 22 0M4.5 11a6.5 6.5 0 0 1 13 0M-11 5.500a11 11 0 0 1 22 0M11 5.500a11 11 0 0 1 22 0" fill="none" stroke="#fff" strokeWidth="1.3" /></pattern>
      </defs>
      <circle className="f-halo" r="138" fill="#f2a3a5" />
      {Array.from({ length: dots }, (_, i) => <circle key={i} className="f-dot" fill={COLORS[i % 3]} />)}
      {/* Primero, detrás, las de más afuera */}
      {Array.from({ length: petals }, (_, i) => <path key={i} className="f-petal" fill={i < petals - 2 ? '#e9a91f' : '#ee7a2b'} stroke={ink} strokeWidth="9" strokeLinejoin="round" />)}
      {Array.from({ length: licks }, (_, i) => <path key={i} className="f-lick" fill={COLORS[i % 3]} stroke={ink} strokeWidth="22" strokeLinejoin="round" />)}
      <path className="f-outer" fill={ink} stroke={ink} strokeWidth="26" strokeLinejoin="round" />
      <path className="f-outer" fill="#dc3a22" stroke="#e9a91f" strokeWidth="8" strokeLinejoin="round" />
      <path className="f-outer" fill="url(#flame-waves)" opacity=".13" />
      {mood > 0 && <path className="f-inner" fill="none" stroke="#ee7a2b" strokeWidth={16 + p * 14} strokeLinejoin="round" />}
      <path className="f-inner" fill="#f8e3bd" stroke="#e9a91f" strokeWidth="6" strokeLinejoin="round" />
      <g className="f-face" stroke={ink} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <g className="f-asleep"><path d="M-35 0q8 7 16 0M19 0q8 7 16 0" /><path d="M-5 15h10" /></g>
        <g className="f-awake">
          <g fill="#ee8f86" stroke="none"><circle cx="-43" cy="17" r="9.5" /><circle cx="43" cy="17" r="9.5" /></g>
          {mood < 2 && <g fill={ink} stroke="none"><circle cx="-27" cy="0" r="8.5" /><circle cx="27" cy="0" r="8.5" /><g fill="#fff6e2"><circle cx="-24" cy="-3" r="2.6" /><circle cx="30" cy="-3" r="2.6" /></g></g>}
          {mood === 2 && <path d="M-37 3q10 -15 20 0M17 3q10 -15 20 0" />}
          {mood === 3 && [-28, 28].map((x) => <g key={x} transform={`translate(${x} -1)`} stroke="none"><circle r="13" fill={ink} /><path d="M0-10 2.8-3.2 10-2.8 4.4 1.8 6.2 8.8 0 5-6.2 8.8-4.4 1.8-10-2.8-2.8-3.200Z" fill="#ffd84d" /></g>)}
          {mood === 0 && <path d="M-13 11q13 15 26 0" />}
          {mood === 1 && <path d="M-14 10q14 5 28 0q-1 21 -14 21t-14 -21Z" fill="#c2301b" />}
          {mood > 1 && <><path d="M-18 9q18 6 36 0q-1 29 -18 29t-18 -29Z" fill="#c2301b" /><path d="M-9 32q9 -9 18 0" fill="none" stroke="#ee8f86" strokeWidth="7" /></>}
        </g>
      </g>
    </svg>
  )
}
