import { useState } from 'react'
import type { StartQuiz } from '../App'
import { Header, Selector, Progress, Icon } from '../components/ui'
import { VOCAB, VOCAB_CATS } from '../data/vocab'
import { buildTest, vocabUnits } from '../lib/engine'
import { Ja } from '../lib/furigana'
import { speak } from '../lib/speech'
import { useStore } from '../lib/store'

export function VocabTab({ start }: { start: StartQuiz }) {
  const [cat, setCat] = useState<string | null>(null)
  const [sel, setSel] = useState(new Set(VOCAB_CATS.slice(0, 3).map((c) => c.id)))
  const completed = useStore((s) => s.completed)

  if (cat) {
    const c = VOCAB_CATS.find((x) => x.id === cat)!
    const words = VOCAB.filter((w) => w.cat === cat)
    return (
      <div className="page">
        <Header title={c.title} onBack={() => setCat(null)} />
        <button className="btn primary wide" onClick={() => start({ title: c.title, scope: 'voc-' + c.id, activities: buildTest(vocabUnits(words)), completes: ['voc-' + c.id] })}>
          Practicar esta categoría (10 actividades)
        </button>
        <div className="list word-list">
          {words.map((w) => (
            <button key={w.id} className="list-item" onClick={() => speak(w.jp)}>
              <span className="li-main"><span className="li-title word"><Ja text={w.jp} /></span><span className="li-sub">{w.es}</span></span>
              {w.src && <span className="tag">{w.src.startsWith('MN') ? `Minna ${w.src.slice(2)}` : `Marugoto ${w.src.slice(1)}`}</span>}
              <span className="ex-play"><Icon name="audio" size={26} /></span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <Header title="Vocabulario" jp="ことば" />
      <section className="card-section">
        <h2>Actividades generales</h2>
        <p className="muted">Elige las categorías que quieres mezclar.</p>
        <Selector items={VOCAB_CATS.map((c) => ({ id: c.id, title: c.title, sub: `${VOCAB.filter((w) => w.cat === c.id).length} palabras` }))} selected={sel} setSelected={setSel}
          onStart={() => start({ title: 'Vocabulario', scope: 'vocab', activities: buildTest(vocabUnits(VOCAB.filter((w) => sel.has(w.cat)))), completes: [] })} />
      </section>
      <section className="card-section">
        <h2>Categorías</h2>
        <div className="list">
          {VOCAB_CATS.map((c) => (
            <button key={c.id} className="list-item" onClick={() => setCat(c.id)}>
              <span className="li-main"><span className="li-title">{c.title}</span><span className="li-sub">{VOCAB.filter((w) => w.cat === c.id).length} palabras</span></span>
              <Progress pct={completed['voc-' + c.id]} />
              <span className="chev">›</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
