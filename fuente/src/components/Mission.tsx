import { useEffect } from 'react'
import type { Theme } from '../lib/mission'
import { PageReader, StoryPage } from './Comic'
import { Words } from './Words'
import './mission.css'

/** El relato de una zona en japonés, a la medida de lo estudiado, por páginas en un pergamino. La última son sus palabras; al acabar se pasa al test. */
export function MissionIntro({ scope, theme, stage, onExit, onDone }: { scope: string; theme: Theme; stage: number; onExit: () => void; onDone: () => void }) {
  // Un tema que no es de ninguna zona no está partido: una sola página, con su paisaje y su resumen
  const pages = theme.pages[stage]?.map((p) => ({ ...p, img: `./relatos/${p.pic}.webp` })) ?? [{ jp: theme.tales[stage], es: theme.text, img: `./mision/${theme.pic}.webp` }]
  // Que al correr el papel el dibujo siguiente ya esté
  useEffect(() => { for (const p of pages) new Image().src = p.img }, [])
  return (
    <PageReader scope={scope} scroll title={theme.title} count={pages.length + 1} next="Continuar" last="Practicar" onExit={onExit} onDone={onDone} render={(i, active) => {
      const p = pages[i]
      return (
        <>
          {i === 0 && <h1 className="tale-title"><Words text={theme.jp} revealed ctx={{ jp: theme.jp, es: theme.title }} /><span>{theme.title}</span></h1>}
          {p ? <StoryPage page={p} active={active} scroll><div className="story-pic"><img src={p.img} alt="" draggable={false} /></div></StoryPage> : <>
            <h1 className="tale-title">Palabras</h1>
            <ul className="mission-words">
              {theme.words.map((w) => <li key={w.jp}><span><Words text={w.jp} revealed ctx={w} /></span><span>{w.es}</span></li>)}
            </ul>
          </>}
        </>
      )
    }} />
  )
}
