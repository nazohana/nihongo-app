import type { StartQuiz } from '../App'
import { weekOf } from '../lib/badges'
import { isMissionDone, MISSION_PEARLS, MISSION_XP, missionTest, themeOf, type Theme } from '../lib/mission'
import { speak } from '../lib/speech'
import { useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { Markdown } from './Markdown'
import { PEARL } from './Pearls'
import { Icon } from './ui'
import { Pic } from './VisualActs'
import { Words } from './Words'
import './mission.css'

/** Misión de la semana, arriba en Temas. Desaparece al terminarla y vuelve el lunes con otro tema. */
export function MissionCard({ start }: { start: StartQuiz }) {
  const week = weekOf(useToday())
  const done = useStore((s) => isMissionDone(s.pearls, week))
  if (done) return null
  const theme = themeOf(week)
  return (
    <button className="mission-card" onClick={() => start({ title: `Misión: ${theme.title}`, scope: 'mision', activities: missionTest(theme), completes: [], mission: { week, theme } })}>
      <span className="mission-cover"><Pic id={theme.pic} /></span>
      <span className="mission-text">
        <span className="tag">Misión semanal</span>
        <b>{theme.title}</b>
        <span>Descubre una tradición japonesa de estas fechas y haz su test.</span>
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
        <div className="mission-head">
          <span className="mission-pic"><Pic id={theme.pic} /></span>
          <div>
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
