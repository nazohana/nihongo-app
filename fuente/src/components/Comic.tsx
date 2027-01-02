import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useBack } from '../lib/back'
import { speak, stopSpeaking } from '../lib/speech'
import { quizPattern } from '../lib/quizLook'
import type { Comic } from '../lib/stories'
import { NoSound } from './NoSound'
import { Pager } from './Pager'
import { Icon, TranslateBtn } from './ui'
import { Pic } from './VisualActs'
import { hideWordTip, Words } from './Words'
import './quiz-reel.css'
import './comic.css'

/** Lo que se lee antes de un quiz, página a página, sobre la misma trama que sus preguntas: barra con título y progreso, páginas que se deslizan y botones */
export function PageReader({ scope, title, count, next, last, scroll, onExit, onDone, render }: {
  /** En un solo pergamino, en vez de páginas sueltas */ scroll?: boolean
  scope: string; title: string; count: number; /** Botón para seguir */ next: string; /** Botón de la última */ last: string
  onExit: () => void; onDone: () => void; render: (i: number, active: boolean) => ReactNode
}) {
  const [view, setView] = useState(0)
  useEffect(() => stopSpeaking, [])
  const end = view === count - 1
  const go = (dir: 1 | -1) => { stopSpeaking(); setView(view + dir) }
  const leave = (f: () => void) => () => { stopSpeaking(); f() }
  useBack(true, leave(onExit))
  return (
    <div className={`quiz ${scroll ? 'tale-reader' : 'as-reel'}`} style={quizPattern(scope)}>
      <header className="quiz-head">
        <button className="icon-btn" onClick={leave(onExit)} aria-label="Salir">✕</button>
        <h2 className="story-title">{title}</h2>
        <div className="bar"><div style={{ width: `${((view + 1) / count) * 100}%` }} /></div>
        <span className="muted">{view + 1}/{count}</span>
      </header>
      {scroll ? <StoryScroll view={view} count={count} onMove={go} render={render} />
        : <Pager view={view} pages={Array.from({ length: count }, (_, i) => i)} canPrev={view > 0} canNext={!end} onMove={go} render={(i) => <div className="quiz-body story">{render(i, i === view)}</div>} />}
      <div className="quiz-action story-nav">
        {view > 0 && <button className="btn" onClick={() => go(-1)}>Anterior</button>}
        <button className="btn primary" onClick={end ? leave(onDone) : () => go(1)}>{end ? last : next}</button>
      </div>
    </div>
  )
}

/** Dibujo, texto con su altavoz y traducción de una página. Al salir de ella, la traducción se vuelve a esconder. */
export function StoryPage({ page, active, scroll, children }: { page: { jp: string; es: string }; active: boolean; /** En el pergamino: los botones de escuchar van debajo, y también despacio */ scroll?: boolean; /** El dibujo */ children: ReactNode }) {
  const [es, setEs] = useState(false)
  const said = useRef<HTMLParagraphElement>(null)
  useEffect(() => { if (!active) setEs(false) }, [active])
  // Si queda por debajo de lo que se ve, sube hasta leerse
  useEffect(() => { if (es) said.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [es])
  const translate = <TranslateBtn on={es} onToggle={() => setEs(!es)} />, meaning = es && <p ref={said} className="context">{page.es}</p>
  return (
    <>
      {children}
      <div className="prompt prompt-ja story-text">
        <Words text={page.jp} revealed ctx={page} />
        {!scroll && <button className="mini-play" onClick={() => speak(page.jp)} aria-label="Escuchar"><Icon name="audio" size={22} /></button>}
      </div>
      {scroll ? <>
        <div className="story-listen">
          <button className="play" onClick={() => speak(page.jp)}><Icon name="audio" size={22} /> Escuchar</button>
          <button className="play slow" onClick={() => speak(page.jp, 0.55)}>🐢 Lento</button>
          {translate}
        </div>
        {/* Debajo de los botones, para que no se muevan al enseñarla */}
        {meaning}
        <div className="story-links"><NoSound /></div>
      </> : <>
        {translate}
        {meaning}
        <div className="story-links">{active && <NoSound />}</div>
      </>}
    </>
  )
}

/** Lo que tarda el papel en correr hasta la página siguiente, y en desenrollarse la primera vez */
const RUN = 1000, OPEN = 1700
/**
 * Un solo pergamino, tan largo como toda la historia. La primera página tiene el rodillo de arriba, la última, el de abajo, y donde sigue el papel se desvanece.
 * Al cambiar de página, el papel corre desde donde estaba: mientras, están montadas la que se va y la que llega, una encima de otra; en reposo, solo la actual, que se desliza si no cabe.
 */
function StoryScroll({ view, count, onMove, render }: { view: number; count: number; onMove: (dir: 1 | -1) => void; render: (i: number, active: boolean) => ReactNode }) {
  const [at, setAt] = useState<{ view: number; from?: number }>({ view })
  const [opening, setOpening] = useState(true)
  const box = useRef<HTMLDivElement>(null), strip = useRef<HTMLDivElement>(null)
  /** Lo deslizada que está la página actual */
  const top = useRef(0)
  /** A qué altura del papel empieza cada página, para que la textura siga de una a otra */
  const starts = useRef<number[]>([0])
  const touch = useRef<{ x: number; y: number; head: boolean; foot: boolean } | null>(null)
  if (at.view !== view) { setAt({ view, from: at.view }); setOpening(false) }

  useEffect(() => { const t = setTimeout(() => setOpening(false), OPEN); return () => clearTimeout(t) }, [])
  useLayoutEffect(() => {
    if (at.from === undefined) return
    const el = strip.current!, parts = [...el.children] as HTMLElement[], down = at.view > at.from
    const tall = parts[0].offsetHeight, was = top.current, s = starts.current
    if (down) s[at.view] = s[at.from] + tall
    else s[at.view] = s[at.from] - tall
    parts.forEach((p, i) => p.style.setProperty('--from', `${-s[Math.min(at.view, at.from!) + i]}px`))
    box.current!.scrollTop = top.current = 0
    const run = el.animate([{ transform: `translateY(${-(down ? was : tall + was)}px)` }, { transform: `translateY(${down ? -tall : 0}px)` }],
      { duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : RUN, easing: 'cubic-bezier(.45, .05, .25, 1)', fill: 'forwards' })
    run.onfinish = () => setAt((x) => (x === at ? { view: x.view } : x))
    // Se quita a la vez que la página que se ha ido, antes de pintar
    return () => run.cancel()
  }, [at])

  const shown = at.from === undefined ? [at.view] : [at.view, at.from].sort((a, b) => a - b)
  const last = count - 1
  return (
    <div className={`tale-stage ${opening ? 'is-opening' : ''} ${at.view > 0 ? 'fade-head' : ''} ${at.view < last ? 'fade-foot' : ''}`}
      // Se pasa de página deslizando de lado, o hacia arriba o abajo cuando ya se ha llegado al borde de la actual
      onTouchStart={(e) => { const t = e.touches[0], b = box.current!; touch.current = e.touches.length > 1 ? null : { x: t.clientX, y: t.clientY, head: b.scrollTop <= 1, foot: b.scrollTop + b.clientHeight >= b.scrollHeight - 1 } }}
      onTouchEnd={(e) => {
        const t = touch.current, c = e.changedTouches[0]
        touch.current = null
        if (!t || at.from !== undefined) return
        const dx = c.clientX - t.x, dy = c.clientY - t.y, side = Math.abs(dx) > Math.abs(dy) * 1.2
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 60) return
        const dir = (side ? dx : dy) < 0 ? 1 : -1
        if (!side && !(dir > 0 ? t.foot : t.head)) return
        if (dir > 0 ? view < last : view > 0) { hideWordTip(); onMove(dir) }
      }}>
      <div className="tale-clip">
        <div ref={box} className="tale-view" style={at.from === undefined ? undefined : { overflow: 'hidden' }} onScroll={(e) => { top.current = e.currentTarget.scrollTop }}>
          <div ref={strip}>
            {shown.map((i) => (
              <section key={i} className={`story story-scroll ${i === 0 ? 'is-first' : ''} ${i === last ? 'is-last' : ''}`} inert={i !== at.view}>
                <div className="story-in">{render(i, i === at.view)}</div>
                {i === 0 && <i className="story-rod" aria-hidden />}{i === last && <i className="story-rod is-foot" aria-hidden />}
              </section>
            ))}
          </div>
        </div>
      </div>
      {opening && <i className="tale-roll" aria-hidden />}
    </div>
  )
}

/** Las 4 páginas de la historieta; al acabar se pasa al quiz. */
export function ComicReader({ scope, comic: { pages, title, scroll }, onExit, onDone }: { scope: string; comic: Comic; onExit: () => void; onDone: () => void }) {
  return (
    <PageReader scope={scope} scroll={scroll} title={title} count={pages.length} next={scroll ? 'Continuar' : 'Siguiente'} last="Empezar el quiz" onExit={onExit} onDone={onDone} render={(i, active) => {
      const p = pages[i]
      return (
        <StoryPage page={p} active={active} scroll={scroll}>
          <div className="story-pic">
            <Pic id={p.pic} />
            {p.inset && <span className="story-inset"><Pic id={p.inset} /></span>}
          </div>
        </StoryPage>
      )
    }} />
  )
}
