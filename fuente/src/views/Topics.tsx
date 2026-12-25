import { useContext, useEffect, useState } from 'react'
import type { StartQuiz } from '../App'
import { topicsOf, coverOf } from '../data/topics'
import { TRAVEL, TRAVEL_DESC } from '../data/topics/t00'
import type { Topic, Subtopic } from '../lib/types'
import { Header, Progress, Cover, Icon, PickGrid, Grade } from '../components/ui'
import { SUB_DESC } from '../data/subinfo'
import { ExamCard } from '../components/ExamCard'
import { Markdown } from '../components/Markdown'
import { WordList } from '../components/WordList'
import { Es, Ja, RomajiOn } from '../lib/furigana'
import { ReviewBanner, ReviewView } from './Review'
import { ComicSection, KaraokeSection } from './Media'
import { MissionSection } from '../components/Mission'
import { DONE_PCT, hasContent, subTest, topicTest } from '../lib/lesson'
import { testLength } from '../lib/pace'
import { AccountPromo } from '../components/Account'
import { accountsEnabled } from '../lib/account'
import { useStore } from '../lib/store'

const ready = (t: Topic) => t.subtopics.some(hasContent)
/** El repaso de vocabulario usa la portada del tema y sus propias primeras palabras. */
const imgOf = (s: Subtopic) => (s.words ? `./covers/${s.id.slice(0, 3)}.webp` : `./subs/${s.id}.webp`)
const descOf = (s: Subtopic) => (s.words ? `${s.words.length} palabras: verbos, adjetivos, nombres y expresiones que necesitas para el tema.` : SUB_DESC[s.id] ?? TRAVEL_DESC[s.id])

export function TopicsTab({ start, home, onAccount }: { start: StartQuiz; home?: number; onAccount: () => void }) {
  const [topic, setTopic] = useState<Topic | null>(null)
  const [sub, setSub] = useState<Subtopic | null>(null)
  const [review, setReview] = useState(false)
  // Al tocar otra vez su pestaña se cierran las pantallas interiores
  useEffect(() => { setTopic(null); setSub(null); setReview(false) }, [home])
  const romaji = useContext(RomajiOn)
  const completed = useStore((s) => s.completed)
  const unlocked = useStore((s) => s.unlocked)

  if (review) return <ReviewView start={start} only="gramatica" onBack={() => setReview(false)} />
  if (topic) return (
    // Las frases para viajar llevan siempre su pronunciación
    <RomajiOn value={romaji || topic.id === TRAVEL}>
      {sub ? <SubtopicView topic={topic} sub={sub} start={start} onBack={() => setSub(null)} /> : <TopicView topic={topic} start={start} onBack={() => setTopic(null)} onSub={setSub} />}
    </RomajiOn>
  )

  const grid = (list: Topic[], locked: boolean, offset: number) => (
    <div className="topic-grid">
      {list.map((t, i) => {
        const done = t.subtopics.filter((s) => (completed[s.id] ?? 0) >= 80).length
        // Aprobar el test del tema lo completa aunque no se hayan hecho los subtemas por separado.
        const complete = !locked && (completed[t.id] ?? 0) >= 80
        return (
          <button key={t.id} className={`topic-card ${locked ? 'locked' : ''} ${complete ? 'done' : ''}`} onClick={() => !locked && ready(t) && setTopic(t)} disabled={locked}>
            <Cover id={t.id} />
            {!locked && <Grade pct={completed[t.id]} />}
            <span className="tc-body">
              <span className="tc-num">{offset + i + 1}</span>
              <span className="tc-title">{t.title}</span>
              <span className="tc-jp" lang="ja"><Ja text={t.jp} /></span>
              <span className="tc-bar"><span style={{ width: `${complete ? 100 : (done / t.subtopics.length) * 100}%` }} /></span>
              <span className="tc-meta">{locked ? <><Icon name="lock" size={16} /> Bloqueado</> : complete ? <span className="tag">✓ Tema completado</span> : `${done}/${t.subtopics.length} subtemas`}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
  const n5 = topicsOf('N5'), n4 = topicsOf('N4')
  const half5 = Math.ceil(n5.length / 2), half4 = Math.ceil(n4.length / 2)
  const n4Title = <h2 className="level-title"><span className="level-pill n4">N4</span> Nivel intermedio {!unlocked.N4 && <span className="tag"><Icon name="lock" size={16} /> Aprueba el examen N5</span>}</h2>

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-text">
          <h1>Aprende japonés, <span className="accent">paso a paso</span></h1>
          <p>¡Haz tests, consigue premios y sube de nivel!</p>
        </div>
      </section>

      {accountsEnabled && <AccountPromo onOpen={onAccount} />}
      <MissionSection start={start} />
      <ReviewBanner group="gramatica" onOpen={() => setReview(true)} />

      <TravelCard onOpen={setTopic} />

      <h2 className="level-title"><span className="level-pill n5">N5</span> Nivel básico</h2>
      {grid(n5.slice(0, half5), false, 0)}

      <ComicSection start={start} />

      {grid(n5.slice(half5), false, half5)}
      <ExamCard start={start} level="N5" />

      {unlocked.N4 ? (
        <>
          {n4Title}
          {grid(n4.slice(0, half4), false, n5.length)}
          <KaraokeSection start={start} />
          {grid(n4.slice(half4), false, n5.length + half4)}
          <ExamCard start={start} level="N4" />
        </>
      ) : (
        <>
          <KaraokeSection start={start} />
          {n4Title}
          {/* Hasta aprobar el N5, solo un adelanto que se desvanece */}
          <div className="n4-teaser">{grid(n4.slice(0, 3), true, n5.length)}</div>
        </>
      )}
    </div>
  )
}

/** Japonés de guerrilla: las frases para viajar, antes del N5 */
function TravelCard({ onOpen }: { onOpen: (t: Topic) => void }) {
  const [topic] = topicsOf('viaje')
  const completed = useStore((s) => s.completed)
  const done = topic.subtopics.filter((s) => (completed[s.id] ?? 0) >= DONE_PCT).length
  const complete = (completed[topic.id] ?? 0) >= DONE_PCT
  return (
    <button className="topic-card travel-card" onClick={() => onOpen(topic)}>
      <Cover id={topic.id} />
      <Grade pct={completed[topic.id]} />
      <span className="travel-body">
        <span className="travel-title">{topic.title}</span>
        <span className="travel-text">Lo básico para viajar a Japón ¡y no morir en el intento!</span>
        <span className="tc-bar"><span style={{ width: `${complete ? 100 : (done / topic.subtopics.length) * 100}%` }} /></span>
        <span className="tc-meta">{complete ? <span className="tag">✓ Tema completado</span> : `${done}/${topic.subtopics.length} subtemas`}</span>
        <span className="btn primary travel-cta">¡Vamos a Japón!</span>
      </span>
    </button>
  )
}

function TopicView({ topic, start, onBack, onSub }: { topic: Topic; start: StartQuiz; onBack: () => void; onSub: (s: Subtopic) => void }) {
  const avail = topic.subtopics.filter(hasContent)
  const [sel, setSel] = useState(new Set(avail.map((s) => s.id)))
  const completed = useStore((s) => s.completed)
  const begin = () => start(topicTest(topic, avail.filter((s) => sel.has(s.id))))
  return (
    <div className="page">
      <Header title={topic.title} jp={topic.jp} onBack={onBack} />
      <Cover id={topic.id} className="topic-cover" />
      <section className="card-section">
        <h2><Icon name="teoria" size={28} /> Introducción</h2>
        <Markdown text={topic.intro} />
      </section>
      <section className="card-section">
        <h2>Subtemas</h2>
        <p className="muted">Toca un subtema para ver la teoría, pulsa «Test» para practicar solo ese, o marca varios y haz un test mezclado.</p>
        <PickGrid unit={['subtema', 'subtemas']} selected={sel} setSelected={setSel} onStart={begin}
          items={topic.subtopics.map((s) => ({ id: s.id, title: <Ja text={s.title.replace(/^[\d.]+\s*/, '')} />, desc: descOf(s), img: imgOf(s), pct: completed[s.id], disabled: !hasContent(s) }))}
          onOpen={(id) => onSub(topic.subtopics.find((x) => x.id === id)!)}
          onTest={(id) => start(subTest(topic.subtopics.find((x) => x.id === id)!))} />
      </section>
    </div>
  )
}

function SubtopicView({ topic, sub, start, onBack }: { topic: Topic; sub: Subtopic; start: StartQuiz; onBack: () => void }) {
  const pct = useStore((s) => s.completed[sub.id])
  return (
    <div className="page">
      <Header title={topic.title} onBack={onBack} />
      <div className="sub-hero">
        <img src={imgOf(sub)} alt="" onError={(e) => (e.currentTarget.style.display = 'none')} />
        <div>
          <h2><Ja text={sub.title} /></h2>
          {descOf(sub) && <p className="sub-desc"><Es text={descOf(sub)} /></p>}
        </div>
      </div>
      {sub.words ? <WordList words={sub.words} /> : (
      <section className="card-section">
        <h2><Icon name="teoria" size={28} /> Teoría</h2>
        <Markdown text={sub.theory} />
      </section>
      )}
      <div className="sticky-cta">
        <button className="btn primary wide" onClick={() => start(subTest(sub))}>
          Practicar este subtema ({testLength()} actividades) {pct !== undefined && <small>· mejor: {pct}%</small>}
        </button>
      </div>
    </div>
  )
}

export { coverOf }
