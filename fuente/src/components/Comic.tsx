import { useEffect, useState, type ReactNode } from 'react'
import { useBack } from '../lib/back'
import { speak, stopSpeaking } from '../lib/speech'
import type { Comic } from '../lib/stories'
import { NoSound } from './NoSound'
import { Pager } from './Pager'
import { Icon } from './ui'
import { Pic } from './VisualActs'
import { Words } from './Words'
import './comic.css'

/** Lo que se lee antes de un quiz, página a página: barra con título y progreso, páginas que se deslizan y botones */
export function PageReader({ title, count, next, last, onExit, onDone, render }: {
  title: string; count: number; /** Botón para seguir */ next: string; /** Botón de la última */ last: string
  onExit: () => void; onDone: () => void; render: (i: number, active: boolean) => ReactNode
}) {
  const [view, setView] = useState(0)
  useEffect(() => stopSpeaking, [])
  const end = view === count - 1
  const go = (dir: 1 | -1) => { stopSpeaking(); setView(view + dir) }
  const leave = (f: () => void) => () => { stopSpeaking(); f() }
  useBack(true, leave(onExit))
  return (
    <div className="quiz">
      <header className="quiz-head">
        <button className="icon-btn" onClick={leave(onExit)} aria-label="Salir">✕</button>
        <h2 className="story-title">{title}</h2>
        <div className="bar"><div style={{ width: `${((view + 1) / count) * 100}%` }} /></div>
        <span className="muted">{view + 1}/{count}</span>
      </header>
      <Pager view={view} pages={Array.from({ length: count }, (_, i) => i)} canPrev={view > 0} canNext={!end} onMove={go} render={(i) => <div className="quiz-body story">{render(i, i === view)}</div>} />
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
  useEffect(() => { if (!active) setEs(false) }, [active])
  const show = <button className="link hint-btn" onClick={() => setEs(true)}>Ver traducción</button>
  return (
    <>
      {children}
      <div className="prompt prompt-ja story-text">
        <Words text={page.jp} revealed ctx={page} />
        {!scroll && <button className="mini-play" onClick={() => speak(page.jp)} aria-label="Escuchar"><Icon name="audio" size={22} /></button>}
      </div>
      {scroll ? <>
        {es && <p className="context">{page.es}</p>}
        <div className="story-listen">
          <button className="play" onClick={() => speak(page.jp)}><Icon name="audio" size={22} /> Escuchar</button>
          <button className="play slow" onClick={() => speak(page.jp, 0.55)}>🐢 Lento</button>
        </div>
        <div className="story-links">{!es && show}{active && <NoSound />}</div>
      </> : <>
        {active && <NoSound />}
        {es ? <p className="context">{page.es}</p> : show}
      </>}
    </>
  )
}

/** Pergamino vertical, enrollado hasta que su página llega a la pantalla: entonces se desenrolla y enseña su parte de la historia */
export function StoryScroll({ active, children }: { active: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  // Un fotograma después de pintarlo enrollado; si no, la primera página saldría ya abierta
  useEffect(() => {
    if (!active) { setOpen(false); return }
    let b = 0
    const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setOpen(true)) })
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b) }
  }, [active])
  return (
    <div className={`story-scroll ${open ? 'is-open' : ''}`}>
      <div className="story-clip"><div className="story-paper"><div className="story-in">{children}</div></div></div>
      <i className="story-rod" aria-hidden /><i className="story-rod is-foot" aria-hidden />
    </div>
  )
}

/** Las 4 páginas de la historieta; al acabar se pasa al quiz. */
export function ComicReader({ comic: { pages, title, scroll }, onExit, onDone }: { comic: Comic; onExit: () => void; onDone: () => void }) {
  return (
    <PageReader title={title} count={pages.length} next={scroll ? 'Continuar' : 'Siguiente'} last="Empezar el quiz" onExit={onExit} onDone={onDone} render={(i, active) => {
      const p = pages[i]
      const page = (
        <StoryPage page={p} active={active} scroll={scroll}>
          <div className="story-pic">
            <Pic id={p.pic} />
            {p.inset && <span className="story-inset"><Pic id={p.inset} /></span>}
          </div>
        </StoryPage>
      )
      return scroll ? <StoryScroll active={active}>{page}</StoryScroll> : page
    }} />
  )
}
