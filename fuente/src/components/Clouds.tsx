import { memo, type CSSProperties } from 'react'
import { seeded } from '../lib/random'
import './clouds.css'

/**
 * Nubes espirituales que se enroscan a los lados de un avatar y sobresalen, por encima de su marco. Cuanto más cuesta conseguir el espíritu, más nube y más color:
 *   1  el gato y los de cada semana: una voluta crema a cada lado
 *   2  los de la tienda: otra pequeña de un segundo color
 *   3  los del camino de niveles: nubes de tres colores y una nubecita más
 *   4  las leyendas: más grandes y con nubecitas a los dos lados
 * Dentro de cada grado, la altura, el tamaño y la forma cambian con el espíritu, y son siempre los mismos para él. Dibujos: scripts/nubes_avatar.py.
 */
type Art = 'crema' | 'salmon' | 'mostaza' | 'tres'
/** Ancho de cada dibujo entre su alto */
const RATIO: Record<Art, [i: number, d: number]> = { crema: [.461, .497], salmon: [.461, .497], mostaza: [.461, .497], tres: [.481, .475] }
interface Puff { art: Art; /** -1 izquierda, 1 derecha */ side: number; /** Alto y centro, en % del círculo */ h: number; y: number }

export const cloudGrade = (photo = '') => (photo.startsWith('leyenda/') ? 4 : photo.startsWith('nivel/') ? 3 : photo.startsWith('tienda/') ? 2 : 1)

function puffs(photo: string, rnd: () => number, buttons: boolean): Puff[] {
  const grade = cloudGrade(photo), side = rnd() < .5 ? -1 : 1, vary = (v: number, by: number) => v + (rnd() - .5) * 2 * by
  const pair = (art: Art, h: number): Puff[] => [side, -side].map((s, i) => ({ art, side: s, h: vary(i ? h * .9 : h, 3), y: vary(i ? 54 : 61, 4) }))
  const color = (): Art => (rnd() < .5 ? 'salmon' : 'mostaza')
  // Las pequeñas van antes, para quedar por detrás de las grandes
  if (grade === 1) return pair('crema', 43)
  if (grade === 2) {
    const c = color(), up = rnd() < .5, low = (y: number) => (buttons ? 36 : y) // abajo la taparían los botones
    return [{ art: c, side, h: vary(29, 2), y: up ? 33 : low(85) }, { art: c, side: -side, h: vary(24, 2), y: up ? low(80) : 28 }, ...pair('crema', 45)]
  }
  if (grade === 3) return [{ art: 'crema', side, h: vary(30, 2), y: 29 }, ...pair('tres', 51)]
  return [
    { art: 'mostaza', side, h: 33, y: 27 }, { art: 'crema', side: -side, h: 31, y: 24 },
    { art: 'crema', side, h: 28, y: 89 }, { art: 'salmon', side: -side, h: 29, y: 85 }, ...pair('tres', 54),
  ]
}

/** photo: de quién son. up: cuánto suben, en % del círculo, si debajo hay botones. */
export const Clouds = memo(function Clouds({ photo = '', up = 0 }: { photo?: string; up?: number }) {
  const rnd = seeded(`nubes/${photo}`)
  return (
    <span className="spirit-clouds" aria-hidden>
      {puffs(photo, rnd, up > 0).map(({ art, side, h, y: at }, i) => {
        // Se colocan sobre el borde del círculo e inclinadas como él
        const y = at - up, off = Math.max(-46, Math.min(46, y - 50)), edge = 50 - Math.sqrt(2500 - off * off)
        const own = rnd() < .6, d = side > 0 === own // con el dibujo de su lado o con el del otro, del revés
        const w = h * RATIO[art][d ? 1 : 0], turn = Math.asin(off / 50) * 40 * side + (rnd() - .5) * 10
        const x = edge - w * .56
        const style = { [side < 0 ? 'left' : 'right']: `${x}%`, top: `${y - h / 2}%`, width: `${w}%`, height: `${h}%`, transform: `rotate(${turn.toFixed(1)}deg)${own ? '' : ' scaleX(-1)'}` } as CSSProperties
        return <img key={i} src={`./nubes/${art}-${d ? 'd' : 'i'}.webp`} alt="" draggable={false} style={style} />
      })}
    </span>
  )
})
