import { useEffect, useState } from 'react'
import type { StartQuiz } from '../App'
import { Header, PickGrid } from '../components/ui'
import { WordList } from '../components/WordList'
import { VOCAB, VOCAB_CATS } from '../data/vocab'
import { buildVocabTest } from '../lib/mix'
import { testLength } from '../lib/pace'
import { useStore } from '../lib/store'
import { ReviewBanner, ReviewView } from './Review'

export function VocabTab({ start, home }: { start: StartQuiz; home?: number }) {
  const [cat, setCat] = useState<string | null>(null)
  const [sel, setSel] = useState(new Set(VOCAB_CATS.slice(0, 3).map((c) => c.id)))
  const [review, setReview] = useState(false)
  // Al tocar otra vez su pestaña se cierran las pantallas interiores
  useEffect(() => { setCat(null); setReview(false) }, [home])
  const completed = useStore((s) => s.completed)

  if (review) return <ReviewView start={start} only="vocabulario" onBack={() => setReview(false)} />
  if (cat) {
    const c = VOCAB_CATS.find((x) => x.id === cat)!
    const words = VOCAB.filter((w) => w.cat === cat)
    return (
      <div className="page">
        <Header title={c.title} onBack={() => setCat(null)} />
        <button className="btn primary wide" onClick={() => start({ title: c.title, scope: 'voc-' + c.id, activities: buildVocabTest(words), completes: ['voc-' + c.id] })}>
          Practicar esta categoría ({testLength()} actividades)
        </button>
        <WordList words={words} />
      </div>
    )
  }

  const testOf = (ids: string[], title: string, scope: string, completes: string[]) =>
    start({ title, scope, activities: buildVocabTest(VOCAB.filter((w) => ids.includes(w.cat))), completes })
  return (
    <div className="page">
      <Header title="Vocabulario" jp="ことば" />
      <ReviewBanner group="vocabulario" onOpen={() => setReview(true)} />
      <section className="card-section">
        <h2>Categorías</h2>
        <p className="muted">Entra en una categoría para ver sus palabras, pulsa «Test» para practicar solo esa, o marca varias y haz un test mezclado.</p>
        <PickGrid unit={['categoría', 'categorías']} selected={sel} setSelected={setSel}
          items={VOCAB_CATS.map((c) => ({ id: c.id, title: c.title, desc: `${VOCAB.filter((w) => w.cat === c.id).length} palabras`, img: c.img ?? `./cards/voc-${c.id}.webp`, pct: completed['voc-' + c.id] }))}
          onOpen={setCat}
          onTest={(id) => testOf([id], VOCAB_CATS.find((c) => c.id === id)!.title, 'voc-' + id, ['voc-' + id])}
          onStart={() => testOf([...sel], 'Vocabulario', 'vocab', [])} />
      </section>
    </div>
  )
}
