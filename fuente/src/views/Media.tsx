import { useMemo, type ReactNode } from 'react'
import type { StartQuiz } from '../App'
import { Deadline } from '../components/Deadline'
import { cardOf } from '../components/NextStop'
import { WeeklyCard, WeeklyModule } from '../components/Weekly'
import { HeroHeader } from '../components/ui'
import { ZONES, zoneOfTheme, type Zone } from '../data/route'
import { addDays, dayName, weekOf } from '../lib/badges'
import { isMoreDone, missionSpec, moreSpec, moreTitle, songSpec, storySpec } from '../lib/extras'
import { aceOf, catSpec, missionsOf, myDuels, scriptSpec, weeklyCat, weeklyScript, worstStep, zoneAfter, type Mission } from '../lib/missions'
import { duelTest, liveDuel } from '../lib/duels'
import { patternOf } from '../lib/pattern'
import { topicsOf } from '../data/topics'
import { catName, someWords } from './Vocab'
import { isMissionDone, missionOnRoute, missionScore, monthThemes, stageOf, type Theme } from '../lib/mission'
import { visibleTopics } from '../lib/modules'
import { currentTopic, opensAt, stepNow, testOf } from '../lib/route'
import { continueLabel, orResume, useUnfinished } from '../lib/unfinished'
import { Es } from '../lib/furigana'
import { getState, useStore, type State } from '../lib/store'
import type { Story } from '../lib/stories'
import { useToday } from '../lib/today'
import type { Song } from '../lib/types'
import { monthStories, monthWeeks, mySongs, myStories, songId, storyId, weeklySong, weeklyStories, weekScore } from '../lib/weekly'

/** Lo que cambia cada lunes. Las dos con sección propia: `place` es su header (public/media) y su cabecera (public/heads) */
export type WeeklyPlace = 'karaoke' | 'historietas'
interface Item { key: string; title: string; es: string; img: string; /** Zona de la ruta */ zone?: string; done: boolean; pct?: number; open: () => void }
interface Month { week: string; weeks: { week: string; item: Item }[]; /** Compradas en la tienda */ mine: Item[] }

const TEXT: Record<WeeklyPlace, { button: string; page: string; jp: string; lead: string; foot: string }> = {
  karaoke: { button: 'Escuchar canción',
    page: 'Karaoke', jp: 'カラオケ', lead: 'Canta canciones japonesas de siempre y practica con sus palabras.', foot: 'Cada mes desbloquearás una canción por semana.' },
  historietas: { button: 'Leer historieta',
    page: 'Historietas', jp: '漫画{まんが}', lead: 'Historias cortas de cuatro páginas, con palabras que ya conoces y un quiz.', foot: 'Cada mes desbloquearás una historieta por semana.' },
}

/** Las de este mes (y las compradas) de cada tipo */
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

const Card = ({ item, now, tag, ace, text = item.es }: { item: Item; ace?: number; /** La semana, si es la de ahora y se dice cuánto queda */ now?: string; tag: string; text?: string }) => (
  <WeeklyCard img={item.img} tag={item.done ? '✓ Hecha' : tag} place={item.zone} title={item.title} text={text} done={item.done} pct={item.pct} week={now} ace={ace} onOpen={item.open} />
)
const itemOf = ({ week, weeks }: Month) => weeks.find((x) => x.week === week)!.item

const THIRDS = ['Elige a tu rival', 'Reto enviado', 'Test hecho']
/** Cómo se presenta una misión: su tarjeta y lo que hace al tocarla */
function MissionCard({ mission, week, start, onRoute, onRanking }: { mission: Mission; week: string; start: StartQuiz; onRoute: () => void; onRanking: () => void }) {
  const { kind, id, now, goal, done, pct } = mission, state = useStore((s) => s)
  const left = useUnfinished((scope) => scope === id), single = goal === 1
  const half = left && single && !done ? left.saved.results.filter(Boolean).length / left.saved.activities.length : 0
  const card = (): Pick<Parameters<typeof WeeklyCard>[0], 'img' | 'art' | 'tag' | 'title' | 'text' | 'onOpen'> & { bar?: string } => {
    if (kind === 'practicas') {
      const step = stepNow(state) ?? worstStep(state), { img, art } = cardOf(step)
      return { tag: 'Ruta', img, art, title: `Haz ${goal} prácticas de la Ruta`, text: <>Cuenta cualquier lección. Te toca «{step.kind === 'grammar' || step.kind === 'torii' ? step.name : `${step.name}: ${step.topic.title}`}».</>, bar: `${now} de ${goal} prácticas`, onOpen: onRoute }
    }
    if (kind === 'zona') {
      const topic = topicsOf('N5').find((t) => t.id === id)!, after = zoneAfter(state, topic), zone = ZONES.find((z) => z.topic === (after ?? { topic: id }).topic)!
      return { tag: 'Ruta', img: `./cards/zona-${zone.id}.webp`, title: after ? `Avanza hasta la siguiente lección en ${zone.name}` : `Supera la ruta de ${zone.name}`, text: `Aprueba el test final de la ruta «${topic.title}».`, bar: `${now} de ${goal} lecciones`, onOpen: onRoute }
    }
    if (kind === 'duelo') {
      const live = liveDuel(state.duels), mine = live?.by === 'yo', last = myDuels(state, week)[0]
      const text = done ? '¡Has ganado el duelo!' : live && !mine ? `Antes tienes que responder al reto de ${live.rival.name}.` : live ? (live.mine ? `Esperando el resultado de ${live.rival.name}.` : `Haz tu test contra ${live.rival.name}.`) : last?.end ? (last.declined ? `${last.rival.name} no ha aceptado. Reta a otro rival.` : `Esta vez no ha podido ser contra ${last.rival.name}. Reta a otro rival.`) : 'Elige un rival y acierta más preguntas en el test.'
      return { tag: 'Ranking', img: './duelo/vs.webp', art: patternOf('t07'), title: '¡Reta a otro jugador en el ranking y gana!', text, bar: THIRDS[now], onOpen: () => (mine && !live.mine ? start(duelTest(live)) : onRanking()) }
    }
    if (kind === 'alfabeto') {
      const script = weeklyScript(state, week)
      return { tag: 'Alfabeto', img: `./cards/${id}.webp`, title: script.title, text: id.startsWith('kanji-') ? 'Practica qué significan y cómo se leen.' : 'Practica cómo se lee cada carácter.', onOpen: () => start(orResume(scriptSpec(script))) }
    }
    if (kind === 'vocabulario') {
      const cat = weeklyCat(state, week)
      return { tag: 'Vocabulario', img: cat.img ?? `./cards/${id}.webp`, title: catName(cat), text: `Practica ${someWords(id)} y más.`, onOpen: () => start(orResume(catSpec(cat))) }
    }
    if (kind === 'karaoke') {
      const song = weeklySong(week)
      return { tag: 'Karaoke', img: `./media/${song.id}.webp`, title: song.title, text: `${song.es}. Canta la canción y practica con sus palabras.`, onOpen: () => start(orResume(songSpec(song, week))) }
    }
    const { story } = weeklyStories(state, week)
    return { tag: 'Historieta', img: `./scenes/${story.pages[0].pic}.webp`, title: story.title, text: 'Lee la historieta y responde 5 preguntas.', onOpen: () => start(orResume(storySpec(story, week))) }
  }
  const { bar, tag, ...props } = card()
  return <WeeklyCard {...props} tag={done ? '✓ Hecha' : tag} done={done} pct={pct} week={done ? week : undefined} ace={single ? aceOf(state, week, mission) : undefined}
    bar={{ pct: Math.round((done ? 1 : single ? half : now / goal) * 100), label: done ? '¡Completada!' : bar ?? (half ? continueLabel(left!.saved) : 'Sin empezar') }} />
}

/** Módulo de Home: las tres misiones de la semana, lo único de Home con premio especial. */
export function MissionsSection({ start, onRoute, onRanking }: { start: StartQuiz; onRoute: () => void; onRanking: () => void }) {
  const week = weekOf(useToday()), state = useStore((s) => s), list = useMemo(() => missionsOf(state, week), [state, week]), pending = list.some((m) => !m.done)
  return (
    <WeeklyModule place="misiones" prize={pending} title="Estas son tus misiones semanales" text={pending ? 'Complétalas esta semana y llévate el triple de experiencia y un omamori dorado con cada una' : '¡Las has hecho todas! El lunes llegan otras'}
      action={<Deadline weekly last={addDays(week, 6)} />}>{list.map((m) => <MissionCard key={m.kind} mission={m} week={week} start={start} onRoute={onRoute} onRanking={onRanking} />)}</WeeklyModule>
  )
}

const Locked = ({ item, week }: { item: Item; week: string }) => <WeeklyCard img={item.img} tag="Bloqueada" place={item.zone} title={item.title} text={<>Se desbloqueará el <b>lunes {dayName(week)}</b></>} locked onOpen={item.open} />
const dateTag = (week: string) => dayName(week).replace(/ de (...).*/, ' $1')

/** Módulo de Home del karaoke o de las historietas: la de esta semana; «Ver todas las canciones» o «… historietas» abre su sección */
export function WeeklySection({ place, start, onOpen }: { place: WeeklyPlace; start: StartQuiz; onOpen: () => void }) {
  const now = itemOf(useMonth(place, (spec) => start(orResume(spec))))
  const song = place === 'karaoke', what = song ? now.es : now.title
  const text = now.done ? `Ya la has hecho esta semana, con un ${now.pct ?? 0}%. Repítela cuando quieras; el lunes llega otra.` : song ? 'Es la canción de esta semana. Escúchala, cántala y practica con sus palabras.' : 'Es la historieta de esta semana, con palabras que ya conoces y un quiz de 5 preguntas.'
  return <WeeklyModule all={song ? 'Ver todas las canciones' : 'Ver todas las historietas'} place={place} title={song ? `¡Canta «${what}»!` : `¡Lee «${what}»!`} text={text} onOpen={onOpen} button={{ label: TEXT[place].button, onClick: now.open }} />
}

/** Página con las del mes: las que ya han salido se pueden hacer y las demás dicen qué lunes se abren. Debajo, las compradas. */
export function WeeklyView({ place, start, onBack }: { place: WeeklyPlace; start: StartQuiz; onBack: () => void }) {
  const mission = useStore((s) => missionsOf(s, weekOf()).some((m) => m.kind === place)), { week, weeks, mine } = useMonth(place, start), { page, jp, lead, foot } = TEXT[place]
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
  return <WeeklyModule all="Ver todas las zonas de Japón" place="japon" img={`zona-${zone.id}`} title={`Descubre ${zone.name}`} text={`Tu ruta pasa por aquí. Conoce su cultura con «${moreTitle(zone)}», en japonés sencillo.`} onOpen={onOpen}
    button={{ label: `Aprender sobre ${zone.name}`, onClick: () => start(orResume(moreSpec(zone, getState(), weekOf()))) }} />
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
    <HeroHeader title={title} jp={jp} img={`./heads/${img}.webp`} lead={lead} onBack={onBack} />
    {children}
  </div>
)
