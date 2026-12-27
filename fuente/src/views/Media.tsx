import { useMemo, type ReactNode } from 'react'
import type { StartQuiz } from '../App'
import { Deadline } from '../components/Deadline'
import { cardOf } from '../components/NextStop'
import { WeeklyCard, WeeklyModule } from '../components/Weekly'
import { HeroHeader } from '../components/ui'
import { ZONES, zoneOfTheme, type Zone } from '../data/route'
import { addDays, dayName, weekOf } from '../lib/badges'
import { aceOf, isMoreDone, missionKinds, missionSpec, moreSpec, moreTitle, routeMission, routeSpec, songSpec, storySpec, type Kind } from '../lib/extras'
import { isMissionDone, missionOnRoute, missionScore, monthThemes, stageOf, type Theme } from '../lib/mission'
import { visibleTopics } from '../lib/modules'
import { currentTopic, opensAt } from '../lib/route'
import { continueLabel, useUnfinished } from '../lib/unfinished'
import { Es } from '../lib/furigana'
import { getState, useStore, type State } from '../lib/store'
import type { Story } from '../lib/stories'
import { useToday } from '../lib/today'
import type { Song } from '../lib/types'
import { monthStories, monthWeeks, mySongs, myStories, songId, storyId, weeklySong, weekScore } from '../lib/weekly'

/** Lo que cambia cada lunes. Las dos con sección propia: `place` es su header (public/media) y su cabecera (public/heads) */
export type WeeklyPlace = 'karaoke' | 'historietas'
interface Item { key: string; title: string; es: string; img: string; /** Zona de la ruta */ zone?: string; done: boolean; pct?: number; open: () => void }
interface Month { week: string; weeks: { week: string; item: Item }[]; /** Compradas en la tienda */ mine: Item[] }

const TEXT: Record<WeeklyPlace, { title: string; text: string; button: string; page: string; jp: string; lead: string; foot: string }> = {
  karaoke: { title: '¡Empieza el karaoke!', text: 'Una canción japonesa cada semana para cantar y aprender', button: 'Escuchar canción',
    page: 'Karaoke', jp: 'カラオケ', lead: 'Canta canciones japonesas de siempre y practica con sus palabras.', foot: 'Cada mes desbloquearás una canción por semana.' },
  historietas: { title: '¡Lee una historieta!', text: 'Una historia corta cada semana con palabras que ya conoces', button: 'Ver historieta',
    page: 'Historietas', jp: '漫画{まんが}', lead: 'Historias cortas de cuatro páginas, con palabras que ya conoces y un quiz.', foot: 'Cada mes desbloquearás una historieta por semana.' },
}

/** Las de este mes (y las compradas) de cada tipo */
function useMonth(place: Kind, start: StartQuiz): Month {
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

const Card = ({ item, now, tag, ace, text = item.es }: { item: Item; ace?: number; /** La semana, si es la de ahora y se dice cuánto queda */ now?: string; tag: string; text?: string }) => (
  <WeeklyCard img={item.img} tag={item.done ? '✓ Hecha' : tag} place={item.zone} title={item.title} text={text} done={item.done} pct={item.pct} week={now} ace={ace} onOpen={item.open} />
)
const itemOf = ({ week, weeks }: Month) => weeks.find((x) => x.week === week)!.item

const TAG: Record<Kind, string> = { cultura: 'Cultura', karaoke: 'Karaoke', historietas: 'Historieta' }
/** Las misiones de esta semana, tres como mucho: la lección de la Ruta y otras dos al azar */
function useMissions(start: StartQuiz) {
  const state = useStore((s) => s), week = weekOf(useToday())
  const months = { cultura: useMonth('cultura', start), karaoke: useMonth('karaoke', start), historietas: useMonth('historietas', start) }
  const ride = routeMission(state, week), kinds = missionKinds(state, week), list = kinds.map((kind) => ({ kind, item: itemOf(months[kind]) }))
  const left = useUnfinished((scope) => !!ride && !ride.done && scope === ride.step.id), card = ride && cardOf(ride.step)
  return { week, culture: months.cultura, kinds, pending: !!(ride && !ride.done) || list.some((x) => !x.item.done), cards: <>
    {ride && card && <WeeklyCard img={card.img} art={card.art} tag={ride.done ? '✓ Hecha' : 'Ruta'} title={card.title} text={<Es text={card.text} />} done={ride.done} pct={ride.done ? state.completed[ride.step.id] : undefined} week={ride.done ? week : undefined}
      ace={aceOf(state, week, ride.step.id)} note={left && continueLabel(left.saved)} onOpen={() => start(routeSpec(ride, week))} />}
    {list.map(({ kind, item }) => <Card key={kind} item={item} tag={TAG[kind]} ace={aceOf(state, week, item.key, kind)} now={item.done ? week : undefined} text={kind === 'karaoke' ? `${item.es}. Canta la canción y practica con sus palabras.` : undefined} />)}
  </> }
}

/** Módulo de Home: las misiones de la semana, lo único de Home con premio especial. */
export function MissionsSection({ start, onOpen }: { start: StartQuiz; onOpen: () => void }) {
  const { week, pending, cards } = useMissions(start)
  return (
    <WeeklyModule place="misiones" prize={pending} title="Estas son tus misiones semanales" text={pending ? 'Hazlas esta semana y llévate el triple de experiencia y un omamori dorado con cada una' : '¡Las has hecho todas! El lunes llegan otras'}
      action={<Deadline weekly last={addDays(week, 6)} />} onOpen={onOpen}>{cards}</WeeklyModule>
  )
}

const Locked = ({ item, week }: { item: Item; week: string }) => <WeeklyCard img={item.img} tag="Bloqueada" place={item.zone} title={item.title} text={<>Se desbloqueará el <b>lunes {dayName(week)}</b></>} locked onOpen={item.open} />
const dateTag = (week: string) => dayName(week).replace(/ de (...).*/, ' $1')

/** Su página: las de esta semana y los demás relatos del mes; las canciones y las historietas tienen su sección */
export function MissionsView({ start, onBack }: { start: StartQuiz; onBack: () => void }) {
  const { week, culture, kinds, cards } = useMissions(start), rest = culture.weeks.filter((x) => x.week !== week || !kinds.includes('cultura'))
  return (
    <SectionPage title="Misiones semanales" jp="今週{こんしゅう}のミッション" img="misiones" lead="La primera vez que haces cada una esta semana, te llevas el triple de experiencia y un omamori dorado." onBack={onBack}>
      <p className="week-left"><Deadline weekly last={addDays(week, 6)} /></p>
      <div className="week-list">{cards}</div>
      {rest.length > 0 && <>
        <h2>Los relatos del mes</h2>
        <div className="week-list">{rest.map(({ week: w, item }) => (w > week ? <Locked key={w} item={item} week={w} /> : <Card key={w} item={item} tag={w === week ? 'Esta semana' : dateTag(w)} />))}</div>
      </>}
      <p className="week-note">Cada lunes llegan misiones nuevas. Los relatos del mes dan el premio de cualquier test.</p>
    </SectionPage>
  )
}

/** Módulo de Home del karaoke o de las historietas: el botón abre la de esta semana y el header, su sección */
export function WeeklySection({ place, start, onOpen }: { place: WeeklyPlace; start: StartQuiz; onOpen: () => void }) {
  const month = useMonth(place, start), { title, text, button } = TEXT[place]
  return <WeeklyModule place={place} title={title} text={text} onOpen={onOpen} button={{ label: button, onClick: itemOf(month).open }} />
}

/** Página con las del mes: las que ya han salido se pueden hacer y las demás dicen qué lunes se abren. Debajo, las compradas. */
export function WeeklyView({ place, start, onBack }: { place: WeeklyPlace; start: StartQuiz; onBack: () => void }) {
  const mission = useStore((s) => missionKinds(s, weekOf()).includes(place)), { week, weeks, mine } = useMonth(place, start), { page, jp, lead, foot } = TEXT[place]
  return (
    <SectionPage title={page} jp={jp} img={place} lead={lead} onBack={onBack}>
      <div className="week-list">
        {weeks.map(({ week: w, item }) => (w > week ? <Locked key={w} item={item} week={w} /> : <Card key={w} item={item} now={w === week ? w : undefined} tag={w < week ? dateTag(w) : mission ? 'Misión semanal' : 'Esta semana'} />))}
      </div>
      <p className="week-note">{foot}</p>
      {mine.length > 0 && <>
        <h2>Las que has comprado</h2>
        <div className="week-list">{mine.map((x) => <Card key={x.key} item={x} tag="Tuya" />)}</div>
      </>}
    </SectionPage>
  )
}

/** La zona de la Ruta en la que se está; superadas todas las abiertas, la última */
function zoneNow(s: State): Zone {
  const topic = currentTopic(s) ?? visibleTopics(s, 'N5').pop()!
  return ZONES.find((z) => z.topic === topic.id)!
}
const learn = (zone: Zone, start: StartQuiz) => start(moreSpec(zone, getState(), weekOf()))

/** Módulo de Home: la zona de la Ruta en la que se está, con su animal. Cambia al pasar a la siguiente. */
export function ZoneSection({ start, onOpen }: { start: StartQuiz; onOpen: () => void }) {
  const zone = useStore(zoneNow)
  return <WeeklyModule place="japon" img={`zona-${zone.id}`} title="Conoce más sobre Japón" text={`Tu ruta pasa por ${zone.name}. ¡Descubre su cultura, sus historias y sus leyendas!`} onOpen={onOpen}
    button={{ label: `Aprender sobre ${zone.name}`, onClick: () => learn(zone, start) }} />
}

/** Su página: todas las zonas, abiertas las mismas que en la Ruta */
export function ZonesView({ start, onBack }: { start: StartQuiz; onBack: () => void }) {
  const state = useStore((s) => s), now = zoneNow(state), open = new Set(visibleTopics(state, 'N5').map((t) => t.id))
  return (
    <SectionPage title="Conoce más sobre Japón" jp="日本{にほん}の文化{ぶんか}" img="japon" lead="Cada zona de tu ruta tiene una historia, una tradición o una leyenda. Léela en japonés sencillo y responde a las preguntas." onBack={onBack}>
      <div className="week-list">
        {ZONES.map((zone) => {
          const locked = !open.has(zone.topic), done = isMoreDone(zone, state), level = locked && opensAt(state, zone.topic)
          return <WeeklyCard key={zone.id} img={`./cards/zona-${zone.id}.webp`} tag={locked ? 'Bloqueada' : zone === now ? 'Estás aquí' : done ? '✓ Hecha' : 'Abierta'} title={zone.name} locked={locked} repeat
            text={locked ? (level ? <>Se abre en el <b>nivel {level}</b></> : 'Se abre al subir de nivel') : moreTitle(zone)} onOpen={() => learn(zone, start)} />
        })}
      </div>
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
