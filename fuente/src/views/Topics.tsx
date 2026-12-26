import { useContext, useEffect, useState } from 'react'
import { useBack } from '../lib/back'
import type { StartQuiz } from '../App'
import { topicsOf, coverOf } from '../data/topics'
import { TRAVEL, TRAVEL_DESC } from '../data/topics/t00'
import type { Topic, Subtopic } from '../lib/types'
import { HeroHeader, Icon, Progress, Cover, PickGrid, Grade, ImgTag } from '../components/ui'
import { UnfinishedCard } from '../components/Unfinished'
import { SUB_DESC } from '../data/subinfo'
import { ExamCard } from '../components/ExamCard'
import { Markdown } from '../components/Markdown'
import { WordList } from '../components/WordList'
import { Es, Ja, RomajiOn } from '../lib/furigana'
import { ComicSection, KaraokeSection } from './Media'
import { WeeklyModule } from '../components/Weekly'
import { MissionSection } from '../components/Mission'
import { DONE_PCT, hasContent, subTest, topicTest } from '../lib/lesson'
import { testLength } from '../lib/pace'
import { AccountPromo } from '../components/Account'
import { accountsEnabled } from '../lib/account'
import { levelsToNext, markN4, omamoriPair, PER_GAP, visibleTopics } from '../lib/modules'
import { level as levelOf, useStore } from '../lib/store'
import { useTotalXp } from '../lib/today'
import { claimTopicOmamori } from '../lib/pearls'
import { OmamoriArt } from '../components/LevelPath'
import { showSnack } from '../components/Snackbar'

const ready = (t: Topic) => t.subtopics.some(hasContent)
/** El repaso de vocabulario usa la portada del tema y sus propias primeras palabras. */
const imgOf = (s: Subtopic) => (s.words ? `./covers/${s.id.slice(0, 3)}.webp` : `./subs/${s.id}.webp`)
/** La misma imagen, en grande, para la cabecera de su página */
const headOf = (s: Subtopic) => (s.words ? imgOf(s) : `./heads/${s.id}.webp`)
const descOf = (s: Subtopic) => (s.words ? `${s.words.length} palabras: verbos, adjetivos, nombres y expresiones que necesitas para el tema.` : SUB_DESC[s.id] ?? TRAVEL_DESC[s.id])

export function TopicsTab({ start, home, open, onAccount }: { start: StartQuiz; home?: number; /** Tema que se abre desde fuera */ open?: { id: string; n: number }; onAccount: () => void }) {
  const [topic, setTopic] = useState<Topic | null>(null)
  const [sub, setSub] = useState<Subtopic | null>(null)
  // Al tocar otra vez su pestaña se cierran las pantallas interiores
  useEffect(() => { setTopic(null); setSub(null) }, [home])
  useEffect(() => { if (open) { setTopic([...topicsOf('N5'), ...topicsOf('N4')].find((t) => t.id === open.id) ?? null); setSub(null) } }, [open])
  useBack(!!topic, () => setTopic(null))
  useBack(!!sub, () => setSub(null))
  /** Con el N4 abierto, los temas N5 se pliegan */
  const [openN5, setOpenN5] = useState(false)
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
            <button className={`topic-card ${complete ? 'done' : ''}`} onClick={() => ready(t) && setTopic(t)}>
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
  /** Los temas de un nivel, con el karaoke, las historietas y guerrilla repartidos entre ellos de dos en dos, y su examen. Los que se van desbloqueando salen al final. */
  const level = (name: 'N5' | 'N4') => {
    const list = visibleTopics(state, name), next = levelsToNext(state, name)
    const part = (i: number) => (i < 3 ? grid(list.slice(i * PER_GAP, (i + 1) * PER_GAP)) : grid(list.slice(3 * PER_GAP), next === null ? undefined : lv + next, name))
    return (<>
      {part(0)}
      <KaraokeSection start={start} />
      {part(1)}
      <ComicSection start={start} />
      {part(2)}
      <TravelCard onOpen={setTopic} />
      {part(3)}
      <ExamCard start={start} level={name} />
    </>)
  }

  /** Con el N5 plegado no hay línea: sus omamoris sin abrir van juntos encima de los temas */
  const toOpen = n5.flatMap((t) => { const o = omamoriOf(t); return o?.status === 'ready' ? [o] : [] })

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-text">
          <h1>Aprende japonés, <span className="accent">consigue premios y sube de nivel</span></h1>
        </div>
      </section>

      {accountsEnabled && <AccountPromo onOpen={onAccount} />}
      <MissionSection start={start} />

      {unlocked.N4 ? (
        <>
          <button className="list-item level-fold" aria-expanded={openN5} aria-controls="temas-n5" onClick={() => setOpenN5(!openN5)}>
            <span className="level-pill n5">N5</span>
            <span className="li-main">
              <span className="li-title">Nivel básico</span>
              <span className="sub-desc">{n5.filter((t) => progress(t).complete).length} de {n5.length} temas completados</span>
              {toOpen.length > 0 && <span className="sub-desc"><b>{toOpen.length === 1 ? 'Tienes un omamori' : `Tienes ${toOpen.length} omamoris`} por abrir</b></span>}
            </span>
            <span className="level-fold-cta">{openN5 ? 'Ocultar' : 'Ver todos'}</span>
            <span className="chev" aria-hidden>›</span>
          </button>
          {openN5 && (
            <div id="temas-n5">
              {toOpen.length > 0 && <div className="topic-gifts">{toOpen.map((o) => <TopicOmamori key={o.pair[1].id} {...o} />)}</div>}
              <div className="mini-grid">
                {n5.map((t, i) => {
                  const { done, complete } = progress(t)
                  return (
                    <button key={t.id} className={`sub-card mini-card ${complete ? 'done' : ''}`} onClick={() => ready(t) && setTopic(t)}>
                      <span className="sub-img"><img src={coverOf(t.id)} alt="" loading="lazy" />{complete && <ImgTag text="✓ Completado" />}</span>
                      <Grade pct={completed[t.id]} />
                      <span className="sub-body">
                        <span className="li-title">{i + 1}. {t.title}</span>
                        {!complete && <span className="tc-meta">{done}/{t.subtopics.length} subtemas</span>}
                      </span>
                    </button>
                  )
                })}
              </div>
              <ExamCard start={start} level="N5" />
            </div>
          )}
          <h2 className="level-title"><span className="level-pill n4">N4</span> Nivel intermedio</h2>
          {level('N4')}
        </>
      ) : (
        <>
          <h2 className="level-title"><span className="level-pill n5">N5</span> Nivel básico</h2>
          {level('N5')}
        </>
      )}
    </div>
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

/** Japonés de guerrilla: las frases para viajar, entre los temas, con el mismo header que lo semanal */
function TravelCard({ onOpen }: { onOpen: (t: Topic) => void }) {
  const [topic] = topicsOf('viaje')
  const completed = useStore((s) => s.completed)
  const complete = (completed[topic.id] ?? 0) >= DONE_PCT
  return (
    <WeeklyModule place="guerrilla" title={topic.title} text="Lo básico para viajar a Japón ¡y no morir en el intento!" action={
      <div className="travel-go">
        {complete && <span className="tag">✓ Tema completado · {completed[topic.id]}%</span>}
        <button className="btn primary" onClick={() => onOpen(topic)}>¡Vamos a Japón!</button>
      </div>
    } />
  )
}

function TopicView({ topic, start, onBack, onSub }: { topic: Topic; start: StartQuiz; onBack: () => void; onSub: (s: Subtopic) => void }) {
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

function SubtopicView({ topic, sub, start, onBack }: { topic: Topic; sub: Subtopic; start: StartQuiz; onBack: () => void }) {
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

export { coverOf }
