import { useState } from 'react'
import { useBack } from '../lib/back'
import type { StartQuiz } from '../App'
import { HeroHeader, PickGrid } from '../components/ui'
import { WordList } from '../components/WordList'
import { WeeklyModule } from '../components/Weekly'
import { VOCAB, VOCAB_CATS } from '../data/vocab'
import { Ja } from '../lib/furigana'
import { buildVocabTest } from '../lib/mix'
import { catNow, catSpec, wordsOf } from '../lib/missions'
import { testLength } from '../lib/pace'
import { shortEs } from '../lib/visual'
import { useStore } from '../lib/store'
import { useLefts } from '../lib/unfinished'
import { ContinueIn } from '../components/Continue'
import { GoOn, moduleGo } from '../components/GoOn'

/** Módulo de Home: la categoría que toca; «Ver todas las categorías» abre su página */
export function VocabSection({ start, onOpen }: { start: StartQuiz; onOpen: () => void }) {
  const c = useStore(catNow)
  return <WeeklyModule all="Ver todas las categorías" place="vocabulario" title="Amplía tu vocabulario" text={`Te toca «${catName(c)}»: ${someWords(c.id)} y más, con su dibujo.`} onOpen={onOpen}
    {...moduleGo(useLefts(start).of(c.id), { label: 'Practicar estas palabras', onClick: () => start(catSpec(c)) })} />
}
/** «Países, idiomas y nacionalidades», sin las palabras que la siguen */
export const catName = ({ title }: { title: string }) => title.replace(/: .*/, '')
/** «Japón, español, chino» */
export const someWords = (id: string) => wordsOf(id).filter((_, i) => i % 5 === 0).slice(0, 3).map((w) => shortEs(w.es)).join(', ')

/** Página con todas las categorías */
export function VocabView({ start, onBack }: { start: StartQuiz; onBack: () => void }) {
  const [cat, setCat] = useState<string | null>(null)
  const [sel, setSel] = useState(new Set(VOCAB_CATS.slice(0, 3).map((c) => c.id)))
  useBack(!!cat, () => setCat(null))
  const completed = useStore((s) => s.completed)

  const { of } = useLefts(start)

  if (cat) {
    const c = VOCAB_CATS.find((x) => x.id === cat)!
    const words = wordsOf('voc-' + cat), left = of('voc-' + cat)
    return (
      <div className="page detail">
        <HeroHeader over="Vocabulario" title={<Ja text={c.title} />} img={`./heads/${c.img?.match(/\w+(?=\.webp)/)![0] ?? 'voc-' + c.id}.webp`} bar onBack={() => setCat(null)} />
        {left ? <GoOn wide left={left} /> : <button className="btn primary wide" onClick={() => start(catSpec({ ...c, id: 'voc-' + c.id }))}>
          Practica esta categoría ({testLength()} actividades)
        </button>}
        <WordList words={words} />
      </div>
    )
  }

  return (
    <div className="page">
      <HeroHeader title="Vocabulario" jp="ことば" img="./heads/vocabulario.webp" onBack={onBack} />
      <ContinueIn start={start} has={(key) => key === 'vocab'} img="./cards/voc-expresiones.webp" />
      <section className="card-section">
        <h2>Categorías</h2>
        <p className="muted">Entra en una categoría para ver sus palabras y practicarla, o marca varias y practica todo mezclado.</p>
        <PickGrid unit={['categoría', 'categorías']} selected={sel} setSelected={setSel}
          items={VOCAB_CATS.map((c) => ({ id: c.id, title: c.title, desc: `${wordsOf('voc-' + c.id).length} palabras`, img: c.img ?? `./cards/voc-${c.id}.webp`, pct: completed['voc-' + c.id], left: of('voc-' + c.id) })).sort((a, b) => +!!b.left - +!!a.left) /* lo que está a medias, primero */}
          onOpen={setCat}
          onStart={() => start({ title: 'Vocabulario', scope: 'vocab', activities: buildVocabTest(VOCAB.filter((w) => sel.has(w.cat))), completes: [] })} />
      </section>
    </div>
  )
}
