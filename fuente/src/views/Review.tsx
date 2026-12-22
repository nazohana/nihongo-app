import type { StartQuiz } from '../App'
import { Header, Icon } from '../components/ui'
import { useStore } from '../lib/store'
import { buildTest, unitsFromRefs, ITEM_BY_ID, VOCAB_BY_ID, KANA_BY_ID, KANJI_BY_ID } from '../lib/engine'
import { Ja, fillBlank, blankOf } from '../lib/furigana'
import { describeScene } from '../lib/visual'
import type { ItemRef } from '../lib/types'

function describe(r: ItemRef): { jp: string; es: string; kind: string } {
  if (r.src === 'grammar') { const it = ITEM_BY_ID.get(r.id); return { jp: it ? fillBlank(it.jp, blankOf(it.jp) ?? '') : r.id, es: it?.es ?? '', kind: 'Gramática' } }
  if (r.src === 'vocab') { const v = VOCAB_BY_ID.get(r.id); return { jp: v?.jp ?? r.id, es: v?.es ?? '', kind: 'Vocabulario' } }
  if (r.src === 'kana') { const k = KANA_BY_ID.get(r.id); return { jp: r.id, es: k?.r.split('/')[0] ?? '', kind: 'Kana' } }
  if (r.src === 'scene') return { ...describeScene(r.id), kind: 'Ilustración' }
  const k = KANJI_BY_ID.get(r.id); return { jp: r.id, es: k?.es ?? '', kind: 'Kanji' }
}

export function ReviewTab({ start }: { start: StartQuiz }) {
  const review = useStore((s) => s.review)
  const entries = Object.values(review).sort((a, b) => b.fails - a.fails || b.last - a.last)
  const begin = () => {
    // prioriza lo más fallado, pero mezcla para variar
    const refs = entries.slice(0, 30).map((e) => e.ref)
    start({ title: 'Repaso', scope: 'repaso', activities: buildTest(unitsFromRefs(refs)), completes: [], review: true })
  }
  return (
    <div className="page">
      <Header title="Repaso" jp="ふくしゅう" />
      {entries.length === 0 ? (
        <div className="empty">
          <div className="big-emoji"><Icon name="trofeo" size={96} /></div>
          <p>No tienes nada pendiente. Las actividades que falles en cualquier test aparecerán aquí.</p>
        </div>
      ) : (
        <>
          <p className="muted lead">Tienes <b>{entries.length}</b> elementos por repasar. Cada uno sale de la lista cuando lo aciertas 2 veces seguidas en Repaso.</p>
          <button className="btn primary wide" onClick={begin}>Empezar repaso (10 actividades)</button>
          <div className="list review-list">
            {entries.map((e) => {
              const d = describe(e.ref)
              return (
                <div key={`${e.ref.src}:${e.ref.id}`} className="list-item static">
                  <span className="li-main">
                    <span className="li-title"><Ja text={d.jp} /></span>
                    <span className="li-sub">{d.es}</span>
                  </span>
                  <span className="tag">{d.kind}</span>
                  <span className="fails" title="Veces fallado">✕{e.fails}</span>
                  <span className="streak">{'●'.repeat(e.streak)}{'○'.repeat(2 - e.streak)}</span>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
