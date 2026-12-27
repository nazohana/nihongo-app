import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useBack } from '../lib/back'
import type { StartQuiz } from '../App'
import { topicsOf, coverOf } from '../data/topics'
import { TRAVEL, TRAVEL_DESC } from '../data/topics/t00'
import type { Topic, Subtopic } from '../lib/types'
import { HeroHeader, Icon, Progress, Cover, PickGrid, Grade, ImgTag } from '../components/ui'
import { UnfinishedCard } from '../components/Unfinished'
import { SUB_DESC } from '../data/subinfo'
import { ExamCard, ExamView } from '../components/ExamCard'
import { Markdown } from '../components/Markdown'
import { WordList } from '../components/WordList'
import { Es, Ja, RomajiOn } from '../lib/furigana'
import { WeeklySection, WeeklyView, type WeeklyPlace } from './Media'
import { VocabSection, VocabView } from './Vocab'
import { NextStop } from '../components/NextStop'
import { WeeklyCard, WeeklyModule } from '../components/Weekly'
import { DealsSection } from '../components/Deals'
import { DONE_PCT, hasContent, subTest, topicTest } from '../lib/lesson'
import { testLength } from '../lib/pace'
import { AccountPromo } from '../components/Account'
import { accountsEnabled } from '../lib/account'
import { levelsToNext, markN4, omamoriPair, PER_GAP, visibleTopics } from '../lib/modules'
import { level as levelOf, useStore } from '../lib/store'
import { continueLabel, resume, useUnfinished } from '../lib/unfinished'
import { useTotalXp } from '../lib/today'
import { claimTopicOmamori } from '../lib/pearls'
import { OmamoriArt } from '../components/LevelPath'
import { showSnack } from '../components/Snackbar'

const scroller = () => document.querySelector('.content:not([hidden])')
const ready = (t: Topic) => t.subtopics.some(hasContent)
/** El repaso de vocabulario usa la portada del tema y sus propias primeras palabras. */
const imgOf = (s: Subtopic) => (s.words ? `./covers/${s.id.slice(0, 3)}.webp` : `./subs/${s.id}.webp`)
/** La misma imagen, en grande, para la cabecera de su página */
const headOf = (s: Subtopic) => (s.words ? imgOf(s) : `./heads/${s.id}.webp`)
const descOf = (s: Subtopic) => (s.words ? `${s.words.length} palabras: verbos, adjetivos, nombres y expresiones que necesitas para el tema.` : SUB_DESC[s.id] ?? TRAVEL_DESC[s.id])

/** Secciones que se abren desde los headers de Home */
type Section = WeeklyPlace | 'vocabulario' | 'N5' | 'N4'

export function TopicsTab({ start, home, open, place, onRoute, onShop, onAccount }: { start: StartQuiz; home?: number; /** Tema que se abre desde fuera */ open?: { id: string; n: number }; /** Sección que se abre desde fuera */ place?: { id: WeeklyPlace; n: number }; onShop: () => void; /** Abre la pestaña Ruta, donde están los temas del N5 */ onRoute: () => void; onAccount: () => void }) {
  const [topic, setTopic] = useState<Topic | null>(null)
  const [sub, setSub] = useState<Subtopic | null>(null)
  const [section, setSection] = useState<Section | null>(null)
  const spot = useRef(0)
  // Al tocar otra vez su pestaña se cierran las pantallas interiores
  useEffect(() => { spot.current = 0; setTopic(null); setSub(null); setSection(null) }, [home])
  useEffect(() => { if (place) { setTopic(null); setSub(null); setSection(place.id) } }, [place])
  useEffect(() => { if (open) { setSection(null); setTopic(topicsOf('N4').find((t) => t.id === open.id) ?? null); setSub(null) } }, [open])
  // Al volver de una sección o de un tema, Home sigue donde estaba
  const inside = !!(topic || section)
  useLayoutEffect(() => { if (!inside) scroller()?.scrollTo(0, spot.current) }, [inside])
  const enter = (go: () => void) => { spot.current = scroller()?.scrollTop ?? 0; go() }
  const openTopic = (t: Topic) => enter(() => setTopic(t)), openSection = (s: Section) => () => enter(() => setSection(s))
  useBack(!!section, () => setSection(null))
  useBack(!!topic, () => setTopic(null))
  useBack(!!sub, () => setSub(null))
  const romaji = useContext(RomajiOn)
  const completed = useStore((s) => s.completed)
  const unlocked = useStore((s) => s.unlocked)
  const state = useStore((s) => s)
  const lv = levelOf(useTotalXp()).lv
  useEffect(markN4, [unlocked.N4])

  if (topic) return (
    // Las frases para viajar llevan siempre su pronunciación
    <RomajiOn value={romaji || topic.id === TRAVEL}>
      {sub ? <SubtopicView topic={topic} sub={sub} start={start} onBack={() => setSub(null)} /> : <TopicView topic={topic} start={start} onBack={() => setTopic(null)} onSub={setSub} />}
    </RomajiOn>
  )

  if (section) {
    const props = { start, onBack: () => setSection(null) }
    return section === 'vocabulario' ? <VocabView {...props} /> : section === 'N5' || section === 'N4' ? <ExamView level={section} {...props} /> : <WeeklyView place={section} {...props} />
  }

  const n5 = topicsOf('N5'), n4 = topicsOf('N4')
  const progress = (t: Topic) => ({
    done: t.subtopics.filter((s) => (completed[s.id] ?? 0) >= DONE_PCT).length,
    // Aprobar el test del tema lo completa aunque no se hayan hecho los subtemas por separado.
    complete: (completed[t.id] ?? 0) >= DONE_PCT,
  })
  /** Número de cada tema, aunque entre medias haya alguno que aún no se ve */
  const all = [...n5, ...n4]
  const numOf = (t: Topic) => all.indexOf(t) + 1
  /** El omamori que hay tras un tema, si le toca: uno cada dos temas, desde los que se van desbloqueando. Se abre con los dos temas de antes completados. */
  const omamoriOf = (t: Topic) => {
    const pair = omamoriPair(t)
    return pair && { pair, status: `tema/${t.id}` in state.pearls ? 'open' as const : pair.every((x) => progress(x).complete) ? 'ready' as const : 'locked' as const }
  }
  /** Un grupo de temas, unidos por la línea de puntos que marca el orden, con un omamori cada dos desde que se desbloquean más. `more`: el nivel en el que sale el siguiente tema */
  const grid = (list: Topic[], more?: number, name?: string) => (
    <ol className="topic-grid">
      {list.map((t, i) => {
        const { done, complete } = progress(t), omamori = omamoriOf(t)
        return (
          <li key={t.id} value={numOf(t)} className={`topic-step ${complete ? 'done' : ''}`}>
            <span className="tc-num" aria-hidden>{numOf(t)}</span>
            <button className={`topic-card ${complete ? 'done' : ''}`} onClick={() => ready(t) && openTopic(t)}>
              <Cover id={t.id} tag={complete ? '✓ Tema completado' : undefined} />
              <Grade pct={completed[t.id]} />
              <span className="tc-body">
                <span className="tc-title">{t.title}</span>
                <span className="tc-jp" lang="ja"><Ja text={t.jp} /></span>
                <span className="tc-bar"><span style={{ width: `${complete ? 100 : (done / t.subtopics.length) * 100}%` }} /></span>
                {!complete && <span className="tc-meta">{done}/{t.subtopics.length} subtemas</span>}
              </span>
            </button>
            {omamori && i < list.length - 1 && <TopicOmamori {...omamori} />}
          </li>
        )
      })}
      {more !== undefined && (
        <li className="topic-step topic-next">
          <span className="tc-num" aria-hidden><Icon name="lock" size={20} /></span>
          <p>Los siguientes módulos aparecerán cuando alcances el <b>nivel {more} de experiencia</b> en la barra de progreso. Aunque, si te examinas del Test JLPT {name} y lo apruebas, se desbloquearán todos automáticamente.</p>
        </li>
      )}
    </ol>
  )
  const weekly = (place: WeeklyPlace) => <WeeklySection place={place} start={start} onOpen={openSection(place)} />
  /** Los temas del N4, con el karaoke, las historietas y guerrilla repartidos entre ellos de dos en dos, y su examen. Los que se van desbloqueando salen al final. */
  const level = () => {
    const name = 'N4', list = visibleTopics(state, name), next = levelsToNext(state, name)
    const part = (i: number) => (i < 3 ? grid(list.slice(i * PER_GAP, (i + 1) * PER_GAP)) : grid(list.slice(3 * PER_GAP), next === null ? undefined : lv + next, name))
    return (<>
      {part(0)}
      {weekly('karaoke')}
      {part(1)}
      {weekly('historietas')}
      {part(2)}
      <TravelCard start={start} onOpen={openTopic} />
      {part(3)}
      <ExamCard start={start} level={name} onOpen={openSection(name)} />
    </>)
  }

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-text">
          <h1>Aprende japonés, <span className="accent">consigue premios y sube de nivel</span></h1>
        </div>
      </section>

      <NextStop start={start} onOpen={onRoute} />
      {accountsEnabled && <AccountPromo onOpen={onAccount} />}
      {weekly('japon')}
      <VocabSection start={start} onOpen={openSection('vocabulario')} />

      {unlocked.N4 ? (
        <>
          <ExamCard start={start} level="N5" onOpen={openSection('N5')} />
          <h2 className="level-title"><span className="level-pill n4">N4</span> Nivel intermedio</h2>
          {level()}
        </>
      ) : (
        // Los temas del N5 están en Ruta
        <>
          {weekly('karaoke')}
          <ExamCard start={start} level="N5" onOpen={openSection('N5')} />
          {weekly('historietas')}
          <TravelCard start={start} onOpen={openTopic} />
        </>
      )}
      <DealsSection onShop={onShop} />
      <RouteCard onOpen={onRoute} />
    </div>
  )
}

/** Entrada a la pestaña Ruta, con los temas del N5 */
function RouteCard({ onOpen }: { onOpen: () => void }) {
  const completed = useStore((s) => s.completed)
  const n5 = topicsOf('N5'), done = n5.filter((t) => (completed[t.id] ?? 0) >= DONE_PCT).length
  return (
    <WeeklyModule place="ruta" title="Sigue tu ruta" text={`Aprende el N5 viajando por el Japón feudal, de Edo a Okinawa. ${done ? `Llevas ${done} de ${n5.length} módulos.` : `Son ${n5.length} módulos.`}`} onOpen={onOpen} action={
      <div className="travel-go"><button className="btn primary" onClick={onOpen}>{done ? 'Seguir la ruta' : 'Empezar la ruta'}</button></div>
    } />
  )
}

/** El omamori que hay en la línea cada dos temas: cerrado hasta completar los dos (`pair`), se abre una sola vez */
function TopicOmamori({ pair: [first, last], status }: { pair: [Topic, Topic]; status: 'locked' | 'ready' | 'open' }) {
  const label = status === 'open' ? 'Omamori ya abierto' : status === 'ready' ? `Abrir el omamori de «${first.title}» y «${last.title}»` : `Omamori cerrado: completa «${first.title}» y «${last.title}»`
  const tap = () => status === 'ready' ? claimTopicOmamori(last.id)
    : showSnack({ text: status === 'open' ? 'Ya has abierto este omamori.' : <>Completa <b>«{first.title}»</b> y <b>«{last.title}»</b> con un {DONE_PCT}% o más para abrir este omamori.</> })
  return (
    <button className={`topic-omamori is-${status}`} aria-label={label} onClick={tap}>
      <OmamoriArt className="weekly-omamori" color="azul" />
      {status !== 'ready' && <span className="topic-omamori-mark" aria-hidden>{status === 'open' ? '✓' : <Icon name="lock" size={14} />}</span>}
    </button>
  )
}

/** Japonés de guerrilla: la siguiente lección sin aprobar o, con todas hechas, la de peor nota. El header abre el tema entero. */
function TravelCard({ start, onOpen }: { start: StartQuiz; onOpen: (t: Topic) => void }) {
  const [topic] = topicsOf('viaje'), subs = topic.subtopics
  const completed = useStore((s) => s.completed), pct = (s: Subtopic) => completed[s.id] ?? 0
  const next = subs.find((s) => pct(s) < DONE_PCT), sub = next ?? [...subs].sort((a, b) => pct(a) - pct(b))[0]
  const left = useUnfinished((scope) => scope === sub.id)
  return (
    <WeeklyModule place="guerrilla" title={topic.title} text="Lo básico para viajar a Japón ¡y no morir en el intento!" onOpen={() => onOpen(topic)}>
      <WeeklyCard repeat img={imgOf(sub)} tag={next ? `${subs.indexOf(sub) + 1} de ${subs.length}` : 'Repaso'} title={sub.title.replace(/^[\d.]+\s*/, '')} text={<Es text={descOf(sub)} />} pct={completed[sub.id]}
        cta={left ? continueLabel(left.saved) : 'Practicar'} onOpen={() => start(left ? resume(left) : subTest(sub))} />
    </WeeklyModule>
  )
}

export function TopicView({ topic, start, onBack, onSub }: { topic: Topic; start: StartQuiz; onBack: () => void; onSub: (s: Subtopic) => void }) {
  const avail = topic.subtopics.filter(hasContent)
  const [sel, setSel] = useState(new Set(avail.map((s) => s.id)))
  const completed = useStore((s) => s.completed)
  const begin = () => start(topicTest(topic, avail.filter((s) => sel.has(s.id))))
  const grid = (
    <PickGrid unit={['subtema', 'subtemas']} selected={sel} setSelected={setSel} onStart={begin}
      items={topic.subtopics.map((s) => ({ id: s.id, title: <Ja text={s.title.replace(/^[\d.]+\s*/, '')} />, desc: descOf(s), img: imgOf(s), pct: completed[s.id], disabled: !hasContent(s) }))}
      onOpen={(id) => onSub(topic.subtopics.find((x) => x.id === id)!)}
      onTest={(id) => start(subTest(topic.subtopics.find((x) => x.id === id)!))} />
  )
  const unfinished = <UnfinishedCard start={start} named has={(scope) => scope === topic.id || topic.subtopics.some((s) => s.id === scope)} />
  // La de guerrilla va al grano: bajo la cabecera, una frase y las tarjetas
  if (topic.id === TRAVEL) return (
    <div className="page">
      <HeroHeader title={topic.title} jp={topic.jp} img="./heads/t00.webp" onBack={onBack} />
      {unfinished}
      <p className="hero-lead">{topic.intro}</p>
      {grid}
    </div>
  )
  return (
    <div className="page">
      <HeroHeader title={topic.title} jp={topic.jp} img={coverOf(topic.id)} onBack={onBack} />
      {unfinished}
      <section className="card-section">
        <h2>Introducción</h2>
        <Markdown text={topic.intro} />
      </section>
      <section className="card-section">
        <h2>Subtemas</h2>
        <p className="muted">Toca un subtema para ver la teoría, pulsa «Practica» para hacer solo ese, o marca varios y practica todo mezclado.</p>
        {grid}
      </section>
    </div>
  )
}

export function SubtopicView({ topic, sub, start, onBack }: { topic: Topic; sub: Subtopic; start: StartQuiz; onBack: () => void }) {
  const pct = useStore((s) => s.completed[sub.id])
  return (
    <div className="page">
      <HeroHeader over={topic.title} title={<Ja text={sub.title} />} img={headOf(sub)} onBack={onBack} />
      <UnfinishedCard start={start} has={(scope) => scope === sub.id} />
      {descOf(sub) && <p className="hero-lead"><Es text={descOf(sub)} /></p>}
      {sub.words ? <WordList words={sub.words} /> : (
      <section className="card-section">
        <h2>Teoría</h2>
        <Markdown text={sub.theory} />
      </section>
      )}
      <div className="sticky-cta">
        <button className="btn primary wide" onClick={() => start(subTest(sub))}>
          Practica este subtema ({testLength()} actividades) {pct !== undefined && <small>· mejor: {pct}%</small>}
        </button>
      </div>
    </div>
  )
}

