import { useMemo, type ReactNode } from 'react'
import type { StartQuiz } from '../App'
import { Deadline } from '../components/Deadline'
import { cardOf } from '../components/NextStop'
import { Price } from '../components/Pearls'
import { WeeklyCard, WeeklyModule, type CardProps } from '../components/Weekly'
import { HeroHeader } from '../components/ui'
import { ZONE_ABOUT } from '../data/about'
import { PRICES } from '../data/shop'
import { ZONES, zoneOfTheme, type Zone } from '../data/route'
import { addDays, dayName, weekOf } from '../lib/badges'
import { isMoreDone, missionSpec, moreKey, moreSpec, songSpec, storySpec } from '../lib/extras'
import { aceOf, catSpec, missionsOf, myDuels, REST, scriptSpec, swapFor, weeklyCat, weeklyScript, worstStep, zoneAfter, type Mission } from '../lib/missions'
import { duelTest, liveDuel } from '../lib/duels'
import { askBuy } from '../lib/pearls'
import { patternOf } from '../lib/pattern'
import { topicsOf } from '../data/topics'
import { catName, someWords } from './Vocab'
import { isMissionDone, missionOnRoute, missionScore, monthThemes, stageOf, type Theme } from '../lib/mission'
import { visibleTopics } from '../lib/modules'
import { currentTopic, opensAt, stepNow, testOf } from '../lib/route'
import { Es } from '../lib/furigana'
import { getState, useStore, type State } from '../lib/store'
import type { Story } from '../lib/stories'
import { useToday } from '../lib/today'
import type { Song } from '../lib/types'
import { monthStories, monthWeeks, mySongs, myStories, songAbout, songId, storyId, weeklySong, weeklyStories, weekScore } from '../lib/weekly'
import { testName } from '../lib/lesson'
import { useLefts, type Left } from '../lib/unfinished'
import { moduleGo } from '../components/GoOn'

/** Lo que cambia cada lunes. Las dos con sección propia: `place` es su header (public/media) y su cabecera (public/heads) */
export type WeeklyPlace = 'karaoke' | 'historietas'
interface Item { key: string; title: string; es: string; /** Su historia o de qué va */ about: string; img: string; /** Zona de la ruta */ zone?: string; done: boolean; pct?: number; open: () => void }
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
      return { key: s.id, title: s.title, es: s.es, about: songAbout(s), img: `./media/${s.id}.webp`, done: pct !== undefined, pct, open: () => start(songSpec(s, w)) }
    }
    const story = (s: Story, w: string): Item => {
      const pct = completed[weekScore(storyId(s), w)]
      return { key: s.id, title: s.title, es: s.title, about: s.about, img: `./scenes/${s.pages[0].pic}.webp`, done: pct !== undefined, pct, open: () => start(storySpec(s, w)) }
    }
    const mission = (t: Theme, w: string): Item => {
      const pct = completed[missionScore(t.id, w)] ?? completed[missionOnRoute(t.id)]
      return { key: t.id, title: t.title, es: t.title, about: 'Lee una historia y responde a las preguntas.', img: `./mision/${t.pic}.webp`, zone: zoneOfTheme(t.id), done: pct !== undefined || isMissionDone(pearls, w), pct, open: () => start(missionSpec(t, stage, w)) }
    }
    const by = <T,>(list: T[], make: (x: T, w: string) => Item) => weeks.map((w, i) => ({ week: w, item: make(list[i], w) }))
    if (place === 'karaoke') return { week, weeks: by(weeks.map(weeklySong), song), mine: mySongs(pearls).map((s) => song(s, week)) }
    if (place === 'historietas') return { week, weeks: by(monthStories({ pearls, completed, review, unlocked }, weeks, week), story), mine: myStories(pearls).map((s) => story(s, week)) }
    return { week, weeks: by(monthThemes({ pearls, completed }, weeks, week), mission), mine: [] }
  }, [place, week, weeks, pearls, completed, review, unlocked, stage])
}

const Card = ({ item, left, now, tag, ace, text = item.es === item.title ? item.about : `${item.es}. ${item.about}` }: { item: Item; left?: Left; ace?: number; /** La semana, si es la de ahora y se dice cuánto queda */ now?: string; tag: string; text?: string }) => (
  <WeeklyCard left={left} img={item.img} tag={item.done ? '✓ Hecha' : tag} place={item.zone} title={item.title} text={text} done={item.done} pct={item.pct} week={now} ace={ace} onOpen={item.open} />
)
/** Sin las lecturas de los kanji */
const plain = (x: string) => x.replace(/\{[^}]*\}/g, '')
const itemOf = ({ week, weeks }: Month) => weeks.find((x) => x.week === week)!.item

/** La clave de su test a medias */
const keyIn = (place: WeeklyPlace, { key }: Item) => (place === 'karaoke' ? 'song-' : 'story-') + key

/** A dónde llevan las misiones */
interface MissionActs { start: StartQuiz; onRoute: () => void; onRanking: () => void }
/** Cómo se presenta una misión: su tarjeta y lo que hace al tocarla */
function missionCard({ kind, id, goal, done }: Mission, state: State, week: string, { start, onRoute, onRanking }: MissionActs): Pick<CardProps, 'img' | 'art' | 'tag' | 'title' | 'text' | 'onOpen'> {
    if (kind === 'practicas') {
      const step = stepNow(state) ?? worstStep(state), { img, art } = cardOf(step)
      return { tag: 'Ruta', img, art, title: `Haz ${goal} prácticas de la Ruta`, text: <>Cuenta cualquier lección. Te toca «{step.kind === 'grammar' ? step.name : `${step.name}: ${step.topic.title}`}».</>, onOpen: onRoute }
    }
    if (kind === 'zona') {
      const topic = topicsOf('N5').find((t) => t.id === id)!, after = zoneAfter(state, topic), zone = ZONES.find((z) => z.topic === (after ?? { topic: id }).topic)!
      return { tag: 'Ruta', img: `./cards/zona-${zone.id}.webp`, title: after ? `Avanza hasta la siguiente lección en ${zone.name}` : `Supera la ruta de ${zone.name}`, text: `Aprueba el ${testName(topic)}: «${topic.title}».`, onOpen: onRoute }
    }
    if (kind === 'duelo') {
      const live = liveDuel(state.duels), mine = live?.by === 'yo', last = myDuels(state, week)[0]
      const text = done ? '¡Has ganado el duelo!' : live && !mine ? `Antes tienes que responder al reto de ${live.rival.name}.` : live ? (live.mine ? `Esperando el resultado de ${live.rival.name}.` : `Haz tu test contra ${live.rival.name}.`) : last?.end ? (last.declined ? `${last.rival.name} no ha aceptado. Reta a otro rival.` : `Esta vez no ha podido ser contra ${last.rival.name}. Reta a otro rival.`) : 'Elige un rival y acierta más preguntas en el test.'
      return { tag: 'Ranking', img: './duelo/vs.webp', art: patternOf('t07'), title: '¡Reta a otro jugador en el ranking y gana!', text, onOpen: () => (mine && !live.mine ? start(duelTest(live)) : onRanking()) }
    }
    if (kind === 'alfabeto') {
      const script = weeklyScript(state, week)
      return { tag: 'Alfabeto', img: `./cards/${id}.webp`, title: script.title, text: id.startsWith('kanji-') ? 'Practica qué significan y cómo se leen.' : 'Practica cómo se lee cada carácter.', onOpen: () => start(scriptSpec(script)) }
    }
    if (kind === 'vocabulario') {
      const cat = weeklyCat(state, week)
      return { tag: 'Vocabulario', img: cat.img ?? `./cards/${id}.webp`, title: catName(cat), text: `Practica ${someWords(id)} y más.`, onOpen: () => start(catSpec(cat)) }
    }
    if (kind === 'karaoke') {
      const song = weeklySong(week)
      return { tag: 'Karaoke', img: `./media/${song.id}.webp`, title: song.title, text: `${song.es}. Canta la canción y practica con sus palabras.`, onOpen: () => start(songSpec(song, week)) }
    }
    const { story } = weeklyStories(state, week)
    return { tag: 'Historieta', img: `./scenes/${story.pages[0].pic}.webp`, title: story.title, text: 'Lee la historieta y responde 5 preguntas.', onOpen: () => start(storySpec(story, week)) }
}

/** Su tarjeta. Solo las de varias lecciones llevan contador. */
function MissionCard({ mission, week, ...acts }: { mission: Mission; week: string } & MissionActs) {
  const { kind, now, goal, done, pct } = mission, state = useStore((s) => s)
  const left = useLefts(acts.start).of(kind === 'practicas' || kind === 'zona' ? '' : kind === 'duelo' ? 'duelo' : mission.id)
  const { tag, ...props } = missionCard(mission, state, week, acts), counted = kind === 'practicas' || kind === 'zona'
  return <WeeklyCard {...props} left={left} tag={done ? '✓ Hecha' : tag} done={done} pct={pct} week={done ? week : undefined} ace={goal === 1 ? aceOf(state, week, mission) : undefined}
    bar={counted ? { pct: Math.round((now / goal) * 100), label: `${now}/${goal} completadas` } : undefined} />
}

/** Módulo de Home: las tres misiones de la semana, lo único de Home con premio especial. Al tocar el header se abre su página. */
export function MissionsSection({ onOpen, ...acts }: MissionActs & { onOpen: () => void }) {
  const week = weekOf(useToday()), state = useStore((s) => s), list = useMemo(() => missionsOf(state, week), [state, week]), pending = list.some((m) => !m.done)
  return (
    <WeeklyModule place="misiones" onOpen={onOpen} prize={pending} title="Estas son tus misiones semanales" text={pending ? 'Complétalas esta semana y llévate el triple de experiencia y un omamori dorado con cada una' : '¡Las has hecho todas! El lunes llegan otras'}
      action={<Deadline weekly last={addDays(week, 6)} />}>{list.map((m) => <MissionCard key={m.kind} mission={m} week={week} {...acts} />)}</WeeklyModule>
  )
}

/** Su página: las tres de la semana, y cada una que no esté hecha se puede cambiar por otra al azar */
export function MissionsView({ onBack, ...acts }: MissionActs & { onBack: () => void }) {
  const week = weekOf(useToday()), state = useStore((s) => s), list = useMemo(() => missionsOf(state, week).map((mission) => ({ mission, swap: swapFor(state, week, mission.kind) })), [state, week])
  const pending = list.some(({ mission }) => !mission.done), some = list.some((x) => x.swap)
  const change = (mission: Mission, { mission: next, key }: NonNullable<ReturnType<typeof swapFor>>) => {
    const now = missionCard(mission, state, week, acts), then = missionCard(next, state, week, acts)
    askBuy({ key, price: PRICES.swap, verb: 'Cambiar', title: 'Cambiar misión', img: now.img, after: then.img, text: `Tu misión de ${now.tag.toLowerCase()} «${plain(now.title)}» se cambia por otra al azar y no vuelve a salir en las próximas ${REST} semanas.`,
      done: '¡Misión cambiada!', thanks: `Tu nueva misión es de ${then.tag.toLowerCase()}: «${plain(then.title)}».` })
  }
  return (
    <SectionPage title="Misiones semanales" jp="今週{こんしゅう}のミッション" img="misiones" lead="Cada una te da el triple de experiencia y un omamori dorado. El lunes llegan otras tres." onBack={onBack}>
      <div className="missions-left"><Deadline weekly last={addDays(week, 6)} /></div>
      <div className="week-list">
        {list.map(({ mission, swap }) => (
          <div key={mission.kind} className="mission-cell">
            <MissionCard mission={mission} week={week} {...acts} />
            {swap && <button className="btn outline" onClick={() => change(mission, swap)}>Cambiar por <Price n={PRICES.swap} /></button>}
          </div>
        ))}
      </div>
      <p className="week-note">{!pending ? '¡Las has hecho todas! El lunes llegan otras.' : some ? `Si una no te convence, cámbiala por otra al azar. La que quites no volverá a salir en las próximas ${REST} semanas.` : 'Por ahora no quedan más misiones por las que cambiar las tuyas.'}</p>
    </SectionPage>
  )
}

const Locked = ({ item, week }: { item: Item; week: string }) => <WeeklyCard img={item.img} tag="Bloqueada" place={item.zone} title={item.title} text={<>Se desbloqueará el <b>lunes {dayName(week)}</b></>} locked onOpen={item.open} />
const dateTag = (week: string) => dayName(week).replace(/ de (...).*/, ' $1')

/** Módulo de Home del karaoke o de las historietas: la de esta semana; «Ver todas las canciones» o «… historietas» abre su sección */
export function WeeklySection({ place, start, onOpen }: { place: WeeklyPlace; start: StartQuiz; onOpen: () => void }) {
  const now = itemOf(useMonth(place, start)), left = useLefts(start).of(keyIn(place, now))
  const song = place === 'karaoke', what = song ? now.es : now.title
  const text = now.done ? `${now.about} Ya la has hecho, con un ${now.pct ?? 0}%.` : now.about
  return <WeeklyModule all={song ? 'Ver todas las canciones' : 'Ver todas las historietas'} place={place} title={song ? `¡Canta «${what}»!` : `¡Lee «${what}»!`} text={text} onOpen={onOpen} {...moduleGo(left, { label: TEXT[place].button, onClick: now.open })} />
}

/** Página con las del mes: las que ya han salido se pueden hacer y las demás dicen qué lunes se abren. Debajo, las compradas. */
export function WeeklyView({ place, start, onBack }: { place: WeeklyPlace; start: StartQuiz; onBack: () => void }) {
  const mission = useStore((s) => missionsOf(s, weekOf()).some((m) => m.kind === place)), { week, weeks, mine } = useMonth(place, start), { of } = useLefts(start), { page, jp, lead, foot } = TEXT[place]
  return (
    <SectionPage title={page} jp={jp} img={place} lead={lead} onBack={onBack}>
      <div className="week-list">
        {weeks.map(({ week: w, item }) => (w > week ? <Locked key={w} item={item} week={w} /> : <Card key={w} item={item} left={of(keyIn(place, item))} now={w === week ? w : undefined} tag={w < week ? dateTag(w) : mission ? 'Misión semanal' : 'Esta semana'} />))}
      </div>
      <p className="week-note">{foot}</p>
      {mine.length > 0 && <>
        <h2>Las que has comprado</h2>
        <div className="week-list">{mine.map((x) => <Card key={x.key} item={x} left={of(keyIn(place, x))} tag="Tuya" />)}</div>
      </>}
    </SectionPage>
  )
}

/** La zona de la Ruta en la que se está; superadas todas las abiertas, la última */
export function zoneNow(s: State): Zone {
  const topic = currentTopic(s) ?? visibleTopics(s, 'N5').pop()!
  return ZONES.find((z) => z.topic === topic.id)!
}
const learn = (zone: Zone, start: StartQuiz) => start(moreSpec(zone, getState(), weekOf()))

/** Módulo de Home: la zona de la Ruta en la que se está, con su animal. Cambia al pasar a la siguiente. */
export function ZoneSection({ start, onOpen }: { start: StartQuiz; onOpen: () => void }) {
  const zone = useStore(zoneNow)
  return <WeeklyModule all="Ver todas las zonas de Japón" place="japon" img={`zona-${zone.id}`} title={`Descubre ${zone.name}`} text={ZONE_ABOUT[zone.id]} onOpen={onOpen}
    {...moduleGo(useLefts(start).of(moreKey(zone)), { label: `Aprender sobre ${zone.name}`, onClick: () => start(moreSpec(zone, getState(), weekOf())) })} />
}

/** Su página: todas las zonas, abiertas las mismas que en la Ruta */
export function ZonesView({ start, onBack }: { start: StartQuiz; onBack: () => void }) {
  const { of } = useLefts(start), state = useStore((s) => s), now = zoneNow(state), open = new Set(visibleTopics(state, 'N5').map((t) => t.id))
  return (
    <SectionPage title="Conoce más sobre Japón" jp="日本{にほん}の文化{ぶんか}" img="japon" lead="Cada zona de tu ruta tiene una historia, una tradición o una leyenda. Léela en japonés sencillo y responde a las preguntas." onBack={onBack}>
      <div className="week-list">
        {ZONES.map((zone) => {
          const locked = !open.has(zone.topic), done = isMoreDone(zone, state), level = locked && opensAt(state, zone.topic)
          return <WeeklyCard key={zone.id} left={of(moreKey(zone))} img={`./cards/zona-${zone.id}.webp`} tag={locked ? 'Bloqueada' : zone === now ? 'Estás aquí' : done ? '✓ Hecha' : 'Abierta'} title={zone.name} locked={locked} repeat
            text={locked ? (level ? <>Se abre en el <b>nivel {level}</b></> : 'Se abre al subir de nivel') : ZONE_ABOUT[zone.id]} onOpen={() => learn(zone, start)} />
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
