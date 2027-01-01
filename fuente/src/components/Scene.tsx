import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { playPrize, stopPrizes, type PrizeSound } from '../lib/sounds'
import './scene.css'

/** Un momento de una pista: cuándo, en ms desde que empieza la escena, cómo está lo que se mueve y con qué curva va hasta el siguiente */
export type Key = [ms: number, look: Keyframe, easing?: string]
/** Lo que se mueve de cada cosa (un selector dentro de la escena). En el último momento tiene que estar como lo deja el CSS */
export type Script = { ms: number; tracks: [what: string, keys: Key[]][]; sounds: [PrizeSound, ms: number][] }

const IN = 'cubic-bezier(.55, 0, .9, .6)', OUT = 'cubic-bezier(.15, .6, .45, 1)', SOFT = 'cubic-bezier(.45, 0, .55, 1)', PUSH = 'cubic-bezier(.65, 0, .25, 1)'
export const EASE = { IN, OUT, SOFT, PUSH }
/** Lo más que se espera a los dibujos */
const LOAD_MAX = 1200

/**
 * La escena de un premio: empieza con los dibujos listos y, mientras dura, el titular, el texto y los botones de la ventana esperan (scene.css). Un toque la termina.
 * Con menos movimiento no hay escena: se ve el final.
 */
export function Scene({ script, className, children }: { script: Script; className: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [done, setDone] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const el = box.current!, party = el.closest('.party')!
    if (done) { playPrize(script.sounds.at(-1)![0]); return stopPrizes }
    let gone = false
    const plays: Animation[] = [], timers: number[] = []
    const end = () => { if (gone) return; gone = true; party.removeEventListener('click', skip, true); timers.forEach(clearTimeout); plays.forEach((p) => p.cancel()); setDone(true) }
    const skip = (e: Event) => { e.stopPropagation(); e.preventDefault(); stopPrizes(); end() }
    const go = () => {
      if (gone || plays.length) return
      for (const [what, keys] of script.tracks) for (const x of what ? el.querySelectorAll(what) : [el]) {
        plays.push(x.animate([...(keys[0][0] ? [{ ...keys[0][1], offset: 0 }] : []), ...keys.map(([ms, look, easing = 'linear']) => ({ ...look, offset: ms / script.ms, easing })), ...(keys.at(-1)![0] < script.ms ? [{ ...keys.at(-1)![1], offset: 1 }] : [])], { duration: script.ms, fill: 'both' }))
      }
      el.classList.add('is-on')
      for (const [name, ms] of script.sounds) timers.push(window.setTimeout(() => playPrize(name), ms))
      timers.push(window.setTimeout(end, script.ms))
      party.addEventListener('click', skip, true)
    }
    void Promise.all([...el.querySelectorAll('img')].map((img) => img.decode().catch(() => undefined))).then(go)
    const late = window.setTimeout(go, LOAD_MAX)
    return () => { gone = true; clearTimeout(late); timers.forEach(clearTimeout); plays.forEach((p) => p.cancel()); party.removeEventListener('click', skip, true); stopPrizes() }
  }, [])
  // El toque que la termina no debe pulsar nada más, ni los siguientes quedarse sin efecto
  useEffect(() => { if (done) box.current!.closest('.party')?.querySelector<HTMLElement>('.btn.primary')?.focus({ preventScroll: true }) }, [done])
  return <div ref={box} className={`prize-scene ${className} ${done ? 'is-done' : ''}`} aria-hidden>{children}</div>
}

/** Destellos que salen del centro al descubrirse un premio, a los `at` ms */
export const Burst = ({ at }: { at: number }) => (
  <span className="burst" style={{ '--at': `${at}ms` } as CSSProperties}>
    <b />{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--a': `${i * 30 + (i % 2) * 7}deg`, '--far': `${i % 2 ? 76 : 92}cqw`, '--s': i % 3 ? 1 : 1.5 } as CSSProperties} />)}
  </span>
)

/** El examen gratis: la hoja baja meciéndose, se posa y le cae el sello de «gratis» */
const STAMP = 1750
const EXAM: Script = {
  ms: 2700, sounds: [['hoja', 0], ['sello', STAMP]],
  tracks: [
    ['.exam-fall', [[0, { transform: 'translate(-34%, -330%) rotate(-24deg)' }, SOFT], [330, { transform: 'translate(36%, -215%) rotate(20deg)' }, SOFT], [680, { transform: 'translate(-26%, -112%) rotate(-16deg)' }, SOFT], [1000, { transform: 'translate(13%, -34%) rotate(9deg)' }, SOFT], [1260, { transform: 'none' }]]],
    ['.exam-body', [[1230, { transform: 'scale(1)' }, OUT], [1340, { transform: 'scale(1.09, .88)' }, OUT], [1480, { transform: 'scale(.97, 1.04)' }, SOFT], [1620, { transform: 'scale(1)' }], [STAMP, { transform: 'scale(1)' }, OUT], [STAMP + 70, { transform: 'scale(1.1, .86) rotate(2deg)' }, OUT], [STAMP + 210, { transform: 'scale(.96, 1.05) rotate(-2deg)' }, SOFT], [STAMP + 360, { transform: 'scale(1.01, .99) rotate(0deg)' }, SOFT], [STAMP + 480, { transform: 'scale(1)' }]]],
    ['.scene-shadow', [[500, { opacity: 0, transform: 'scale(.4)' }, IN], [1260, { opacity: 1, transform: 'scale(1)' }]]],
    ['.stamp-free', [[STAMP - 230, { opacity: 0, transform: 'scale(3.4) rotate(6deg)' }, IN], [STAMP - 120, { opacity: 1, transform: 'scale(2.5) rotate(0deg)' }, IN], [STAMP, { opacity: 1, transform: 'scale(.9) rotate(-10deg)' }, OUT], [STAMP + 160, { opacity: 1, transform: 'scale(1.06) rotate(-10deg)' }, SOFT], [STAMP + 300, { opacity: 1, transform: 'scale(1) rotate(-10deg)' }]]],
  ],
}
export const ExamScene = ({ art }: { art: string }) => (
  <Scene className="scene-exam" script={EXAM}>
    <i className="scene-shadow" />
    <span className="exam-fall"><span className="exam-body"><img src={art} alt="" draggable={false} /><span className="stamp-free" lang="ja">無料</span></span></span>
  </Scene>
)

/** Un espíritu exclusivo: se ve su silueta, se agita cada vez más y, con un destello, aparece a todo color */
const SHOW = 1900
const SPIRIT: Script = {
  ms: 2900, sounds: [['silueta', 250], ['avatar', SHOW]],
  tracks: [
    ['.scene-body', [
      [0, { transform: 'scale(.2)', opacity: 0 }, 'cubic-bezier(.3, 1.5, .5, 1)'], [450, { transform: 'scale(.8) rotate(0deg)', opacity: 1 }],
      ...[700, 1050, 1350].flatMap((t, i): Key[] => [[t, { transform: `scale(${.8 + i * .03}) rotate(0deg)` }, OUT], [t + 60, { transform: `scale(${.84 + i * .04}) rotate(${-5 - i * 2}deg)` }, SOFT], [t + 140, { transform: `scale(${.86 + i * .04}) rotate(${5 + i * 2}deg)` }, SOFT], [t + 230, { transform: `scale(${.83 + i * .03}) rotate(0deg)` }, SOFT]]),
      [1640, { transform: 'scale(.9) rotate(0deg)' }, SOFT], [SHOW - 40, { transform: 'scale(.66, .6)' }, OUT], [SHOW + 170, { transform: 'scale(1.17, 1.22)' }, SOFT], [SHOW + 350, { transform: 'scale(1.05, .93)' }, SOFT], [SHOW + 520, { transform: 'scale(.98, 1.03)' }, SOFT], [SHOW + 680, { transform: 'scale(1)' }]]],
    ['.scene-dark img', [[0, { filter: 'brightness(0)' }], [SHOW, { filter: 'brightness(0)' }, 'step-end'], [SHOW + 1, { filter: 'brightness(3)' }, OUT], [SHOW + 320, { filter: 'brightness(1)' }]]],
  ],
}
export const SpiritScene = ({ children }: { children: ReactNode }) => (
  <Scene className="scene-spirit" script={SPIRIT}>
    <Burst at={SHOW} /><span className="scene-body"><span className="scene-dark">{children}</span></span>
  </Scene>
)

/** El marco del ranking: la foto llega primero y el marco cae sobre ella desde muy cerca, girando, hasta encajar */
const LOCK = 1350
const FRAME: Script = {
  ms: 2400, sounds: [['aro', 350], ['marco', LOCK]],
  tracks: [
    ['.face', [[0, { opacity: 0, transform: 'scale(.3)' }, 'cubic-bezier(.3, 1.5, .5, 1)'], [420, { opacity: 1, transform: 'scale(.94)' }, SOFT], [LOCK - 120, { opacity: 1, transform: 'scale(.9)' }, IN], [LOCK, { opacity: 1, transform: 'scale(1)' }]]],
    ['.medal-ring', [[380, { opacity: 0, transform: 'scale(3.3) rotate(-250deg)' }, 'cubic-bezier(.3, .2, .5, 1)'], [620, { opacity: 1, transform: 'scale(2.5) rotate(-170deg)' }, 'cubic-bezier(.3, .2, .4, 1)'], [1120, { opacity: 1, transform: 'scale(1.3) rotate(8deg)' }, IN], [LOCK, { opacity: 1, transform: 'scale(1) rotate(0deg)' }]]],
    ['.medal-holo, .medal-sheen, .medal-spark, .spirit-clouds', [[0, { visibility: 'hidden' }, 'step-end'], [LOCK + 200, { visibility: 'visible' }]]],
    ['.scene-body', [[LOCK, { transform: 'scale(1)' }, OUT], [LOCK + 70, { transform: 'scale(.87) rotate(3deg)' }, OUT], [LOCK + 240, { transform: 'scale(1.09) rotate(-2deg)' }, SOFT], [LOCK + 410, { transform: 'scale(.97) rotate(1deg)' }, SOFT], [LOCK + 560, { transform: 'scale(1) rotate(0deg)' }]]],
  ],
}
export const FrameScene = ({ children }: { children: ReactNode }) => (
  <Scene className="scene-frame" script={FRAME}><Burst at={LOCK} /><span className="scene-body">{children}</span></Scene>
)
