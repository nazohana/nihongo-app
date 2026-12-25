import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './sparks.css'

/** Rayitos alrededor de la barra: posición a lo largo (%), arriba o abajo, giro y retraso (s) */
const BOLTS: [x: number, side: 'up' | 'down', turn: number, delay: number][] = [
  [26, 'up', -14, 0], [48, 'down', 165, .8], [72, 'up', 16, 1.5], [9, 'up', -22, 1.9], [14, 'down', 190, 1.2], [35, 'down', 200, .4], [52, 'up', 6, 1], [68, 'down', 155, 1.7], [83, 'up', 24, .6],
]

/** La barra parece electrificada mientras hay un X2 o un X3. Va dentro de un contenedor con la barra. Solo se anima a la vista (sparks.css la para también detrás de un test). */
export function Sparks({ few }: { few?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting))
    o.observe(ref.current!)
    return () => o.disconnect()
  }, [])
  return (
    <span ref={ref} className={`sparks ${few ? 'few' : ''} ${seen ? 'on' : ''}`} aria-hidden>
      {BOLTS.slice(0, few ? 3 : undefined).map(([x, side, turn, delay]) => (
        <svg key={x} className={side} viewBox="-1.5 -1.5 15 21" style={{ left: `${x}%`, rotate: `${turn}deg`, animationDelay: `${delay}s` } as CSSProperties}>
          <path d="M7 0 .5 10.2h4.6L3.6 18l7.9-11H6.9L9.6 0Z" />
        </svg>
      ))}
    </span>
  )
}
