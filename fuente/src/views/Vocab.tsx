import { useState } from 'react'
import type { StartQuiz } from '../App'
import { Header, Icon, PickGrid } from '../components/ui'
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
              {w.src && <span className="tag">{w.src === "FICHA" ? "Tu ficha" : w.src.startsWith("MN") ? `Minna ${w.src.slice(2)}` : `Marugoto ${w.src.slice(1)}`}</span>}
              <span className="ex-play"><Icon name="audio" size={26} /></span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  const testOf = (ids: string[], title: string, scope: string, completes: string[]) =>
    start({ title, scope, activities: buildTest(vocabUnits(VOCAB.filter((w) => ids.includes(w.cat)))), completes })
  return (
    <div className="page">
      <Header title="Vocabulario" jp="ことば" />
      <section className="card-section">
        <h2>Categorías</h2>
        <p className="muted">Entra en una categoría para ver sus palabras, pulsa «Test» para practicar solo esa, o marca varias y haz un test mezclado.</p>
        <PickGrid unit={['categoría', 'categorías']} selected={sel} setSelected={setSel}
          items={VOCAB_CATS.map((c) => ({ id: c.id, title: c.title, desc: `${VOCAB.filter((w) => w.cat === c.id).length} palabras`, img: `./cards/voc-${c.id}.webp`, pct: completed['voc-' + c.id] }))}
          onOpen={setCat}
          onTest={(id) => testOf([id], VOCAB_CATS.find((c) => c.id === id)!.title, 'voc-' + id, ['voc-' + id])}
          onStart={() => testOf([...sel], 'Vocabulario', 'vocab', [])} />
      </section>
    </div>
  )
}
