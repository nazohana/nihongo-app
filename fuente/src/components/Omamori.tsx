import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { BADGE_WEEKS } from '../data/badges'
import { Ja } from '../lib/furigana'
import { clearOmamori, useOmamori } from '../lib/pearls'
import { CountUp, PearlRain } from './Pearls'
import './shop.css'

/** Cuánto dura cada paso; los mismos tiempos están en shop.css. */
const OPEN_MS = 1500, OUT_MS = 480

/**
 * Omamori del final de un test. Al tocarlo se rompe el lazo y sale la oración; después sube y se va, y desde abajo llega el premio:
 * perlas o un mensaje de suerte (lib/pearls.ts).
 */
export function OmamoriModal({ onClose, onShop }: { onClose: () => void; onShop: () => void }) {
  const now = useOmamori()
  const gift = useRef(now).current // el que se abre no cambia aunque se vacíe el pendiente
  const [phase, setPhase] = useState<'idle' | 'open' | 'out' | 'prize'>('idle')
  const [at, setAt] = useState<CSSProperties>({})
  useEffect(() => {
    if (phase !== 'open' && phase !== 'out') return
    const t = setTimeout(() => setPhase(phase === 'open' ? 'out' : 'prize'), phase === 'open' ? OPEN_MS : OUT_MS)
    return () => clearTimeout(t)
  }, [phase])
  const close = () => { clearOmamori(); onClose() }
  const prize = phase === 'prize'
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  if (!gift) return null
  const week = (BADGE_WEEKS.filter((w) => w.id <= gift.week).pop() ?? BADGE_WEEKS[0]).id
  const open = (e: MouseEvent<HTMLButtonElement>) => {
    if (phase !== 'idle') return
    const r = e.currentTarget.getBoundingClientRect()
    // Con el teclado no hay punto de toque: la onda sale del centro
    setAt(e.detail ? { left: e.clientX - r.left, top: e.clientY - r.top } : { left: '50%', top: '55%' })
    setPhase('open')
  }
  const [jp, es] = gift.prayer.split('|')
  const n = gift.pearls
  return (
    <div className="modal party omamori-modal" role="dialog" aria-modal="true" aria-label={prize ? 'Tu premio' : 'Un omamori para ti'}>
      {!prize ? (
        <div className={`omamori-stage is-${phase}`}>
          <h2>¡Un omamori para ti!</h2>
          <button className="omamori" onClick={open} autoFocus aria-label="Abrir el omamori">
            <span className="omamori-float">
              <span className="omamori-paper" aria-hidden><span lang="ja">おいのり</span></span>
              <img className="omamori-body" src={`./badges/${week}/omamori.webp`} alt="" draggable={false} />
              <img className="omamori-lace left" src="./shop/lazo.webp" alt="" draggable={false} />
              <img className="omamori-lace right" src="./shop/lazo.webp" alt="" draggable={false} />
            </span>
            {phase !== 'idle' && [0, 1, 2].map((i) => <span key={i} className="ripple" style={{ ...at, animationDelay: `${i * 0.14}s` }} />)}
          </button>
          <p className="omamori-hint">Tócalo para abrirlo</p>
        </div>
      ) : (
        <div className="modal-card party-card omamori-prize">
          <div className="party-body">
            {n > 0 ? (
              <>
                <PearlRain count={Math.min(6, n)} />
                <h2 aria-label={`${n} perlas`}>+<CountUp to={n} /> perlas</h2>
                <p className="party-text">{n > 5 ? '¡Qué buen trabajo! Úsalas en la tienda para conseguir piezas del puzzle, avatares y canciones.' : 'Esta vez ha costado, pero el esfuerzo también tiene premio.'}</p>
              </>
            ) : (
              <>
                <p className="party-jp" lang="ja">おいのり</p>
                <div className="prayer"><Ja text={jp} /></div>
                <p className="party-text">{es}</p>
              </>
            )}
          </div>
          <button className="btn primary wide" autoFocus onClick={close}>{n > 0 ? '¡Genial!' : '¡Gracias!'}</button>
          {n > 0 && <button className="link promo-later" onClick={() => { clearOmamori(); onShop() }}>Ir a la tienda</button>}
        </div>
      )}
    </div>
  )
}
