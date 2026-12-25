import { useState } from 'react'
import { useBack } from '../lib/back'
import { speak, stopSpeaking } from '../lib/speech'
import type { Comic } from '../lib/stories'
import { NoSound } from './NoSound'
import { Pager } from './Pager'
import { Icon } from './ui'
import { Pic } from './VisualActs'
import { Words } from './Words'
import './comic.css'

/** Las 4 páginas de la historieta; al acabar se pasa al quiz. */
export function ComicReader({ comic, onExit, onDone }: { comic: Comic; onExit: () => void; onDone: () => void }) {
  const { pages, title } = comic
  const [view, setView] = useState(0)
  const [es, setEs] = useState(false)
  const last = view === pages.length - 1
  const go = (dir: 1 | -1) => { stopSpeaking(); setEs(false); setView(view + dir) }
  const leave = (f: () => void) => () => { stopSpeaking(); f() }
  useBack(true, leave(onExit))
  return (
    <div className="quiz">
      <header className="quiz-head">
        <button className="icon-btn" onClick={leave(onExit)} aria-label="Salir">✕</button>
        <h2 className="story-title">{title}</h2>
        <div className="bar"><div style={{ width: `${((view + 1) / pages.length) * 100}%` }} /></div>
        <span className="muted">{view + 1}/{pages.length}</span>
      </header>
      <Pager view={view} pages={pages.map((_, i) => i)} canPrev={view > 0} canNext={!last} onMove={go} render={(i) => {
        const p = pages[i]
        return (
          <div className="quiz-body story">
            <div className="story-pic">
              <Pic id={p.pic} />
              {p.inset && <span className="story-inset"><Pic id={p.inset} /></span>}
            </div>
            <div className="prompt prompt-ja story-text">
              <Words text={p.jp} revealed ctx={p} />
              <button className="mini-play" onClick={() => speak(p.jp)} aria-label="Escuchar"><Icon name="audio" size={22} /></button>
            </div>
            {i === view && <NoSound />}
            {es && i === view ? <p className="context">{p.es}</p> : <button className="link hint-btn" onClick={() => setEs(true)}>Ver traducción</button>}
          </div>
        )
      }} />
      <div className="quiz-action story-nav">
        {view > 0 && <button className="btn" onClick={() => go(-1)}>Anterior</button>}
        <button className="btn primary" onClick={last ? leave(onDone) : () => go(1)}>{last ? 'Empezar el quiz' : 'Siguiente'}</button>
      </div>
    </div>
  )
}
