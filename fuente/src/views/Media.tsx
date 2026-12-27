import { useMemo, type ReactNode } from 'react'
import type { StartQuiz } from '../App'
import { WeeklyCard, WeeklyModule } from '../components/Weekly'
import { HeroHeader } from '../components/ui'
import { zoneOfTheme } from '../data/route'
import { dayName, weekOf } from '../lib/badges'
import { missionSpec, songSpec, storySpec } from '../lib/extras'
import { isMissionDone, missionOnRoute, missionScore, monthThemes, stageOf, type Theme } from '../lib/mission'
import { useStore } from '../lib/store'
import type { Story } from '../lib/stories'
import { useToday } from '../lib/today'
import type { Song } from '../lib/types'
import { monthStories, monthWeeks, mySongs, myStories, songId, storyId, weeklySong, weekScore } from '../lib/weekly'

/** Lo que cambia cada lunes: `place` es su header (public/media) y su cabecera (public/heads) */
export type WeeklyPlace = 'japon' | 'karaoke' | 'historietas'
interface Item { key: string; title: string; es: string; img: string; /** Zona de la ruta */ zone?: string; done: boolean; pct?: number; open: () => void }
interface Month { week: string; weeks: { week: string; item: Item }[]; /** Compradas en la tienda */ mine: Item[] }

const TEXT: Record<WeeklyPlace, { title: string; text: string; page: string; jp: string; lead: string; foot: string }> = {
  japon: { title: 'Conoce más sobre Japón', text: '¡Sumérgete en su cultura, sus historias y sus leyendas con estas apasionantes actividades!',
    page: 'Conoce más sobre Japón', jp: '日本{にほん}の文化{ぶんか}', lead: 'Lee en japonés sencillo una leyenda o tradición de estas fechas y responde a las preguntas.', foot: 'Cada mes desbloquearás una historia por semana.' },
  karaoke: { title: '¡Empieza el karaoke!', text: 'Una canción japonesa cada semana para cantar y aprender',
    page: 'Karaoke', jp: 'カラオケ', lead: 'Canta canciones japonesas de siempre y practica con sus palabras.', foot: 'Cada mes desbloquearás una canción por semana.' },
  historietas: { title: '¡Lee una historieta!', text: 'Una historia corta cada semana con palabras que ya conoces',
    page: 'Historietas', jp: '漫画{まんが}', lead: 'Historias cortas de cuatro páginas, con palabras que ya conoces y un quiz.', foot: 'Cada mes desbloquearás una historieta por semana.' },
}

/** Las de este mes (y las compradas) de una de las tres secciones */
function useMonth(place: WeeklyPlace, start: StartQuiz): Month {
  const week = weekOf(useToday()), weeks = useMemo(() => monthWeeks(week), [week])
  const pearls = useStore((s) => s.pearls), completed = useStore((s) => s.completed), review = useStore((s) => s.review), unlocked = useStore((s) => s.unlocked)
  const stage = useStore(stageOf)
  return useMemo(() => {
    const song = (s: Song, w: string): Item => {
      const pct = completed[weekScore(songId(s), w)]
      return { key: s.id, title: s.title, es: s.es, img: `./media/${s.id}.webp`, done: pct !== undefined, pct, open: () => start(songSpec(s, w)) }
    }
    const story = (s: Story, w: string): Item => {
      const pct = completed[weekScore(storyId(s), w)]
      return { key: s.id, title: s.title, es: 'Lee la historieta y responde 5 preguntas.', img: `./scenes/${s.pages[0].pic}.webp`, done: pct !== undefined, pct, open: () => start(storySpec(s, w)) }
    }
    const mission = (t: Theme, w: string): Item => {
      const pct = completed[missionScore(t.id, w)] ?? completed[missionOnRoute(t.id)]
      return { key: t.id, title: t.title, es: 'Lee una historia y responde a las preguntas.', img: `./mision/${t.pic}.webp`, zone: zoneOfTheme(t.id), done: pct !== undefined || isMissionDone(pearls, w), pct, open: () => start(missionSpec(t, stage, w)) }
    }
    const by = <T,>(list: T[], make: (x: T, w: string) => Item) => weeks.map((w, i) => ({ week: w, item: make(list[i], w) }))
    if (place === 'karaoke') return { week, weeks: by(weeks.map(weeklySong), song), mine: mySongs(pearls).map((s) => song(s, week)) }
    if (place === 'historietas') return { week, weeks: by(monthStories({ pearls, completed, review, unlocked }, weeks, week), story), mine: myStories(pearls).map((s) => story(s, week)) }
    return { week, weeks: by(monthThemes({ pearls, completed }, weeks, week), mission), mine: [] }
  }, [place, week, weeks, pearls, completed, review, unlocked, stage])
}

const Card = ({ item, now, tag }: { item: Item; /** La semana, si es la de ahora */ now?: string; tag: string }) => (
  <WeeklyCard img={item.img} tag={item.done ? '✓ Hecha' : tag} place={item.zone} title={item.title} text={item.es} done={item.done} pct={item.pct} week={now} onOpen={item.open} />
)

/** Módulo de Home: la de esta semana. El header abre la sección. */
export function WeeklySection({ place, start, onOpen }: { place: WeeklyPlace; start: StartQuiz; onOpen: () => void }) {
  const { week, weeks } = useMonth(place, start), { item } = weeks.find((x) => x.week === week)!
  return (
    <WeeklyModule place={place} title={TEXT[place].title} text={TEXT[place].text} prize={!item.done} onOpen={onOpen}>
      <Card item={item} now={week} tag="Misión semanal" />
    </WeeklyModule>
  )
}

/** Página con las del mes: las que ya han salido se pueden hacer y las demás dicen qué lunes se abren. Debajo, las compradas. */
export function WeeklyView({ place, start, onBack }: { place: WeeklyPlace; start: StartQuiz; onBack: () => void }) {
  const { week, weeks, mine } = useMonth(place, start), { page, jp, lead, foot } = TEXT[place]
  return (
    <SectionPage title={page} jp={jp} img={place} lead={lead} onBack={onBack}>
      <div className="week-list">
        {weeks.map(({ week: w, item }) => (w > week
          ? <WeeklyCard key={w} img={item.img} tag="Bloqueada" place={item.zone} title={item.title} text={<>Se desbloqueará el <b>lunes {dayName(w)}</b></>} locked onOpen={item.open} />
          : <Card key={w} item={item} now={w === week ? w : undefined} tag={w === week ? 'Misión semanal' : dayName(w).replace(/ de (...).*/, ' $1')} />))}
      </div>
      <p className="week-note">{foot}</p>
      {mine.length > 0 && <>
        <h2>Las que has comprado</h2>
        <div className="week-list">{mine.map((x) => <Card key={x.key} item={x} tag="Tuya" />)}</div>
      </>}
    </SectionPage>
  )
}

/** Página de una sección de Home */
export const SectionPage = ({ title, jp, img, lead, onBack, children }: { title: string; jp: string; /** En public/heads */ img: string; lead: string; onBack: () => void; children: ReactNode }) => (
  <div className="page">
    <HeroHeader title={title} jp={jp} img={`./heads/${img}.webp`} onBack={onBack} />
    <p className="hero-lead">{lead}</p>
    {children}
  </div>
)
