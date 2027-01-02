import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ANIMOS, FACES, FACE_SHEET, moveOf, SHEETS, type Beat, type Fx, type FxKind, type Move } from '../data/animos'
import { moodImg } from '../data/spirits'
import { instrumentOf, type Scene } from '../lib/animos'
import { pickTune, playInstrument, playTune } from '../lib/sounds'
import './animo.css'

/*
 * El espíritu con una animación de su estado de ánimo (data/animos.ts). Son dibujos de cuerpo entero que se suceden, como en el anime, y a la vez el cuerpo
 * salta, tiembla o respira (Web Animations, al compás de los momentos de MOVES). Las líneas, el polvo y demás son SVG.
 */

const sceneImg = ({ animo, art, id }: Scene) => (id ? `./animos/${id}.webp` : moodImg(art, FACES[animo]))

/** Cada cuánto se calcula la postura del cuerpo, en ms */
const STEP = 40
const total = (beats: Beat[]) => beats.reduce((n, b) => n + b.ms, 0)

/** Postura del cuerpo en el momento u (de 0 a 1) */
function pose({ ms, x, y, r, spin, arc = 0, shake = 0, breathe = 0 }: Beat, u: number, pop: number, soft?: boolean) {
  const v = soft ? u * u * (3 - 2 * u) : u, mix = ([a, b]: [number, number] = [0, 0]) => a + (b - a) * v
  const at = u * ms
  // Al cambiar de dibujo se aplasta y vuelve, pasándose un poco
  const hit = pop * Math.cos(at / 45) * Math.exp(-at / 70)
  const air = arc * 4 * u * (1 - u)
  const breath = breathe * Math.sin((at / 1200) * Math.PI)
  const tremble = shake * (Math.floor(at / STEP) % 2 ? 1 : -1)
  const [from, to, up] = spin ?? [0, 0, 0]
  const turn = spin ? `translateY(${-up}%) rotate(${(from + (to - from) * u).toFixed(1)}deg) translateY(${up}%) ` : ''
  return `translate(${(mix(x) + tremble).toFixed(2)}%, ${(mix(y) - air).toFixed(2)}%) ${turn}rotate(${mix(r).toFixed(2)}deg) scale(${(1 + hit - breath * .5).toFixed(4)}, ${(1 - hit + breath).toFixed(4)})`
}

function frames(beats: Beat[], n: number, { pop, soft }: Move) {
  const end = total(beats), body: Keyframe[] = [], strip: Keyframe[] = []
  let t = 0
  for (const b of beats) {
    strip.push({ offset: t / end, transform: `translateX(${(-100 * b.f) / n}%)`, easing: 'step-end' })
    const steps = Math.max(1, Math.round(b.ms / STEP))
    // El último de cada momento se queda donde está hasta que empieza el siguiente: así no hay fundidos entre posturas
    for (let i = 0; i < steps; i++) body.push({ offset: (t + (i * b.ms) / steps) / end, transform: pose(b, i / steps, pop, soft), easing: i === steps - 1 ? 'step-end' : 'linear' })
    t += b.ms
  }
  body.push({ ...body.at(-1)!, offset: 1 })
  strip.push({ ...strip.at(-1)!, offset: 1 })
  return { body, strip }
}

/** Una postura que dura al menos esto ya es de reposo: se puede acabar en ella */
const HOLD_MS = 900
/** La animación sin repetición: la entrada entera y los momentos que empiecen antes de `ms`. Si el último no era de reposo, acaba en su postura quieta. */
function endAt(move: Move, ms: number): Move {
  const beats = [...(move.in ?? [])]
  for (let t = total(beats), i = 0; t < ms; i++) {
    const b = move.loop[i % move.loop.length]
    beats.push(b)
    t += b.ms
  }
  if (beats.at(-1)!.ms < HOLD_MS) beats.push({ f: move.still, ms: 400 })
  return { ...move, in: beats, loop: [] }
}

/** Triángulos finos alrededor: líneas de velocidad del manga */
const spikes = (n: number, near: number, far: number, from = 0, to = 360) => Array.from({ length: n }, (_, i) => {
  const a = ((from + ((to - from) * i) / (to - from === 360 ? n : n - 1)) * Math.PI) / 180, k = 1 + ((i * 7) % 5) * .07, w = .024
  const p = (r: number, s: number) => `${(Math.cos(a + s) * r).toFixed(1)} ${(Math.sin(a + s) * r).toFixed(1)}`
  return <path key={i} className={`c${i % 3}`} d={`M${p(near * k, 0)}L${p(far * k, w)}L${p(far * k, -w)}Z`} />
})
const PUFF = 'M-46 0C-66 -4 -62 -34 -38 -32C-34 -58 4 -60 12 -38C34 -50 58 -28 44 -10C54 0 40 6 30 0Z'
const LOG = [0, 1, 2].map((i) => (
  <g key={i} className={`log${i}`}><g transform={`translate(${(i - 1) * 62} 0)`}>
    <path className="bark" d="M-31 -34H31C42 -20 42 20 31 34H-31C-42 20 -42 -20 -31 -34Z" /><path className="grain" d="M-18 -16H14M-8 6H22M-22 20H4" />
    <ellipse className="cut" cx={-31} cy={0} rx={11} ry={34} /><ellipse className="grain" cx={-31} cy={0} rx={5} ry={17} />
  </g></g>
))
const FX: Record<FxKind, ReactNode> = {
  rayos: spikes(26, 225, 365),
  golpe: spikes(7, 60, 130, 200, 340),
  polvo: <><g className="puff-l"><path className="puff" d={PUFF} transform="translate(-130 0)" /></g><g className="puff-r"><path className="puff" d={PUFF} transform="translate(130 0) scale(-1 1)" /></g></>,
  brillo: <path className="c2" d="M0 -46Q5 -5 34 0Q5 5 0 46Q-5 5 -34 0Q-5 -5 0 -46Z" />,
  nota: <path className="ink" d="M-6 22A13 10 -20 1 1 -10 8L-10 -34L26 -42V8A13 10 -20 1 1 18 0V-26L-2 -21V18Z" />,
  pesar: <g className="gloom">{[-90, -58, -26, 6, 38, 70, 102].map((x, i) => <path key={x} d={`M${x} 0V${[70, 104, 82, 118, 90, 110, 66][i]}`} />)}</g>,
  vena: <path className="vein" d="M-30 -9Q-9 -9 -9 -30M9 -30Q9 -9 30 -9M30 9Q9 9 9 30M-9 30Q-9 9 -30 9" />,
  vapor: <path className="puff" d={PUFF} transform="scale(.8)" />,
  suspiro: <path className="puff" d={PUFF} transform="scale(.6)" />,
  zeta: <path className="zeta" d="M-14 -16H14L-14 16H14" />,
  tronco: LOG,
  duda: <><path className="mark" d="M-20 -22C-20 -54 30 -54 28 -20C27 0 4 2 4 24" /><circle className="ink" cx={4} cy={46} r={8} /></>,
  // Una bombilla que se enciende
  idea: <><path className="c2" d="M0 -84L5 -64H-5ZM58 -60L44 -44L38 -51ZM-58 -60L-38 -51L-44 -44ZM80 -8L58 -4V-13ZM-80 -8L-58 -13V-4Z" /><path className="bulb" d="M-15 26C-15 10 -34 4 -34 -18A34 34 0 1 1 34 -18C34 4 15 10 15 26Z" /><path className="cap" d="M-13 26H13V42Q0 52 -13 42Z" /><path className="wire" d="M-8 24V-2L0 8L8 -2V24" /></>,
  migas: [[-52, -20, 8], [-26, -44, 6], [8, -52, 9], [40, -30, 7], [56, 4, 6], [-44, 14, 6]].map(([x, y, r]) => <circle key={x} className="crumb" cx={x} cy={y} r={r} />),
  puntos: [-28, 0, 28].map((x) => <circle key={x} className="ink" cx={x} cy={0} r={7} />),
}
/** Cómo se mueve cada uno, de principio a fin */
const go = (...k: [number, string, number][]): Keyframe[] => k.map(([offset, transform, opacity]) => ({ offset, transform, opacity }))
const FX_MOVES: Record<FxKind, Keyframe[]> = {
  rayos: go([0, 'scale(.8)', 1], [.6, 'scale(1.12)', 1], [1, 'scale(1.25)', 0]),
  golpe: go([0, 'scale(.6)', 1], [.6, 'scale(1.1)', 1], [1, 'scale(1.25)', 0]),
  polvo: go([0, 'scale(.35)', 1], [.5, 'scale(1.05, 1)', 1], [1, 'scale(1.35, 1.1)', 0]),
  brillo: go([0, 'scale(0) rotate(-40deg)', 1], [.4, 'scale(1.3) rotate(0deg)', 1], [1, 'scale(0) rotate(50deg)', 1]),
  nota: go([0, 'translate(0, 20px) scale(.3) rotate(-14deg)', 0], [.2, 'translate(6px, 0) scale(1) rotate(10deg)', 1], [.7, 'translate(-8px, -50px) rotate(-10deg)', 1], [1, 'translate(6px, -85px) rotate(10deg)', 0]),
  pesar: go([0, 'translateY(-24px)', 0], [.2, 'none', .75], [.8, 'translateY(6px)', .75], [1, 'translateY(12px)', 0]),
  vena: go([0, 'scale(0)', 1], [.12, 'scale(1.35)', 1], [.24, 'scale(1)', 1], [.5, 'scale(1.18)', 1], [.75, 'scale(1)', 1], [.92, 'scale(1.18)', 1], [1, 'scale(0)', 1]),
  vapor: go([0, 'translateY(20px) scale(.2)', 0], [.25, 'scale(1)', 1], [1, 'translateY(-70px) scale(1.3)', 0]),
  suspiro: go([0, 'scale(.2)', 0], [.3, 'translate(14px, 4px) scale(.9)', 1], [1, 'translate(70px, 16px) scale(1.3)', 0]),
  zeta: go([0, 'scale(.3)', 0], [.2, 'translate(10px, -20px) scale(.7) rotate(-8deg)', 1], [.7, 'translate(40px, -90px) scale(1.4) rotate(10deg)', 1], [1, 'translate(60px, -130px) scale(1.7) rotate(-4deg)', 0]),
  duda: go([0, 'translateY(16px) scale(.2) rotate(-20deg)', 0], [.18, 'scale(1.15) rotate(8deg)', 1], [.32, 'scale(1) rotate(-4deg)', 1], [.8, 'translateY(-8px) rotate(6deg)', 1], [1, 'translateY(-22px) scale(.9)', 0]),
  idea: go([0, 'scale(0)', 1], [.16, 'scale(1.25)', 1], [.3, 'scale(1)', 1], [.85, 'scale(1.04)', 1], [1, 'scale(0)', 1]),
  migas: go([0, 'scale(.2)', 1], [.35, 'translateY(-14px) scale(1.15)', 1], [1, 'translateY(120px) scale(1.5)', 0]),
  puntos: go([0, 'scale(.6)', 0], [.2, 'none', 1], [.8, 'none', 1], [1, 'translateY(6px)', 0]),
  // Llega girando por la derecha; a los 820 ms de sus 2600 lo cortan (los trozos se separan en LOG_MOVES)
  tronco: go([0, 'translate(560px, -190px) rotate(-420deg)', 1], [.315, 'none', 1], [.94, 'none', 1], [1, 'none', 0]),
}
const LOG_MOVES = [[-34, -12, -70], [16, -46, 24], [78, -26, 95]].map(([x, up, r]): Keyframe[] => [
  { offset: 0, transform: 'none' }, { offset: .33, transform: 'none', easing: 'cubic-bezier(.2, .6, .5, 1)' },
  { offset: .45, transform: `translate(${x * .6}px, ${up}px) rotate(${r * .45}deg)`, easing: 'cubic-bezier(.5, 0, .9, .5)' },
  { offset: .63, transform: `translate(${x}px, 142px) rotate(${r}deg)` }, { offset: .67, transform: `translate(${x * 1.05}px, 130px) rotate(${r * 1.06}deg)` }, { offset: .71, transform: `translate(${x * 1.08}px, 142px) rotate(${r}deg)` },
  { offset: 1, transform: `translate(${x * 1.08}px, 142px) rotate(${r}deg)` },
])

/** Deja lista la imagen mientras se ve la pantalla anterior, para que salga desde el primer instante */
const ready = new Map<string, HTMLImageElement>()
const loading = new Map<string, Promise<boolean>>()
/** Si se corta la conexión, lo vuelve a intentar. Dice si al final está. */
export function loadScene(scene: Scene): Promise<boolean> {
  const src = sceneImg(scene)
  if (ready.has(src)) return Promise.resolve(true)
  const now = loading.get(src)
  if (now) return now
  const get = async () => {
    for (const wait of [0, 600, 1500, 3000]) {
      if (wait) await new Promise((r) => setTimeout(r, wait))
      const img = new Image()
      img.src = src
      if (await img.decode().then(() => true, () => false)) {
        // Las últimas se guardan, para que no haya que descodificarlas otra vez
        ready.set(src, img)
        if (ready.size > 6) ready.delete(ready.keys().next().value!)
        return true
      }
    }
    return false
  }
  const job = get().finally(() => loading.delete(src))
  loading.set(src, job)
  return job
}
/** Lo que se espera a un dibujo antes de poner la cara en su lugar, en ms */
const LATE_MS = 250

/** `loops`: cuántas veces se repite como mucho; las largas, menos, para que pare hacia los 10 segundos. Al acabar se queda quieto en su postura de reposo (`still`). Sin él, no para. */
/** `until`: cuándo se acaba la música, en ms. No empieza ningún gesto más después: acaba el que esté haciendo y se queda quieto. */
/** `score`: es la pantalla de haber acertado o fallado, y suena una cosa u otra (pickTune), y el espíritu se queda quieto al acabar la música, aunque esté sin sonido. `big`: el acierto es especial, y lleva otra música. Sin él, si toca un instrumento se oye solo el instrumento. `mute`: la pantalla ya pone su música y su capa. `quiet`: está montado, pero no a la vista. */
/** `stay`: ya estaba en pantalla, así que no entra desde un lado. */
export function Animo({ scene, loops, until, stay, mute, score, big, quiet }: { scene: Scene; mute?: boolean; score?: boolean; big?: boolean; quiet?: boolean; loops?: number; until?: number; stay?: boolean }) {
  const src = sceneImg(scene)
  /** El dibujo que tarda: mientras no llega (o si no llega), la cara del espíritu, que ya se ha visto en la app. Nunca el círculo solo. */
  const [late, setLate] = useState('')
  const [here, setHere] = useState(ready.has(src) ? src : '')
  useEffect(() => {
    let on = true
    const timer = setTimeout(() => { if (on && !ready.has(src)) setLate(src) }, LATE_MS)
    loadScene(scene).then((ok) => { if (on && ok) { clearTimeout(timer); setLate(''); setHere(src) } })
    return () => { on = false; clearTimeout(timer) }
  }, [src]) // eslint-disable-line react-hooks/exhaustive-deps
  const good = ANIMOS[scene.animo].good, instrument = mute ? undefined : instrumentOf(scene), heard = useRef(false)
  const [tune] = useState(() => (score ? pickTune(good, big, instrument) : undefined))
  // Una sola vez, aunque la animación se repita o se vuelva a esta pantalla; al salir de ella se calla
  useEffect(() => {
    if (quiet || heard.current || !(tune || instrument)) return
    const stop = tune ? playTune(tune) : playInstrument(instrument!)
    return () => { heard.current = true; stop() }
  }, [src, quiet])
  const face = scene.id && late === src
  return <Acted key={face ? 'cara' : src} scene={face ? { ...scene, id: undefined } : scene} loops={loops} until={tune?.ms ?? until} stay={stay} wait={!face && here !== src && !ready.has(src)} />
}

/** wait: aún sin su dibujo; ocupa su sitio, pero no se ve */
function Acted({ scene, loops, until, stay, wait }: { scene: Scene; loops?: number; until?: number; stay?: boolean; wait: boolean }) {
  const { animo, id } = scene
  const own = moveOf(scene), move = until ? endAt(own, until) : own
  const [n, w, h, x, y] = id ? SHEETS[id] : FACE_SHEET
  const box = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null), img = useRef<HTMLImageElement>(null)
  const intro = (move.in ?? []).map((b) => (stay ? { ...b, x: undefined } : b))
  /** Los adornos de la entrada y los que se repiten, con el momento en que salen */
  const fx = [intro, move.loop].flatMap((beats, part) => { let t = 0; return beats.flatMap((b) => { const at = t; t += b.ms; return (b.fx ?? []).map((f) => ({ f, at, loops: part === 1 })) }) })

  useLayoutEffect(() => {
    const strip = img.current!, el = body.current!, root = box.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const running: Animation[] = []
    const start = () => {
      root.classList.add('on')
      const delay = total(intro), duration = total(move.loop), times = loops ? Math.max(1, Math.min(loops, Math.round(10000 / duration))) : Infinity
      const parts: [Beat[], KeyframeAnimationOptions][] = [[intro, { duration: delay, fill: 'both' }], [move.loop, { delay, duration, iterations: times }]]
      for (const [beats, time] of parts) {
        if (!beats.length) continue
        const k = frames(beats, n, move)
        running.push(el.animate(k.body, time), strip.animate(k.strip, time))
      }
      root.querySelectorAll<SVGGElement>('.animo-fx > g > g').forEach((g, i) => {
        const { f: [kind, , , , ms], at, loops } = fx[i]
        // Los que se repiten vuelven a la vez que la animación: su tiempo es el de la vuelta entera
        const span = (k: Keyframe[]): Keyframe[] => {
          if (!loops) return k
          const s = (v: number) => (at + v * Math.min(ms, duration - at)) / duration
          return [{ offset: 0, opacity: 0, easing: 'step-end' }, ...k.map((f, j) => ({ ...f, offset: s(f.offset as number), ...(j === k.length - 1 && { opacity: 0, easing: 'step-end' }) })), { offset: 1, opacity: 0 }]
        }
        const time: KeyframeAnimationOptions = loops ? { delay, duration, iterations: times } : { delay: at, duration: ms }
        running.push(g.animate(span(FX_MOVES[kind]), time))
        if (kind === 'tronco') g.querySelectorAll('[class^=log]').forEach((piece, j) => running.push(piece.animate(LOG_MOVES[j], time)))
      })
    }
    if (strip.complete) start()
    else strip.addEventListener('load', start, { once: true })
    return () => { strip.removeEventListener('load', start); running.forEach((a) => a.cancel()) }
  }, [scene])

  return (
    <div ref={box} className={`animo ${ANIMOS[animo].good ? 'good' : 'bad'} ${id ? '' : 'disc'} ${wait ? 'wait' : ''}`} data-animo={animo} style={{ width: `calc(var(--k) * ${w})`, aspectRatio: `${w} / ${h}` }} aria-hidden>
      <div ref={body} className="animo-body" style={{ transformOrigin: `${(x / w) * 100}% ${(y / h) * 100}%` }}>
        <div className="animo-frame"><img ref={img} src={sceneImg(scene)} alt="" draggable={false} decoding="sync" style={{ width: `${n * 100}%`, transform: `translateX(${(-100 * move.still) / n}%)` }} /></div>
      </div>
      <svg className="animo-fx" viewBox={`${-x} ${-y} ${w} ${h}`}>
        {fx.map(({ f: [kind, fxX, fxY, size] }: { f: Fx }, i) => <g key={i} transform={`translate(${fxX} ${fxY}) scale(${size})`}><g>{FX[kind]}</g></g>)}
      </svg>
    </div>
  )
}
