import { useEffect, useState } from 'react'
import { useBack } from '../lib/back'
import type { StartQuiz } from '../App'
import { Header, HeroHeader, PickGrid } from '../components/ui'
import { WordList } from '../components/WordList'
import { UnfinishedCard } from '../components/Unfinished'
import { VOCAB, VOCAB_CATS } from '../data/vocab'
import { Ja } from '../lib/furigana'
import { buildVocabTest } from '../lib/mix'
import { testLength } from '../lib/pace'
import { useStore } from '../lib/store'

export function VocabTab({ start, home }: { start: StartQuiz; home?: number }) {
  const [cat, setCat] = useState<string | null>(null)
  const [sel, setSel] = useState(new Set(VOCAB_CATS.slice(0, 3).map((c) => c.id)))
  // Al tocar otra vez su pestaña se cierran las pantallas interiores
  useEffect(() => setCat(null), [home])
  useBack(!!cat, () => setCat(null))
  const completed = useStore((s) => s.completed)

  if (cat) {
    const c = VOCAB_CATS.find((x) => x.id === cat)!
    const words = VOCAB.filter((w) => w.cat === cat)
    return (
      <div className="page">
        <HeroHeader over="Vocabulario" title={<Ja text={c.title} />} img={`./heads/${c.img?.match(/\w+(?=\.webp)/)![0] ?? 'voc-' + c.id}.webp`} onBack={() => setCat(null)} />
        <UnfinishedCard start={start} has={(scope) => scope === 'voc-' + c.id} />
        <button className="btn primary wide" onClick={() => start({ title: c.title, scope: 'voc-' + c.id, activities: buildVocabTest(words), completes: ['voc-' + c.id] })}>
          Practica esta categoría ({testLength()} actividades)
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
      <UnfinishedCard start={start} named has={(scope) => scope === 'vocab' || scope.startsWith('voc-')} />
      <section className="card-section">
        <h2>Categorías</h2>
        <p className="muted">Entra en una categoría para ver sus palabras, pulsa «Practica» para hacer solo esa, o marca varias y practica todo mezclado.</p>
        <PickGrid unit={['categoría', 'categorías']} selected={sel} setSelected={setSel}
          items={VOCAB_CATS.map((c) => ({ id: c.id, title: c.title, desc: `${VOCAB.filter((w) => w.cat === c.id).length} palabras`, img: c.img ?? `./cards/voc-${c.id}.webp`, pct: completed['voc-' + c.id] }))}
          onOpen={setCat}
          onTest={(id) => testOf([id], VOCAB_CATS.find((c) => c.id === id)!.title, 'voc-' + id, ['voc-' + id])}
          onStart={() => testOf([...sel], 'Vocabulario', 'vocab', [])} />
      </section>
    </div>
  )
}
