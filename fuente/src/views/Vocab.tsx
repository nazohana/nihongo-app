import { useState } from 'react'
import type { StartQuiz } from '../App'
import { Header, Progress, Icon } from '../components/ui'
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

  const testOf = (ids: string[], title: string, scope: string, completes: string[]) =>
    start({ title, scope, activities: buildTest(vocabUnits(VOCAB.filter((w) => ids.includes(w.cat)))), completes })
  const all = VOCAB_CATS.every((c) => sel.has(c.id))
  const n = sel.size
  return (
    <div className="page">
      <Header title="Vocabulario" jp="ことば" />
      <section className="card-section">
        <h2>Categorías</h2>
        <p className="muted">Entra en una categoría para ver sus palabras, pulsa «Test» para practicar solo esa, o marca varias y haz un test mezclado.</p>
        <div className="panel-row">
          <button className="link" onClick={() => setSel(all ? new Set() : new Set(VOCAB_CATS.map((c) => c.id)))}>{all ? 'Quitar todos' : 'Seleccionar todos'}</button>
        </div>
        <div className="list cat-list">
          {VOCAB_CATS.map((c) => (
            <div key={c.id} className="list-item cat-item">
              <button className="cat-open" onClick={() => setCat(c.id)}>
                <span className="li-main"><span className="li-title">{c.title}</span><span className="li-sub">{VOCAB.filter((w) => w.cat === c.id).length} palabras</span></span>
                <Progress pct={completed['voc-' + c.id]} />
                <span className="chev">›</span>
              </button>
              <button className="btn small" onClick={() => testOf([c.id], c.title, 'voc-' + c.id, ['voc-' + c.id])}>Test</button>
              <label className="mini-switch" aria-label={`Incluir ${c.title}`}>
                <input type="checkbox" checked={sel.has(c.id)} onChange={(e) => { const x = new Set(sel); e.target.checked ? x.add(c.id) : x.delete(c.id); setSel(x) }} />
                <span className="switch" />
              </label>
            </div>
          ))}
        </div>
        <div className="sticky-cta">
          <button className="btn primary wide" disabled={!n} onClick={() => testOf([...sel], 'Vocabulario', 'vocab', [])}>
            Test {n} {n === 1 ? 'categoría' : 'categorías'}
          </button>
        </div>
      </section>
    </div>
  )
}
