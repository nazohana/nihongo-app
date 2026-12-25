import { useEffect, useState } from 'react'
import { useBack } from '../lib/back'
import type { StartQuiz } from '../App'
import { weekOf } from '../lib/badges'
import { isMissionDone, missionTest, stageOf, themeOf, type Theme } from '../lib/mission'
import { speak, stopSpeaking } from '../lib/speech'
import { useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { Markdown } from './Markdown'
import { WeeklyCard, WeeklyModule } from './Weekly'
import { HeroHeader, Icon } from './ui'
import { Words } from './Words'
import './mission.css'

/** Paisajes (public/mision) y el color oscuro («r g b») al que se funden para que se lea el título */
const SHADE: Record<string, string> = {
  jizo: '22 41 74', fuji: '59 47 77', onsen: '20 38 63', templo: '21 36 74',
  pagoda: '74 35 54', arrozal: '31 58 44', cedros: '35 48 31', carpas: '23 58 74',
  torii: '20 51 80', hortensias: '34 51 74', festival: '42 31 61', luciernagas: '16 40 58',
  luna: '26 39 64', arces: '77 31 26', zorros: '51 22 28', te: '61 42 28',
}

/** Módulo de la misión de la semana, en Temas: el header es fijo y la tarjeta, la de cada semana. Desaparece al terminarla y vuelve el lunes con otro tema. */
export function MissionSection({ start }: { start: StartQuiz }) {
  const week = weekOf(useToday())
  const done = useStore((s) => isMissionDone(s.pearls, week))
  const stage = useStore(stageOf)
  if (done) return null
  const theme = themeOf(week)
  return (
    <WeeklyModule place="japon" title="Conoce más sobre Japón" text="¡Sumérgete en su cultura, sus historias y sus leyendas con estas apasionantes actividades!" prize>
      <WeeklyCard img={`./mision/${theme.pic}.webp`} tag="Misión semanal" title={theme.title} text="Lee en japonés sencillo una leyenda o tradición y responde a las preguntas." week={week}
        onOpen={() => start({ title: `Misión: ${theme.title}`, scope: 'mision', activities: missionTest(theme, stage), completes: [], mission: { week, theme, stage } })} />
    </WeeklyModule>
  )
}

/** El relato en japonés, a la medida de lo estudiado; al acabar se pasa al test. */
export function MissionIntro({ theme, stage, onExit, onDone }: { theme: Theme; stage: number; onExit: () => void; onDone: () => void }) {
  const [es, setEs] = useState(false)
  useEffect(() => stopSpeaking, [])
  useBack(true, onExit)
  const tale = theme.tales[stage]
  return (
    <div className="quiz">
      <header className="quiz-head">
        <button className="icon-btn" onClick={onExit} aria-label="Salir">✕</button>
        <div className="bar"><div style={{ width: 0 }} /></div>
      </header>
      <div className="mission-intro">
        <HeroHeader over="Lee esto antes de practicar" title={theme.title} img={`./mision/${theme.pic}.webp`} shade={SHADE[theme.pic]}>
          <p className="mission-jp"><Words text={theme.jp} revealed ctx={{ jp: theme.jp, es: theme.title }} /> <button className="mini-play" onClick={() => speak(theme.jp)} aria-label="Escuchar"><Icon name="audio" size={22} /></button></p>
        </HeroHeader>
        <div className="mission-listen">
          <button className="play" onClick={() => speak(tale)}><Icon name="audio" size={28} /> Escuchar</button>
          <button className="play slow" onClick={() => speak(tale, 0.55)}>🐢 Lento</button>
        </div>
        <div className="passage mission-tale"><Markdown text={tale} tappable="revealed" /></div>
        <button className="link" aria-expanded={es} onClick={() => setEs(!es)}>{es ? 'Ocultar el resumen en español' : 'Ver un resumen en español'}</button>
        {es && <Markdown text={theme.text} tappable="revealed" />}
        <h3>Palabras</h3>
        <ul className="mission-words">
          {theme.words.map((w) => <li key={w.jp}><span><Words text={w.jp} revealed ctx={w} /></span><span>{w.es}</span></li>)}
        </ul>
      </div>
      <div className="quiz-action"><button className="btn primary wide" onClick={onDone}>Practica lo que has leído</button></div>
    </div>
  )
}
