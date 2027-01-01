import { useState, type CSSProperties } from 'react'
import { prizeBack } from '../lib/pattern'
import { EASE, Scene, type Key, type Script } from './Scene'

const { IN, OUT, SOFT, PUSH } = EASE
/** El ojo sin pintar (scripts/daruma.py): su centro y su ancho, en partes del muñeco */
const EYE = { x: .3256, y: .316, w: .2442 }
/** Lo más que se acerca la cámara: el muñeco se dibuja a ese tamaño y de normal se ve reducido, para que de cerca no salga borroso */
const NEAR = 4.8, REST = 1 / NEAR, FAR = REST * .46
/** Lo que se acerca en esta pantalla: que el ojo ocupe buena parte de ella. El ancho del muñeco es el de scene.css */
const close = () => Math.min(1, (.42 * Math.min(innerWidth, innerHeight * .6)) / (EYE.w * Math.min(240, innerWidth * .6, innerHeight * .29)) / NEAR)
/** Cuándo toca el suelo, se impulsa para flotar, se le pinta el ojo, lo guiña y se aleja la cámara */
const LAND = 700, LIFT = 2250, PAINT = 4100, WINK = 4950, BACK = 5900, END = 6900
const at = (k: number, near?: boolean) => ({ transform: near ? `translate(${(.5 - EYE.x) * 100 * k}%, ${(.5 - EYE.y) * 100 * k}%) scale(${k})` : `translate(0%, 0%) scale(${k})` })
const y = (v: number) => ({ transform: `translateY(${v}%)` })
/** Ancho y alto: se aplasta al tocar el suelo y antes de saltar, y se estira al caer y al subir */
const s = (w: number, h: number) => ({ transform: `scale(${w}, ${h})` })
const r = (v: number) => ({ transform: `rotate(${v}deg)` })
const eye = (w: number, h: number, opacity = 1) => ({ ...s(w, h), opacity })
const wink = (t: number): Key[] => [[t - 90, eye(1, 1), SOFT], [t - 1, eye(1.08, .06), 'step-end'], [t, eye(1.08, .06, 0), 'step-end'], [t + 430, eye(1.08, .06), OUT], [t + 560, eye(.95, 1.1), SOFT], [t + 700, eye(1, 1)]]

const script = (near = close()): Script => ({
  ms: END, sounds: [['daruma', 0], ['racha', BACK + 500]],
  tracks: [
    // La cámara: plano general, plano detalle del ojo vacío y vuelta
    ['.dm-cam', [[0, at(FAR)], [LIFT + 80, at(FAR), PUSH], [LIFT + 1350, at(near, true)], [BACK, at(near, true), PUSH], [END - 200, at(REST * 1.04), SOFT], [END, at(REST)]]],
    ['.dm-back', [[0, s(1, 1)], [LIFT + 80, s(1, 1), PUSH], [LIFT + 1350, s(1.7, 1.7)], [BACK, s(1.7, 1.7), PUSH], [END, s(1, 1)]]],
    // Cae desde fuera, da dos botes cada vez más bajos y se queda flotando
    ['.dm-fall', [[0, y(-560), IN], [LAND, y(0)], [LAND + 90, y(0), OUT], [LAND + 340, y(-27), IN], [LAND + 580, y(0)], [LAND + 650, y(0), OUT], [LAND + 780, y(-7), IN], [LAND + 900, y(0)], [LIFT, y(0), OUT], [LIFT + 500, y(-9), SOFT], [LIFT + 1500, y(-4), SOFT], [LIFT + 2600, y(-6), SOFT], [BACK, y(-4), SOFT], [END, y(0)]]],
    ['.dm-body', [
      [0, s(1, 1)], [200, s(.97, 1.04)], [LAND, s(.91, 1.12), OUT], [LAND + 60, s(1.2, .76), OUT], [LAND + 170, s(.92, 1.11), SOFT], [LAND + 340, s(1, 1), SOFT], [LAND + 580, s(.96, 1.06), OUT], [LAND + 630, s(1.1, .88), OUT], [LAND + 740, s(.97, 1.04), SOFT], [LAND + 900, s(1, 1), OUT], [LAND + 940, s(1.04, .95), SOFT], [LAND + 1080, s(1, 1)],
      // Se agacha antes de echar a flotar
      [LIFT - 260, s(1, 1), SOFT], [LIFT - 50, s(1.11, .87), OUT], [LIFT + 130, s(.93, 1.1), SOFT], [LIFT + 420, s(1.01, .99), SOFT], [LIFT + 620, s(1, 1)],
      [PAINT + 40, s(1, 1), OUT], [PAINT + 110, s(1.015, .98), SOFT], [PAINT + 300, s(1, 1)], [WINK - 60, s(1, 1), OUT], [WINK + 60, s(1.03, .965), SOFT], [WINK + 430, s(1.03, .965), OUT], [WINK + 580, s(.985, 1.015), SOFT], [WINK + 740, s(1, 1)]]],
    // Como un tentetieso al caer y, ya flotando, 5 grados muy despacio
    ['.dm-turn', [[0, r(-7)], [LAND, r(0), OUT], [LAND + 340, r(5), SOFT], [LAND + 580, r(0), OUT], [LAND + 760, r(-4), SOFT], [LAND + 980, r(3), SOFT], [LAND + 1180, r(-1.5), SOFT], [LAND + 1330, r(0)], [LIFT + 500, r(0), 'cubic-bezier(.35, 0, .65, 1)'], [BACK, r(5), SOFT], [END, r(0)]]],
    ['.scene-shadow', [[0, { opacity: 0, transform: 'scale(.25)' }, IN], [LAND, { opacity: 1, transform: 'scale(1)' }, OUT], [LAND + 340, { opacity: .6, transform: 'scale(.8)' }, IN], [LAND + 580, { opacity: 1, transform: 'scale(1)' }], [LIFT, { opacity: 1, transform: 'scale(1)' }, OUT], [LIFT + 700, { opacity: .35, transform: 'scale(.72)' }], [BACK, { opacity: .35, transform: 'scale(.72)' }, SOFT], [END, { opacity: 1, transform: 'scale(1)' }]]],
    // El ojo coge aire, la pupila salta de golpe y guiña
    ['.dm-eye', [[PAINT - 170, eye(1, 1), SOFT], [PAINT - 20, eye(.93, .84), OUT], [PAINT + 120, eye(1.07, 1.1), SOFT], [PAINT + 290, eye(1, 1)], ...wink(WINK)]],
    ['.dm-pupil', [[0, s(0, 0)], [PAINT, s(0, 0), OUT], [PAINT + 130, s(1.32, 1.32), SOFT], [PAINT + 260, s(.88, .88), SOFT], [PAINT + 380, s(1, 1)]]],
    ['.dm-lid', [[0, { opacity: 0 }, 'step-end'], [WINK, { opacity: 1 }, 'step-end'], [WINK + 430, { opacity: 0 }]]],
    ['.dm-star', [[WINK + 20, { opacity: 1, transform: 'scale(0) rotate(-40deg)' }, OUT], [WINK + 230, { opacity: 1, transform: 'scale(1) rotate(10deg)' }, IN], [WINK + 560, { opacity: 1, transform: 'scale(0) rotate(50deg)' }]]],
  ],
})

/**
 * El protector de racha: un muñeco daruma con un solo ojo pintado, como manda la tradición hasta que se cumple el deseo. Cae de arriba, pequeño, y rebota; la cámara se acerca a su ojo vacío mientras flota, y ahí se le pinta la pupila y lo guiña.
 * Dibujos: scripts/daruma.py
 */
export const Daruma = () => {
  const [play] = useState(() => script())
  return (
    <Scene className="daruma" script={play}>
      <i className="dm-back" style={prizeBack('protector')} />
      <span className="dm-cam" style={{ '--near': NEAR } as CSSProperties}>
        <i className="scene-shadow" />
        <span className="dm-fall"><span className="dm-float"><span className="dm-turn"><span className="dm-body">
          <img src="./shop/daruma.webp" alt="" draggable={false} />
          <span className="dm-eye-at" style={{ left: `${EYE.x * 100}%`, top: `${EYE.y * 100}%`, width: `${EYE.w * 100}%` }}>
            <span className="dm-eye"><img src="./shop/daruma-ojo.webp" alt="" draggable={false} /><svg className="dm-pupil" viewBox="-86 -86 172 172"><path d="M37 2C39 22 24 38 2 38S-38 23 -37 1-20-38 1-37 36-19 37 2Z" /></svg></span>
            <svg className="dm-lid" viewBox="-86 -86 172 172"><path d="M-68 20C-42-28 42-28 68 20" /></svg>
            <svg className="dm-star" viewBox="-50 -50 100 100"><path d="M0-48C5-12 12-5 48 0 12 5 5 12 0 48-5 12-12 5-48 0-12-5-5-12 0-48Z" /></svg>
          </span>
        </span></span></span></span>
      </span>
    </Scene>
  )
}
