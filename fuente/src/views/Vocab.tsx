import { useState } from 'react'
import { useBack } from '../lib/back'
import type { StartQuiz } from '../App'
import { HeroHeader, PickGrid } from '../components/ui'
import { WordList } from '../components/WordList'
import { UnfinishedCard } from '../components/Unfinished'
import { WeeklyModule } from '../components/Weekly'
import type { QuizSpec } from '../components/Quiz'
import { VOCAB, VOCAB_CATS } from '../data/vocab'
import { Ja } from '../lib/furigana'
import { buildVocabTest } from '../lib/mix'
import { dueOf } from '../lib/lesson'
import { testLength } from '../lib/pace'
import { orResume } from '../lib/unfinished'
import { shortEs } from '../lib/visual'
import { useStore } from '../lib/store'

const catWords = (id: string) => VOCAB.filter((w) => w.cat === id)
/** El test de una categoría */
const catTest = ({ id, title }: (typeof VOCAB_CATS)[number]): QuizSpec => ({ title, scope: 'voc-' + id, activities: buildVocabTest(catWords(id)), completes: ['voc-' + id] })

/** Módulo de Home: la categoría que toca; «Ver todos» abre la página con todas */
export function VocabSection({ start, onOpen }: { start: StartQuiz; onOpen: () => void }) {
  const cat = useStore((s) => dueOf(VOCAB_CATS.map((c) => ({ ...c, id: 'voc-' + c.id })), s.completed).id).slice(4), c = VOCAB_CATS.find((x) => x.id === cat)!
  return <WeeklyModule place="vocabulario" title="Amplía tu vocabulario" text={`Te toca «${c.title.replace(/: .*/, '')}»: ${catWords(cat).filter((_, i) => i % 5 === 0).slice(0, 3).map((w) => shortEs(w.es)).join(', ')} y más, con su dibujo.`} onOpen={onOpen}
    button={{ label: 'Practicar estas palabras', onClick: () => start(orResume(catTest(c))) }} />
}

/** Página con todas las categorías */
export function VocabView({ start, onBack }: { start: StartQuiz; onBack: () => void }) {
  const [cat, setCat] = useState<string | null>(null)
  const [sel, setSel] = useState(new Set(VOCAB_CATS.slice(0, 3).map((c) => c.id)))
  useBack(!!cat, () => setCat(null))
  const completed = useStore((s) => s.completed)

  if (cat) {
    const c = VOCAB_CATS.find((x) => x.id === cat)!
    const words = catWords(cat)
    return (
      <div className="page">
        <HeroHeader over="Vocabulario" title={<Ja text={c.title} />} img={`./heads/${c.img?.match(/\w+(?=\.webp)/)![0] ?? 'voc-' + c.id}.webp`} onBack={() => setCat(null)} />
        <UnfinishedCard start={start} has={(scope) => scope === 'voc-' + c.id} />
        <button className="btn primary wide" onClick={() => start(catTest(c))}>
          Practica esta categoría ({testLength()} actividades)
        </button>
        <WordList words={words} />
      </div>
    )
  }

  return (
    <div className="page">
      <HeroHeader title="Vocabulario" jp="ことば" img="./heads/vocabulario.webp" onBack={onBack} />
      <UnfinishedCard start={start} named has={(scope) => scope === 'vocab' || scope.startsWith('voc-')} />
      <section className="card-section">
        <h2>Categorías</h2>
        <p className="muted">Entra en una categoría para ver sus palabras y practicarla, o marca varias y practica todo mezclado.</p>
        <PickGrid unit={['categoría', 'categorías']} selected={sel} setSelected={setSel}
          items={VOCAB_CATS.map((c) => ({ id: c.id, title: c.title, desc: `${catWords(c.id).length} palabras`, img: c.img ?? `./cards/voc-${c.id}.webp`, pct: completed['voc-' + c.id] }))}
          onOpen={setCat}
          onStart={() => start({ title: 'Vocabulario', scope: 'vocab', activities: buildVocabTest(VOCAB.filter((w) => sel.has(w.cat))), completes: [] })} />
      </section>
    </div>
  )
}
