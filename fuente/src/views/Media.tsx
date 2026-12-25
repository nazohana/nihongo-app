import { useMemo, useState, type ReactNode } from 'react'
import type { StartQuiz } from '../App'
import { Deadline } from '../components/Deadline'
import { Grade, Progress } from '../components/ui'
import { WeeklyPrize } from '../components/WeeklyPrize'
import { addDays, weekOf } from '../lib/badges'
import { Ja, toKana } from '../lib/furigana'
import { buildSong } from '../lib/media'
import { getState, useStore } from '../lib/store'
import { buildComic, chooseWord, comicQuiz, type Story } from '../lib/stories'
import { useToday } from '../lib/today'
import type { Song } from '../lib/types'
import { mySongs, myStories, songId, storyId, weeklySong, weeklyStories, weekScore } from '../lib/weekly'
import './media.css'

interface Item { id: string; title: string; es: string; img: string; tag: string; open: () => void }

/** Las compradas se ven de dos en dos, para no llenar el header */
const FEW = 2

/** Header a todo el ancho con el ejercicio de la semana dentro y, debajo, los comprados en la tienda. */
function WeeklySection({ place, title, text, week, item, mine }: { place: 'karaoke' | 'historietas'; title: string; text: string; week: string; item: Item; mine: Item[] }) {
  const completed = useStore((s) => s.completed)
  const [all, setAll] = useState(false)
  const card = (x: Item, tag: string): ReactNode => {
    const pct = completed[weekScore(x.id, week)]
    const done = pct !== undefined
    return (
      <button key={x.id} className={`sub-card weekly-card ${done ? 'done' : ''}`} onClick={x.open}>
        <span className="sub-img"><img src={x.img} alt="" loading="lazy" /></span>
        <Grade pct={pct} />
        <span className="sub-body">
          <span className="tag">{tag}</span>
          <span className="li-title"><Ja text={x.title} /></span>
          <span className="sub-desc">{x.es}</span>
          {!done && <WeeklyPrize />}
          {!done && x === item && <Deadline weekly last={addDays(week, 6)} />}
          <span className="sub-foot">{done ? <Progress pct={pct} /> : <span className="weekly-cta">Empezar</span>}{!done && <span className="muted">{x.tag}</span>}</span>
        </span>
      </button>
    )
  }
  return (
    <section className={`weekly weekly-${place}`} id={place}>
      <div className="weekly-top">
        <img src={`./media/${place}.webp`} alt="" />
        <div className="weekly-text"><h2>{title}</h2><p>{text}</p></div>
      </div>
      <div className="weekly-cards">
        {card(item, completed[weekScore(item.id, week)] === undefined ? 'Misión semanal' : 'Hecha · el lunes, otra')}
        {(all ? mine : mine.slice(0, FEW)).map((x) => card(x, 'Tuya'))}
        {mine.length > FEW && !all && <button className="btn" onClick={() => setAll(true)}>Ver las {mine.length} que has comprado</button>}
      </div>
    </section>
  )
}

export function KaraokeSection({ start }: { start: StartQuiz }) {
  const week = weekOf(useToday())
  const pearls = useStore((s) => s.pearls)
  const item = (s: Song): Item => {
    const id = songId(s)
    return {
      id, title: s.title, es: s.es, img: `./media/${s.id}.webp`, tag: `${Math.round(s.dur)} s`,
      open: () => start({ title: toKana(s.title), scope: id, activities: buildSong(s), completes: [id, weekScore(id, week)], weekly: weekScore(id, week) }),
    }
  }
  return <WeeklySection place="karaoke" title="¡Empieza el karaoke!" text="Una canción japonesa cada semana para cantar y aprender" week={week} item={item(weeklySong(week))} mine={mySongs(pearls).map(item)} />
}

export function ComicSection({ start }: { start: StartQuiz }) {
  const week = weekOf(useToday())
  const pearls = useStore((s) => s.pearls)
  const completed = useStore((s) => s.completed)
  const review = useStore((s) => s.review)
  const unlocked = useStore((s) => s.unlocked)
  const { story } = useMemo(() => weeklyStories({ pearls, completed, review, unlocked }, week), [pearls, completed, review, unlocked, week])
  const item = (s: Story): Item => {
    const id = storyId(s)
    return {
      id, title: s.title, es: 'Lee la historieta y responde 5 preguntas.', img: `./scenes/${s.pages[0].pic}.webp`, tag: `${s.pages.length} páginas`,
      open: () => {
        const word = chooseWord(s, getState(), week)
        const comic = buildComic(s, word)
        start({ title: `Historieta: ${s.title}`, scope: id, activities: comicQuiz(s, word, comic), completes: [weekScore(id, week)], weekly: weekScore(id, week), comic })
      },
    }
  }
  return <WeeklySection place="historietas" title="¡Lee una historieta!" text="Una historia corta cada semana con palabras que ya conoces" week={week} item={item(story)} mine={myStories(pearls).map(item)} />
}
