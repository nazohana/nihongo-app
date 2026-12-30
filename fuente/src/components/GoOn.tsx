import { pendingOf, type Left } from '../lib/unfinished'
import './continue.css'

/** Los botones de algo a medias: «Continuar», o «Ver nota» si está todo respondido, y «Repetir», desde la primera pregunta. En su tarjeta o, con `wide`, al pie de su página. `name`: para quien no ve */
export function GoOn({ left, name, wide }: { left: Left; name?: string; wide?: boolean }) {
  const label = pendingOf(left) ? 'Continuar' : 'Ver nota', of = (x: string) => name && `${x}: ${name}`
  if (wide) return <div className="go-wide"><button className="btn primary" onClick={left.go}>{label}</button><button className="btn outline" onClick={left.again}>Repetir</button></div>
  return (
    <span className="continue-go" onClick={(e) => e.stopPropagation()}>
      <button className="btn primary card-cta" aria-label={of(label)} onClick={left.go}>{label}</button>
      <button className="link" aria-label={of('Repetir')} onClick={left.again}>Repetir</button>
    </span>
  )
}
/** Los de un módulo de Home, cuando lo que toca está a medias */
export const moduleGo = (left: Left | undefined, button: { label: string; onClick: () => void }) => (left ? { button: { label: pendingOf(left) ? 'Continuar' : 'Ver nota', onClick: left.go }, second: { label: 'Repetir', onClick: left.again } } : { button })
