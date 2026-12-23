import { useMemo, useState } from 'react'
import type { StartQuiz } from '../App'
import { buildMission, choose, isMissionDone, MISSION_PEARLS, MISSION_XP, missionQuiz, type Mission } from '../lib/mission'
import { weekOf } from '../lib/badges'
import { speak, stopSpeaking } from '../lib/speech'
import { getState, useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { NoSound } from './NoSound'
import { Pager } from './Pager'
import { PEARL } from './Pearls'
import { Icon } from './ui'
import { Pic } from './VisualActs'
import { Words } from './Words'
import './mission.css'

/** Misión de la semana, arriba en Temas. Desaparece al terminarla y vuelve el lunes con otra historia. */
export function MissionCard({ start }: { start: StartQuiz }) {
  const week = weekOf(useToday())
  const pearls = useStore((s) => s.pearls)
  const completed = useStore((s) => s.completed)
  const review = useStore((s) => s.review)
  const unlocked = useStore((s) => s.unlocked)
  const done = isMissionDone(pearls, week)
  const story = useMemo(() => (done ? null : choose({ pearls, completed, review, unlocked }, week).story), [done, pearls, completed, review, unlocked, week])
  if (!story) return null
  const open = () => {
    const { story, word } = choose(getState(), week)
    const mission = buildMission(story, word, week)
    start({ title: `Misión: ${story.title}`, scope: 'mision', activities: missionQuiz(story, word, mission), completes: [], mission })
  }
  return (
    <button className="mission-card" onClick={open}>
      <span className="mission-pic"><Pic id={story.pages[0].pic} /></span>
      <span className="mission-text">
        <span className="tag">Misión semanal</span>
        <b>{story.title}</b>
        <span>Lee la historieta y responde 5 preguntas.</span>
        <span className="mission-prize">
          <span><img src={PEARL} alt="" draggable={false} />{MISSION_PEARLS} perlas</span>
          <span><Icon name="xp" size={26} />{MISSION_XP} XP</span>
        </span>
      </span>
      <span className="mission-cta">Leer</span>
    </button>
  )
}

/** Las 4 páginas de la historieta; al acabar se pasa al quiz. */
export function StoryReader({ mission, onExit, onDone }: { mission: Mission; onExit: () => void; onDone: () => void }) {
  const { pages, title } = mission
  const [view, setView] = useState(0)
  const [es, setEs] = useState(false)
  const last = view === pages.length - 1
  const go = (dir: 1 | -1) => { stopSpeaking(); setEs(false); setView(view + dir) }
  const leave = (f: () => void) => () => { stopSpeaking(); f() }
  return (
    <div className="quiz">
      <header className="quiz-head">
        <button className="icon-btn" onClick={leave(onExit)} aria-label="Salir">✕</button>
        <div className="bar"><div style={{ width: `${((view + 1) / pages.length) * 100}%` }} /></div>
        <span className="muted">{view + 1}/{pages.length}</span>
      </header>
      <Pager view={view} pages={pages.map((_, i) => i)} canPrev={view > 0} canNext={!last} onMove={go} render={(i) => {
        const p = pages[i]
        return (
          <div className="quiz-body story">
            <h2 className="act-label">{title}</h2>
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
