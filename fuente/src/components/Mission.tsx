import type { CSSProperties } from 'react'
import type { StartQuiz } from '../App'
import { weekOf } from '../lib/badges'
import { isMissionDone, MISSION_PEARLS, MISSION_XP, missionTest, themeOf, type Theme } from '../lib/mission'
import { speak } from '../lib/speech'
import { useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { Markdown } from './Markdown'
import { PEARL } from './Pearls'
import { Icon } from './ui'
import { Words } from './Words'
import './mission.css'

/** Paisajes (public/mision) y el color oscuro al que se funden para que se lea el texto */
const SHADE: Record<string, string> = {
  jizo: '#16294a', fuji: '#3b2f4d', onsen: '#14263f', templo: '#15244a',
  pagoda: '#4a2336', arrozal: '#1f3a2c', cedros: '#23301f', carpas: '#173a4a',
  torii: '#143350', hortensias: '#22334a', festival: '#2a1f3d', luciernagas: '#10283a',
  luna: '#1a2740', arces: '#4d1f1a', zorros: '#33161c', te: '#3d2a1c',
}
const shade = (pic: string) => ({ '--shade': SHADE[pic] }) as CSSProperties
const Scene = ({ pic }: { pic: string }) => <img className="mission-scene" src={`./mision/${pic}.webp`} alt="" draggable={false} />

/** Misión de la semana, en Temas. Desaparece al terminarla y vuelve el lunes con otro tema. */
export function MissionCard({ start }: { start: StartQuiz }) {
  const week = weekOf(useToday())
  const done = useStore((s) => isMissionDone(s.pearls, week))
  if (done) return null
  const theme = themeOf(week)
  return (
    <button className="mission-card" style={shade(theme.pic)} onClick={() => start({ title: `Misión: ${theme.title}`, scope: 'mision', activities: missionTest(theme), completes: [], mission: { week, theme } })}>
      <Scene pic={theme.pic} />
      <span className="mission-text">
        <span className="tag">Misión semanal</span>
        <b>{theme.title}</b>
        <span>Lee una leyenda o tradición japonesa y haz su test.</span>
        <span className="mission-prize">
          <span><img src={PEARL} alt="" draggable={false} />{MISSION_PEARLS} perlas</span>
          <span><Icon name="xp" size={26} />{MISSION_XP} XP</span>
        </span>
      </span>
      <span className="mission-cta">Empezar</span>
    </button>
  )
}

/** Lo que hay que saber del tema; al acabar se pasa al test. */
export function MissionIntro({ theme, onExit, onDone }: { theme: Theme; onExit: () => void; onDone: () => void }) {
  return (
    <div className="quiz">
      <header className="quiz-head">
        <button className="icon-btn" onClick={onExit} aria-label="Salir">✕</button>
        <div className="bar"><div style={{ width: 0 }} /></div>
      </header>
      <div className="quiz-body mission-intro">
        <h2 className="act-label">Lee esto antes del test</h2>
        <div className="mission-head" style={shade(theme.pic)}>
          <Scene pic={theme.pic} />
          <div className="mission-title">
            <h3>{theme.title}</h3>
            <p className="mission-jp"><Words text={theme.jp} revealed ctx={{ jp: theme.jp, es: theme.title }} /> <button className="mini-play" onClick={() => speak(theme.jp)} aria-label="Escuchar"><Icon name="audio" size={22} /></button></p>
          </div>
        </div>
        <Markdown text={theme.text} tappable="revealed" />
        <h3>Palabras</h3>
        <ul className="mission-words">
          {theme.words.map((w) => <li key={w.jp}><span><Words text={w.jp} revealed ctx={w} /></span><span>{w.es}</span></li>)}
        </ul>
      </div>
      <div className="quiz-action"><button className="btn primary wide" onClick={onDone}>Empezar el test</button></div>
    </div>
  )
}
