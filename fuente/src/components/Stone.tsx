import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type AnimationEvent, type CSSProperties, type ReactNode } from 'react'
import { PIECES, weekTheme } from '../lib/badges'
import { seeded } from '../lib/random'
import { hasPrize, loadPrize, playPrize, stopPrizes } from '../lib/sounds'
import { STONE_KANJI } from '../data/stoneKanji'
import './stone.css'

/**
 * Piedra sagrada de la semana, en un cuadro de 100 × 100: cuatro partes rotas, las «piezas místicas». No dice a quién guarda.
 * Cada corte es una línea quebrada del centro a un borde, distinta en cada semana, que comparten las dos partes que separa. La forma de fuera la da el dibujo, que es transparente alrededor.
 */
type Pt = [number, number]
const n = (p: Pt) => p.map((v) => v.toFixed(2)).join(' ')
const line = (pts: Pt[]) => pts.map((p) => `L${n(p)}`).join('')
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Parte una línea dos veces por la mitad y desvía cada punto nuevo: así parece una rotura de piedra y no un zigzag */
function rough(pts: Pt[], rnd: () => number, times = 2): Pt[] {
  if (!times) return pts
  const out = pts.flatMap(([x, y], i): Pt[] => {
    const next = pts[i + 1]
    if (!next) return [[x, y]]
    const dx = next[0] - x, dy = next[1] - y, t = .35 + rnd() * .3, h = (rnd() - .5) * .42
    return [[x, y], [x + dx * t - dy * h, y + dy * t + dx * h]]
  })
  return rough(out, rnd, times - 1)
}
/** Grieta fina a lo largo de una línea, con el grueso desigual: es una mancha de tinta, no un trazo */
function fissure(pts: Pt[], rnd: () => number) {
  const sides = pts.map(([x, y], i): [Pt, Pt] => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const at = (side: number): Pt => { const w = side * (.1 + rnd() * .3); return [x - (b[1] - a[1]) / len * w, y + (b[0] - a[0]) / len * w] }
    return [at(1), at(-1)]
  })
  return `M${n(sides[0][0])}${line([...sides.slice(1).map((v) => v[0]), ...sides.map((v) => v[1]).reverse()])}Z`
}

/** Cortes hacia arriba, derecha, abajo e izquierda, y las partes que quedan, como las agujas del reloj desde arriba a la izquierda */
function shapes(week: string) {
  const rnd = seeded(`piedra/${week}`), off = (v: number) => (rnd() - .5) * 2 * v
  const mid: Pt = [50 + off(5), 50 + off(5)]
  const ends: Pt[] = [[50 + off(9), 0], [100, 50 + off(9)], [50 + off(9), 100], [0, 50 + off(9)]]
  // Cada corte empieza torciéndose al lado contrario que el de al lado y a otra distancia: nunca deben girar los cuatro igual, porque la figura recordaría a una esvástica
  const cuts = ends.map((e, c) => {
    const side = [-(e[1] - mid[1]) / 50, (e[0] - mid[0]) / 50]
    const inner = [.13, .32, .5, .68, .85].map((v, i): Pt => { const t = v + off(.05), h = ((i + c) % 2 ? 1 : -1) * (1 + rnd() * 3.5); return [mid[0] + (e[0] - mid[0]) * t + side[0] * h, mid[1] + (e[1] - mid[1]) * t + side[1] * h] })
    return rough([mid, ...inner, e], rnd)
  })
  const corners: Pt[] = [[0, 0], [100, 0], [100, 100], [0, 100]]
  return {
    pieces: corners.map((c, i) => `M${n(mid)}${line(cuts[(i + 3) % 4].slice(1))}L${n(c)}${line([...cuts[i]].reverse())}Z`),
    /** El corte i separa la parte i de la siguiente */
    seams: cuts.map((c) => fissure(c, rnd)),
  }
}
/** Más o menos el centro de cada parte, en el mismo orden */
const CENTERS: Pt[] = [[30, 28], [70, 28], [70, 72], [30, 72]]
/** Las tres nubes que tapan la piedra: arriba a la izquierda, en el centro a la derecha y abajo a la izquierda, 80 px más adentro que la de arriba (menos en las piedras pequeñas). `to`: cuánto se apartan, en % de su ancho; `ms`: lo que tardan, cada una 200 ms más que la anterior. */
const CLOUDS = [
  { k: 1, top: '6%', left: '-14%', to: -62, ms: 1000 },
  { k: 2, top: '36%', left: '10%', to: 66, ms: 1200 },
  { k: 1, top: '67%', left: 'calc(-14% + min(80px, 21%))', to: -76, ms: 1400 },
]
/** Lo que tarda una piedra en salir de la niebla: hasta que se va la última nube. Los pasos están en stone.css (--mist) */
const MIST_MS = 1400
const cloudImg = (k: number) => `./ruta/nube-${k}.webp`
/** Toda piedra aparece así, la primera vez que se ve: sale de la niebla con un fundido y un pequeño zoom mientras las nubes se abren del centro a los lados. `img`: su dibujo, para esperar a que haya cargado. onClear: cuando ya se ve entera. */
export function Mist({ img, off, after = 0, onStart, onClear, children }: { img: string; /** Cuando empiezan a abrirse las nubes */ onStart?: () => void; /** Espera antes de empezar, en ms */ after?: number; /** Sin niebla, si ya se estaba viendo */ off?: boolean; onClear?: () => void; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [step, setStep] = useState<'wait' | 'on' | 'clear'>(() => (off || reduced() ? 'clear' : 'wait'))
  useEffect(() => { if (step !== 'wait') onStart?.(); if (step === 'clear') onClear?.() }, [step])
  useEffect(() => {
    if (step !== 'wait') return
    let gone = false
    const start = () => { if (!gone) setStep((s) => (s === 'wait' ? 'on' : s)) }
    const watch = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return
      watch.disconnect()
      const ready = [img, cloudImg(1), cloudImg(2)].map((src) => { const im = new Image(); im.src = src; return im.decode().catch(() => {}) })
      const pause = (ms: number) => new Promise((r) => setTimeout(r, ms))
      Promise.all([Promise.race([Promise.all(ready), pause(600)]), pause(after)]).then(start)
    }, { threshold: .4 })
    watch.observe(ref.current!)
    return () => { gone = true; watch.disconnect() }
  }, [])
  return (
    <span ref={ref} className={`mist is-${step}`} style={{ '--mist': `${MIST_MS}ms` } as CSSProperties} onAnimationEnd={(e) => { if (e.animationName === 'mist-open') setStep('clear') }}>
      <span className="mist-stone">{children}</span>
      {step === 'on' && (
        <span className="mist-clouds" aria-hidden>
          {CLOUDS.map(({ k, top, left, to, ms }) => <img key={ms} src={cloudImg(k)} alt="" draggable={false} style={{ top, left, '--to': `${to}%`, '--ms': `${ms}ms` } as CSSProperties} />)}
        </span>
      )}
    </span>
  )
}

/** El dibujo de la piedra de esa semana y lo que la hace distinta de las demás */
function useStone(week: string) {
  return useMemo(() => {
    const { stone: { base, flip, w = 1, h = 1, tone }, glow } = weekTheme(week)
    return { img: `./spirits/piedras/${base}.webp`, base, glow, cut: shapes(week), look: { '--sx': (flip ? -1 : 1) * w, '--sy': h, '--tone': tone ?? 'none' } as CSSProperties }
  }, [week])
}

/** Lo que tarda la pieza de la tienda en llenarse de luz y, después, esa luz en desvanecerse. Los pasos están en stone.css (--luz) */
const LIGHT_MS = 2000, GONE_MS = 700
const SHOP_PIECE = './spirits/pieza.webp'
/** Así llega una pieza: con el dibujo de la tienda, que se ilumina dos veces, la segunda del todo, y se desvanece. De su luz sale la pieza de verdad (NewPiece) */
const ShopPiece = ({ gone }: { gone: boolean }) => (
  <span className={`piece-shop ${gone ? 'is-gone' : ''}`} style={{ '--luz': `${LIGHT_MS}ms`, '--ida': `${GONE_MS}ms`, '--shape': `url(${SHOP_PIECE})` } as CSSProperties} aria-hidden>
    <i className="piece-halo" /><span><img src={SHOP_PIECE} alt="" draggable={false} /><i className="piece-white" /></span>
  </span>
)

/** Pieza que acaba de llegar: sale de la luz en grande, a 2,5 veces su tamaño, la cruza un brillo y baja a su hueco mientras la piedra aparece por detrás (styles.css). Se dibuja ya en grande y se reduce, para que no se vea borrosa. */
function NewPiece({ img, i, shape, seams, onStart, onDone }: { img: string; i: number; shape: string; /** Los dos cortes que la separan de las demás */ seams: string[]; onStart?: () => void; onDone: () => void }) {
  const uid = useId()
  useEffect(() => onStart?.(), [])
  const [x, y] = CENTERS[i]
  const start = (e: AnimationEvent) => {
    if (e.animationName === 'piece-shine') playPrize('brillo')
  }
  const end = (e: AnimationEvent) => { if (e.animationName === 'piece-place') { playPrize('encaja'); onDone() } }
  // En grande va centrada
  return (
    <svg viewBox="0 0 100 100" className="piece-new" aria-hidden onAnimationStart={start} onAnimationEnd={end}
      style={{ '--x': `${50 - x}%`, '--y': `${50 - y}%`, '--home-x': `${(50 - x) * .6}%`, '--home-y': `${(50 - y) * .6}%`, transformOrigin: `${x}% ${y}%` } as CSSProperties}>
      <defs>
        <clipPath id={uid}><path d={shape} /></clipPath>
        <mask id={`${uid}m`} style={{ maskType: 'alpha' }}><image href={img} width="100" height="100" /></mask>
        <linearGradient id={`${uid}s`}><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <g clipPath={`url(#${uid})`}>
        <image className="stone-tone" href={img} width="100" height="100" />
        <g mask={`url(#${uid}m)`}>
          {seams.map((d) => <path key={d} d={d} className="stone-crack" />)}
          <rect className="piece-cool" width="100" height="100" fill="#fff" />
          <rect className="piece-shine" x={x - 80} y={y - 40} width="26" height="80" fill={`url(#${uid}s)`} />
        </g>
      </g>
    </svg>
  )
}

/** count: piezas que se tienen. fresh: la última acaba de llegar y se coloca en su sitio; la piedra no sale de la niebla, sino detrás de ella. Las que faltan se intuyen en gris. */
export function Stone({ week, count, fresh, still, hold, over, onFly, onPlaced, className = '' }: { week: string; count: number; fresh?: boolean; /** Ya se estaba viendo: no vuelve a salir de la niebla */ still?: boolean; /** La pieza nueva aún no puede salir */ hold?: boolean; /** Luces que van encima, con la forma de la piedra */ over?: ReactNode; /** La pieza nueva sale, y ya está en su sitio */ onFly?: () => void; onPlaced?: () => void; className?: string }) {
  const uid = useId()
  const { img, base, cut, look } = useStone(week)
  const [flying, setFlying] = useState(() => !!fresh && !reduced())
  /** La pieza nueva espera a que hayan cargado los dibujos. Antes se ve la de la tienda, y su luz se va mientras sale ella */
  const [ready, setReady] = useState(false)
  const [light, setLight] = useState<'on' | 'gone' | 'off'>('on')
  useEffect(() => {
    if (!flying) return
    let gone = false
    const go = () => { if (!gone) setReady(true) }
    void Promise.all([img, SHOP_PIECE].map((src) => { const im = new Image(); im.src = src; return im.decode().catch(() => undefined) })).then(go)
    return () => { gone = true }
  }, [])
  useEffect(() => {
    if (!flying || !ready) return
    playPrize('pieza')
    const t = [setTimeout(() => playPrize('luz'), LIGHT_MS * .35), setTimeout(() => setLight('gone'), LIGHT_MS), setTimeout(() => setLight('off'), LIGHT_MS + GONE_MS)]
    return () => t.forEach(clearTimeout)
  }, [ready])
  useEffect(() => { if (fresh && !flying) playPrize('encaja') }, []) // sin animación, solo el sonido
  /** Las que ya están en su sitio */
  const placed = flying ? count - 1 : count
  const pieces = (from: number, to: number) => cut.pieces.slice(from, to).map((_, i) => <image key={from + i} className="stone-tone" href={img} width="100" height="100" clipPath={`url(#${uid}${from + i})`} />)
  const label = count >= PIECES ? 'Piedra sagrada completa' : `Piedra sagrada: ${count} de ${PIECES} piezas místicas`
  return (
    <span className={`puzzle stone stone-${base} ${flying ? 'is-flying' : ''} ${className}`} role="img" aria-label={label}>
      <Mist img={img} off={still || flying}><span className="stone-look" style={look}>
        <svg viewBox="0 0 100 100" className="stone-missing" aria-hidden>
          <defs>{cut.pieces.map((d, i) => <clipPath key={i} id={uid + i}><path d={d} /></clipPath>)}</defs>
          {pieces(placed, PIECES)}
        </svg>
        <svg viewBox="0 0 100 100" aria-hidden>{pieces(0, placed)}</svg>
        <svg viewBox="0 0 100 100" className={`stone-mask stone-seams ${placed >= PIECES ? 'is-joined' : ''}`} style={{ '--stone': `url(${img})` } as CSSProperties} aria-hidden>
          {cut.seams.map((d, i) => <path key={i} d={d} className={i < placed || (i + 1) % PIECES < placed ? 'stone-crack' : 'stone-crack is-faint'} />)}
        </svg>
        {flying && light !== 'on' && !hold && <NewPiece img={img} i={count - 1} shape={cut.pieces[count - 1]} seams={[cut.seams[(count + PIECES - 2) % PIECES], cut.seams[count - 1]]} onStart={onFly} onDone={() => { setFlying(false); onPlaced?.() }} />}
        {over}
      </span></Mist>
      {/* Fuera de .stone-look, para que no salga del revés en las piedras giradas */}
      {flying && ready && light !== 'off' && <ShopPiece gone={light === 'gone'} />}
    </span>
  )
}

/** La piedra entera, sin las grietas de las piezas: para presentarla */
export function WholeStone({ week, after, className = '' }: { week: string; /** Lo que espera antes de salir de la niebla, en ms */ after?: number; className?: string }) {
  const { img, look } = useStone(week)
  return <span className={`puzzle stone ${className}`} role="img" aria-label="Una piedra sagrada"><Mist img={img} after={after}><span className="stone-look" style={look}><img className="stone-tone" src={img} alt="" draggable={false} /></span></Mist></span>
}

/** Líneas cinéticas de manga: cuñas finas y desiguales que apuntan al espíritu. En píxeles, con el espíritu en el 0,0. */
const LINES = (() => {
  const rnd = seeded('lineas'), count = 84
  return Array.from({ length: count }, (_, i) => {
    const a = ((i + rnd() * .9) / count) * Math.PI * 2, half = .006 + rnd() ** 2 * .022, tip = 172 + rnd() * 90
    const at = (angle: number, r: number): Pt => [Math.cos(angle) * r, Math.sin(angle) * r]
    return `M${n(at(a, tip))}${line([at(a - half, 1600), at(a + half, 1600)])}Z`
  }).join('')
})()
/** Llenan la pantalla por detrás del texto. Se centran en su contenedor, que se mueve al cambiar el título. */
function SpeedLines() {
  const ref = useRef<SVGSVGElement>(null)
  const center = () => {
    const el = ref.current!, r = el.parentElement!.getBoundingClientRect()
    el.style.setProperty('--at', `${r.left + r.width / 2}px, ${r.top + r.height / 2}px`)
  }
  useLayoutEffect(center)
  useEffect(() => { addEventListener('resize', center); return () => removeEventListener('resize', center) }, [])
  return (
    <svg ref={ref} className="speed-lines" aria-hidden>
      <g className="speed-at"><path className="speed-in" d={LINES} /></g>
    </svg>
  )
}

/** Lo que tarda en iluminarse del todo y el momento en que el destello tapa la pantalla; los pasos están en stone.css (--glow y --flash). La música va a la vez: si cambian, cambian LAND y FLASH en scripts/invocacion.py. */
const GLOW_MS = 3200, FLASH_MS = 260
/** Segundo de la música en el que encaja la última pieza y la piedra empieza a encenderse: lo que tarda en llegar (piece-place, en styles.css) */
const LAND = 2.9
/** Sitio y tamaño del kanji en cada piedra */
const KANJI_AT = { kami: 'translate(50 63) scale(.4)', yokai: 'translate(50 60) scale(.5)' }
/**
 * La piedra, ya entera y sin juntas, se enciende con la luz y el kanji de su espíritu; un único destello blanco la hace desaparecer y sale el espíritu (children) con un rebote. onOpen: cuando ya se ve.
 * last: antes llega la última pieza y, en cuanto encaja, la luz corre por las grietas y todo sigue sin cortes, en la misma piedra. Sin last, la piedra ya completa sale de la niebla.
 */
export function StoneAwake({ week, last, onOpen, children }: { week: string; last?: boolean; onOpen: () => void; children: ReactNode }) {
  const { img, base, look, glow } = useStone(week)
  const [open, setOpen] = useState(reduced)
  const [clear, setClear] = useState(false)
  /** La animación espera un momento a la música, que va con ella: hasta entonces, la piedra se ve quieta */
  const [ready, setReady] = useState(false)
  const [lit, setLit] = useState(false)
  const played = useRef(false)
  useEffect(() => {
    if (open) onOpen()
    let gone = false
    const go = () => { if (!gone) setReady(true) }
    loadPrize('invoca').then(go)
    const late = setTimeout(go, 700)
    return () => { gone = true; clearTimeout(late); stopPrizes() }
  }, [])
  const fly = () => { if (hasPrize('invoca')) { played.current = true; playPrize('invoca') } }
  const light = () => { if (!played.current) playPrize('invoca', 0, .5, LAND); setLit(true) }
  useEffect(() => { if (!last && !open && clear && ready) light() }, [clear, ready])
  useEffect(() => {
    if (!lit) return
    const t = setTimeout(() => { setOpen(true); onOpen() }, GLOW_MS + FLASH_MS)
    return () => clearTimeout(t)
  }, [lit])
  const mask = { '--stone': `url(${img})` } as CSSProperties
  const tint = <i className="stone-mask stone-tint" style={mask} />
  return (
    <div className={`stone-awake ${lit || open ? 'is-lit' : 'is-still'}`} style={{ '--glow': `${GLOW_MS}ms`, '--flash': `${FLASH_MS}ms`, '--light': glow.color } as CSSProperties}>
      {open ? <><SpeedLines /><div className="stone-spirit">{children}</div></> : (
        <Mist img={img} off={last} onClear={() => setClear(true)}><span className="stone-glow" aria-hidden>
          {/* El resplandor es la silueta de la piedra, de color y difuminada */}
          <span className="stone-bloom" style={look}><span className="stone-look"><i className="stone-mask" style={mask} /></span></span>
          {last ? <Stone week={week} count={PIECES} fresh still hold={!ready} onFly={fly} onPlaced={light} className="stone-last" over={tint} /> : (
            <span className="puzzle stone" style={look}>
              <span className="stone-look"><span className="stone-dim"><img className="stone-tone" src={img} alt="" draggable={false} /></span>{tint}</span>
            </span>
          )}
          {/* Fuera de .stone-look, para que no salga del revés en las piedras giradas */}
          <svg viewBox="0 0 100 100" className="stone-kanji"><g transform={KANJI_AT[base]}><path className="is-carved" d={STONE_KANJI[glow.kanji]} /><path className="is-lit" d={STONE_KANJI[glow.kanji]} /></g></svg>
          <span className="puzzle stone" style={look}><span className="stone-look"><i className="stone-mask stone-white" style={mask} /></span></span>
        </span></Mist>
      )}
      {!reduced() && <i className="stone-flash" />}
    </div>
  )
}
