import { useEffect } from 'react'
import { KIND_NAME, legendOf, legendPic } from '../lib/legends'
import { Ja } from '../lib/furigana'
import { PageReader } from './Comic'
import './legend.css'

/** Un mito o un episodio de la historia de Japón, en español y por páginas, en un pergamino. La última son sus nombres; al acabar se pasa a las preguntas. */
export function LegendReader({ scope, onExit, onDone }: { scope: string; onExit: () => void; onDone: () => void }) {
  const legend = legendOf(scope)!, { title, jp, kind, when, pages, names } = legend
  // Que al correr el papel el dibujo siguiente ya esté
  useEffect(() => { pages.forEach((_, i) => { new Image().src = legendPic(legend, i + 1) }) }, [])
  return (
    <PageReader scope={scope} scroll title={title} count={pages.length + 1} next="Continuar" last="Ver las preguntas" onExit={onExit} onDone={onDone} render={(i) => (
      <div className="legend">
        {i === 0 && <header className="legend-head"><span>{KIND_NAME[kind]}</span><h1>{title}</h1><p lang="ja"><Ja text={jp} /></p></header>}
        {pages[i] ? <>
          <img className="legend-pic" src={legendPic(legend, i + 1)} alt="" draggable={false} />
          <p className={`legend-text ${i ? '' : 'is-start'}`}>{pages[i]}</p>
        </> : <>
          <h1 className="tale-title">Nombres de este relato</h1>
          <ul className="legend-names">{names.map((n) => <li key={n.jp}><span lang="ja"><Ja text={n.jp} /></span><b>{n.say}</b><span>{n.es}</span></li>)}</ul>
          <p className="legend-when">{kind === 'mito' ? `Este mito se cuenta en el ${when}. Hay otras versiones.` : `${when}.`}</p>
        </>}
      </div>
    )} />
  )
}
