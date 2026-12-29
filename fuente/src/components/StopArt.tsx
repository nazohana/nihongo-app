import { weekOf } from '../lib/badges'
import { cutOf, patternOf } from '../lib/pattern'
import type { Step } from '../lib/route'
import { omamoriImg } from './LevelPath'

const STAR = 'M0-10L2.9-3.6 9.7-3 4.6 1.6 6 8.4 0 4.9-6 8.4-4.6 1.6-9.7-3-2.9-3.6z'
/** Estrellas y rayitas, como las de los demás dibujos de Home. x, y, tamaño y color */
const STARS: [number, number, number, string][] = [[52, 84, 1, '#e9a93a'], [84, 176, .72, '#f3e3c0'], [482, 92, 1, '#e9a93a'], [452, 172, .72, '#f3e3c0'], [104, 46, .6, '#f3e3c0'], [430, 48, .6, '#e9a93a']]

/** Los dibujos del punto: el suyo, el omamori o, en el test final, los de lo aprendido en la zona */
const drawings = (step: Step) => {
  const { kind, id, topic } = step
  if (kind === 'gift') return [omamoriImg('azul', weekOf())]
  if (kind !== 'test') return [cutOf(id)]
  const [first, second] = topic.subtopics.filter((s) => !s.words)
  return [first.id, topic.id, second.id].map(cutOf)
}

/** Dibujo del módulo de la Ruta en Home para el punto que toca: su animal, que asoma por arriba */
export function StopArt({ step }: { step: Step }) {
  return (
    <span className={`stop-art ${step.kind === 'test' ? 'stop-group' : step.kind === 'gift' ? 'stop-gift' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 537 230">
        <ellipse cx="268" cy="212" rx="190" ry="15" fill="#fff6e6" fillOpacity=".14" />
        {STARS.map(([x, y, size, color]) => <path key={x} d={STAR} transform={`translate(${x} ${y}) scale(${size})`} fill={color} stroke="#463226" strokeWidth="1.6" strokeLinejoin="round" />)}
        <path d="M110 112l-24-11M104 134l-28-1M427 112l24-11M433 134l28-1" stroke="#f3e3c0" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {drawings(step).map((src) => <img key={src} src={src} alt="" />)}
    </span>
  )
}
/** Color y trama de su zona, para el fondo del módulo */
export const stopBack = (step: Step) => patternOf(step.topic.id)
