import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { StartQuiz } from '../App'
import { useBack } from '../lib/back'
import { Es, Ja } from '../lib/furigana'
import { patternOf } from '../lib/pattern'
import { rateOf, reelQuiz, reelsOf, type Reel } from '../lib/reels'
import { getState, useStore } from '../lib/store'
import { ImgTag } from './ui'
import { WeeklyModule } from './Weekly'
import './reels.css'

const Text = ({ text }: { text: string }) => (text.includes('{') ? <Ja text={text} /> : <Es text={text} />)
const Art = ({ reel }: { reel: Reel }) => <span className={`reel-art ${reel.cut ? 'cut' : ''}`}><img src={reel.img} alt="" loading="lazy" draggable={false} /><ImgTag text={reel.tag} /></span>

/** Cuántos se ven en la fila; a pantalla completa se sigue con los demás */
const IN_ROW = 5

/** Módulo de Home: una fila de reels. Al tocar uno se abren a pantalla completa, por ese. */
export function ReelsSection({ start }: { start: StartQuiz }) {
  const [reels] = useState(() => reelsOf(getState()))
  const [at, setAt] = useState<number | null>(null)
  return (
    <>
      <WeeklyModule place="reels" row title="¿Qué te apetece estudiar?" text="Navega a través de los reels y para donde te interese más." onOpen={() => setAt(0)}>
        {reels.slice(0, IN_ROW).map((r, i) => (
          <button key={r.id} className="weekly-card reel-card" style={patternOf(r.back)} onClick={() => setAt(i)}>
            <Art reel={r} />
            <span className="reel-name"><Text text={r.title.replace(/ \(.*\)$/, '')} /></span>
          </button>
        ))}
      </WeeklyModule>
      {at !== null && <ReelsView reels={reels} from={at} start={start} onClose={() => setAt(null)} />}
    </>
  )
}

/** A pantalla completa: cada gesto hacia arriba pasa al siguiente. Se queda debajo del test, para seguir por ahí al acabarlo. */
function ReelsView({ reels, from, start, onClose }: { reels: Reel[]; from: number; start: StartQuiz; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [now, setNow] = useState(from)
  const state = useStore((s) => s)
  useBack(true, onClose)
  useLayoutEffect(() => { const el = box.current!; el.scrollTop = from * el.clientHeight }, [from])
  // Al girar la pantalla cambia el alto: se queda en el mismo
  const seen = useRef(from)
  useEffect(() => {
    const el = box.current!, watch = new ResizeObserver(() => { el.scrollTop = seen.current * el.clientHeight })
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const onScroll = () => { const el = box.current!, i = Math.round(el.scrollTop / el.clientHeight); if (i !== seen.current) { seen.current = i; setNow(i) } }
  const onKey = (e: React.KeyboardEvent) => {
    const dir = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    box.current!.scrollTo({ top: (now + dir) * box.current!.clientHeight, behavior: 'smooth' })
  }
  return createPortal(
    <div className="reels" role="dialog" aria-modal="true" aria-label="Reels para elegir qué estudiar" onKeyDown={onKey}>
      <div className="reels-box" ref={box} onScroll={onScroll} tabIndex={-1}>
        {reels.map((r, i) => (
          <section key={r.id} className={`reel ${i === now ? 'on' : ''}`} style={patternOf(r.back)} aria-hidden={i !== now}>
            {/* Los de al lado ya están listos; los demás se montan al acercarse */}
            {Math.abs(i - now) < 3 && <div className="reel-in">
              <Art reel={r} />
              <span className="reel-over">{r.over}{r.done(state) && <b>✓ Hecha</b>}</span>
              <h2><Text text={r.title} /></h2>
              <p className="reel-text"><Text text={r.text} /></p>
              <button className="btn primary wide" tabIndex={i === now ? 0 : -1} onClick={() => start(reelQuiz(r, getState()))}>Estudiar {r.what}</button>
              <p className="reel-rate">Acierto medio estimado: <b>{rateOf(r)}%</b></p>
            </div>}
          </section>
        ))}
      </div>
      <button className="icon-btn reels-close" autoFocus onClick={onClose} aria-label="Cerrar">✕</button>
      {now === from && now < reels.length - 1 && <span className="reels-hint" aria-hidden>Desliza hacia arriba</span>}
    </div>, document.querySelector('.app')!)
}
