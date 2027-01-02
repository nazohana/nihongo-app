import { useState } from 'react'
import { reelScene } from '../lib/animos'
import { Animo } from './Animo'

export type StopKind = 'hecha' | 'omamori' | 'fin'
const TEXT: Record<StopKind, { title: string; text: string; go: string }> = {
  hecha: { title: '¡Has terminado la carta!', text: 'Mira el resultado para seguir con la siguiente.', go: 'Ver el resultado' },
  omamori: { title: 'Te espera un omamori', text: 'Ábrelo para seguir con la siguiente carta.', go: 'Abrir el omamori' },
  fin: { title: '¡Has hecho todo lo que tienes abierto!', text: 'En la Ruta puedes ver lo recorrido y lo que falta por abrir.', go: 'Ir a la Ruta' },
}
/** Último reel de «En ruta»: no hay ninguna carta que hacer aquí. El de la carta terminada (`hecha`) solo sale si se ha dejado el resultado sin ver: lo normal es pasar directo a él */
export function RouteStop({ kind, on, onGo, onFree }: { kind: StopKind; /** Es el reel que se ve */ on: boolean; onGo: () => void; onFree: () => void }) {
  const [scene] = useState(() => reelScene(true, false)), { title, text, go } = TEXT[kind]
  return (
    <section className="more-like" aria-label={title}>
      <Animo scene={scene} loops={2} quiet={!on} />
      <div><h2>{title}</h2><p>{text}</p></div>
      <div className="more-like-btns">
        <button className="btn" onClick={onGo}>{go}</button>
        {kind !== 'hecha' && <button className="btn secondary" onClick={onFree}>Seguir en Libre</button>}
      </div>
    </section>
  )
}
