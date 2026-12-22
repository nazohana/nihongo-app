import { useState } from 'react'
import type { StartQuiz } from '../App'
import { topicsOf, coverOf } from '../data/topics'
import type { Topic, Subtopic } from '../lib/types'
import { Header, Progress, Cover, Icon, PickGrid, Grade } from '../components/ui'
import { SUB_DESC } from '../data/subinfo'
import { VisualPractice } from '../components/VisualPractice'
import { Markdown } from '../components/Markdown'
import { WordList } from '../components/WordList'
import { Ja } from '../lib/furigana'
import { buildExam, buildTest, grammarUnits } from '../lib/engine'
import { EXAM_PASS, useStore } from '../lib/store'

const hasContent = (s: Subtopic) => s.items.length > 0 || !!s.words?.length
const ready = (t: Topic) => t.subtopics.some(hasContent)
/** El repaso de vocabulario usa la portada del tema y sus propias primeras palabras. */
const imgOf = (s: Subtopic) => (s.words ? `./covers/${s.id.slice(0, 3)}.webp` : `./subs/${s.id}.webp`)
const descOf = (s: Subtopic) => (s.words ? `${s.words.length} palabras: verbos, adjetivos, nombres y expresiones que necesitas para el tema.` : SUB_DESC[s.id])

export function TopicsTab({ start }: { start: StartQuiz }) {
  const [topic, setTopic] = useState<Topic | null>(null)
  const [sub, setSub] = useState<Subtopic | null>(null)
  const completed = useStore((s) => s.completed)
  const unlocked = useStore((s) => s.unlocked)
  const exams = useStore((s) => s.exams)

  if (topic && sub) return <SubtopicView topic={topic} sub={sub} start={start} onBack={() => setSub(null)} />
  if (topic) return <TopicView topic={topic} start={start} onBack={() => setTopic(null)} onSub={setSub} />

  const best = (lv: string) => Math.max(0, ...exams.filter((e) => e.level === lv).map((e) => e.pct))
  const grid = (list: Topic[], locked: boolean, offset: number) => (
    <div className="topic-grid">
      {list.map((t, i) => {
        const done = t.subtopics.filter((s) => (completed[s.id] ?? 0) >= 80).length
        return (
          <button key={t.id} className={`topic-card ${locked ? 'locked' : ''}`} onClick={() => !locked && ready(t) && setTopic(t)} disabled={locked}>
            <Cover id={t.id} />
            {!locked && <Grade pct={completed[t.id]} />}
            <span className="tc-body">
              <span className="tc-num">{offset + i + 1}</span>
              <span className="tc-title">{t.title}</span>
              <span className="tc-jp" lang="ja">{t.jp}</span>
              <span className="tc-bar"><span style={{ width: `${(done / t.subtopics.length) * 100}%` }} /></span>
              <span className="tc-meta">{locked ? <><Icon name="lock" size={16} /> Bloqueado</> : (completed[t.id] ?? 0) >= 80 ? <span className="tag">✓ Tema completado</span> : `${done}/${t.subtopics.length} subtemas`}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
  const n5 = topicsOf('N5'), n4 = topicsOf('N4')

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-text">
          <h1>Aprende japonés, <span className="accent">paso a paso</span></h1>
          <p>Gramática, vocabulario y escritura de los niveles N5 y N4, con ejercicios variados y explicaciones en español.</p>
        </div>
        <Cover id="home" className="hero-img" />
      </section>

      <VisualPractice start={start} />

      <h2 className="level-title"><span className="level-pill n5">N5</span> Nivel básico</h2>
      {grid(n5, false, 0)}

      <section className="exam-card">
        <Cover id="exam" />
        <div className="exam-body">
          <h3><Icon name="examen" size={30} /> Examen de nivel N5</h3>
          <p>30 actividades que mezclan todos los temas y el vocabulario. Apruébalo con más del {EXAM_PASS}% para desbloquear el nivel N4.</p>
          {best('N5') > 0 && <p className="muted">Mejor nota: <b>{best('N5')}%</b></p>}
          <button className="btn primary" onClick={() => start({ title: 'Examen N5', scope: 'exam-N5', activities: buildExam('N5'), completes: [], exam: 'N5' })}>Hacer el examen</button>
        </div>
      </section>

      <h2 className="level-title"><span className="level-pill n4">N4</span> Nivel intermedio {!unlocked.N4 && <span className="tag"><Icon name="lock" size={16} /> Aprueba el examen N5</span>}</h2>
      {grid(n4, !unlocked.N4, n5.length)}

      {unlocked.N4 && (
        <section className="exam-card">
          <Cover id="exam" />
          <div className="exam-body">
            <h3><Icon name="examen" size={30} /> Examen de nivel N4</h3>
            <p>30 actividades con todos los temas N4 y el vocabulario.</p>
            {best('N4') > 0 && <p className="muted">Mejor nota: <b>{best('N4')}%</b></p>}
            <button className="btn primary" onClick={() => start({ title: 'Examen N4', scope: 'exam-N4', activities: buildExam('N4'), completes: [], exam: 'N4' })}>Hacer el examen</button>
          </div>
        </section>
      )}
    </div>
  )
}

function TopicView({ topic, start, onBack, onSub }: { topic: Topic; start: StartQuiz; onBack: () => void; onSub: (s: Subtopic) => void }) {
  const avail = topic.subtopics.filter(hasContent)
  const [sel, setSel] = useState(new Set(avail.map((s) => s.id)))
  const completed = useStore((s) => s.completed)
  const begin = () => {
    const subs = avail.filter((s) => sel.has(s.id))
    start({ title: topic.title, scope: topic.id, activities: buildTest(grammarUnits(subs)), completes: subs.length === avail.length ? [topic.id] : [] })
  }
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
          onTest={(id) => { const sub = topic.subtopics.find((x) => x.id === id)!; start({ title: sub.title.replace(/\{.*?\}/g, ''), scope: sub.id, activities: buildTest(grammarUnits([sub])), completes: [sub.id] }) }} />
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
          {descOf(sub) && <p className="sub-desc">{descOf(sub)}</p>}
        </div>
      </div>
      {sub.words ? <WordList words={sub.words} /> : (
      <section className="card-section">
        <h2><Icon name="teoria" size={28} /> Teoría</h2>
        <Markdown text={sub.theory} />
      </section>
      )}
      <div className="sticky-cta">
        <button className="btn primary wide" onClick={() => start({ title: sub.title.replace(/\{.*?\}/g, ''), scope: sub.id, activities: buildTest(grammarUnits([sub])), completes: [sub.id] })}>
          Practicar este subtema (10 actividades) {pct !== undefined && <small>· mejor: {pct}%</small>}
        </button>
      </div>
    </div>
  )
}

export { coverOf }
