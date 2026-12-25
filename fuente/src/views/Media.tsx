import { useMemo, useState } from 'react'
import type { StartQuiz } from '../App'
import { WeeklyCard, WeeklyModule } from '../components/Weekly'
import { weekOf } from '../lib/badges'
import { toKana } from '../lib/furigana'
import { buildSong } from '../lib/media'
import { getState, useStore } from '../lib/store'
import { buildComic, chooseWord, comicQuiz, type Story } from '../lib/stories'
import { useToday } from '../lib/today'
import type { Song } from '../lib/types'
import { mySongs, myStories, songId, storyId, weeklySong, weeklyStories, weekScore } from '../lib/weekly'

interface Item { id: string; title: string; es: string; img: string; open: () => void }

/** Las compradas se ven de dos en dos, para no llenar el header */
const FEW = 2

/** El ejercicio de la semana y, debajo, los comprados en la tienda. */
function WeeklySection({ place, title, text, week, item, mine }: { place: 'karaoke' | 'historietas'; title: string; text: string; week: string; item: Item; mine: Item[] }) {
  const completed = useStore((s) => s.completed)
  const [all, setAll] = useState(false)
  const score = (x: Item) => completed[weekScore(x.id, week)]
  const card = (x: Item, tag: string, week?: string) => <WeeklyCard key={x.id} img={x.img} tag={tag} title={x.title} text={x.es} pct={score(x)} week={week} onOpen={x.open} />
  return (
    <WeeklyModule place={place} title={title} text={text} prize={[item, ...mine].some((x) => score(x) === undefined)}>
      {card(item, score(item) === undefined ? 'Misión semanal' : 'Hecha · el lunes, otra', week)}
      {(all ? mine : mine.slice(0, FEW)).map((x) => card(x, 'Tuya'))}
      {mine.length > FEW && !all && <button className="btn" onClick={() => setAll(true)}>Ver las {mine.length} que has comprado</button>}
    </WeeklyModule>
  )
}

export function KaraokeSection({ start }: { start: StartQuiz }) {
  const week = weekOf(useToday())
  const pearls = useStore((s) => s.pearls)
  const item = (s: Song): Item => {
    const id = songId(s)
    return {
      id, title: s.title, es: s.es, img: `./media/${s.id}.webp`,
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
      id, title: s.title, es: 'Lee la historieta y responde 5 preguntas.', img: `./scenes/${s.pages[0].pic}.webp`,
      open: () => {
        const word = chooseWord(s, getState(), week)
        const comic = buildComic(s, word)
        start({ title: `Historieta: ${s.title}`, scope: id, activities: comicQuiz(s, word, comic), completes: [weekScore(id, week)], weekly: weekScore(id, week), comic })
      },
    }
  }
  return <WeeklySection place="historietas" title="¡Lee una historieta!" text="Una historia corta cada semana con palabras que ya conoces" week={week} item={item(story)} mine={myStories(pearls).map(item)} />
}
