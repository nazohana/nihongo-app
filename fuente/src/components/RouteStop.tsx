import { useEffect, useState } from 'react'
import { sceneOf } from '../lib/animos'
import { Animo } from './Animo'

export type StopKind = 'hecha' | 'omamori' | 'fin'
const TEXT: Record<StopKind, { title: string; text: string; go: string }> = {
  hecha: { title: '¡Has terminado la carta!', text: 'Mira el resultado para seguir con la siguiente.', go: 'Ver el resultado' },
  omamori: { title: 'Te espera un omamori', text: 'Ábrelo en la Ruta para seguir con la siguiente carta.', go: 'Ir a la Ruta' },
  fin: { title: '¡Has hecho todo lo que tienes abierto!', text: 'En la Ruta puedes ver lo recorrido y lo que falta por abrir.', go: 'Ir a la Ruta' },
}
/** Lo que se ve el espíritu antes de abrir solo el resultado, en ms */
const OPEN_MS = 1500

/** Último reel de «En ruta»: la carta está terminada, o no hay ninguna que hacer aquí */
export function RouteStop({ kind, on, auto, onGo, onFree }: { kind: StopKind; /** Es el reel que se ve */ on: boolean; /** Se llega tras responder la última: el resultado se abre solo */ auto: boolean; onGo: () => void; onFree: () => void }) {
  const [scene] = useState(() => sceneOf('contento')), { title, text, go } = TEXT[kind]
  useEffect(() => {
    if (!on || !auto) return
    const t = setTimeout(onGo, OPEN_MS)
    return () => clearTimeout(t)
  }, [on, auto])
  return (
    <section className="more-like" aria-label={title}>
      <Animo scene={scene} loops={2} />
      <div><h2>{title}</h2><p>{text}</p></div>
      <div className="more-like-btns">
        <button className="btn" onClick={onGo}>{go}</button>
        {kind !== 'hecha' && <button className="btn secondary" onClick={onFree}>Seguir en Libre</button>}
      </div>
    </section>
  )
}
