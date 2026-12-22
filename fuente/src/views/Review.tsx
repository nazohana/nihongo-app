import { useCallback, useState } from 'react'
import type { StartQuiz } from '../App'
import { Header, Icon } from '../components/ui'
import { SwipeRow } from '../components/SwipeRow'
import { showSnack } from '../components/Snackbar'
import { markLearned, refKey, toggleMark, useStore, type ReviewEntry } from '../lib/store'
import { buildTest, unitsFromRefs, ITEM_BY_ID, VOCAB_BY_ID, KANA_BY_ID, KANJI_BY_ID } from '../lib/engine'
import { describeJlpt, jlptSkill } from '../lib/jlpt'
import { Ja, fillBlank, blankOf, toPlain } from '../lib/furigana'
import { formTitle } from '../lib/conjugate'
import { modelOf } from '../lib/words'
import { describeScene } from '../lib/visual'
import type { ItemRef } from '../lib/types'

function describe(r: ItemRef): { jp: string; es: string; kind: string } {
  if (r.src === 'grammar') { const it = ITEM_BY_ID.get(r.id); return { jp: it ? fillBlank(it.jp, blankOf(it.jp) ?? '') : r.id, es: it?.es ?? '', kind: 'Gramática' } }
  if (r.src === 'conj') return { jp: modelOf(r), es: `${formTitle(r.form)} de ${toPlain(r.base)} (${r.es})`, kind: 'Conjugación' }
  if (r.src === 'vocab') { const v = VOCAB_BY_ID.get(r.id); return { jp: v?.jp ?? r.id, es: v?.es ?? '', kind: 'Vocabulario' } }
  if (r.src === 'word') return { jp: r.jp, es: r.es || (r.ctx ? `En: ${toPlain(r.ctx.jp)}` : ''), kind: 'Vocabulario' }
  if (r.src === 'kana') { const k = KANA_BY_ID.get(r.id); return { jp: r.id, es: k?.r.split('/')[0] ?? '', kind: 'Kana' } }
  if (r.src === 'jlpt') return describeJlpt(r.id)
  if (r.src === 'scene') return { ...describeScene(r.id), kind: 'Ilustración' }
  const k = KANJI_BY_ID.get(r.id); return { jp: r.id, es: k?.es ?? '', kind: 'Kanji' }
}

/** Aviso al marcar como aprendida, con el nombre y el género de cada tipo. */
const LEARNED: Record<string, [string, string]> = {
  Vocabulario: ['La palabra', 'aprendida'], Conjugación: ['La forma', 'aprendida'], Gramática: ['La frase', 'aprendida'], Kana: ['El kana', 'aprendido'], Kanji: ['El kanji', 'aprendido'],
}

type Group = 'todo' | 'gramatica' | 'vocabulario'
/** Kana y kanji van con el vocabulario; lectura y escucha del JLPT, con la gramática: solo hay dos grupos. */
const groupOf = (r: ItemRef): Group => (r.src === 'grammar' || (r.src === 'jlpt' && jlptSkill(r.id) !== 'vocab') || r.src === 'conj' || r.src === 'scene' ? 'gramatica' : 'vocabulario')
const GROUPS: { id: Group; label: string; title: string }[] = [
  { id: 'todo', label: 'Todo', title: 'Repaso' },
  { id: 'gramatica', label: 'Gramática', title: 'Repaso de gramática' },
  { id: 'vocabulario', label: 'Vocabulario', title: 'Repaso de vocabulario' },
]

/** Mitad lo más fallado y mitad lo más reciente, para que lo recién marcado también salga. */
function pickForReview(entries: ReviewEntry[], n = 30): ReviewEntry[] {
  const worst = entries.slice(0, n / 2)
  const recent = entries.filter((e) => !worst.includes(e)).sort((a, b) => b.last - a.last)
  return [...worst, ...recent].slice(0, n)
}

export function ReviewTab({ start }: { start: StartQuiz }) {
  const review = useStore((s) => s.review)
  const [group, setGroup] = useState<Group>('todo')
  const [open, setOpen] = useState<{ key: string; side: 'left' | 'right' } | null>(null)
  const setOpenRow = useCallback((key: string, side: 'left' | 'right' | null) => setOpen((o) => (side ? { key, side } : o?.key === key ? null : o)), [])
  const learn = (e: ReviewEntry) => {
    const d = describe(e.ref), [name, done] = LEARNED[d.kind] ?? ['La actividad', 'aprendida']
    setOpen(null)
    const undo = markLearned(e.ref)
    showSnack({ text: <>{name} «<Ja text={d.jp} />» ha sido {done}</>, action: 'Deshacer', onAction: undo })
  }
  const all = Object.values(review).sort((a, b) => b.fails - a.fails || b.last - a.last)
  const inGroup = (g: Group) => (g === 'todo' ? all : all.filter((e) => groupOf(e.ref) === g))
  const entries = inGroup(group)
  const g = GROUPS.find((x) => x.id === group)!
  const begin = () =>
    start({ title: g.title, scope: group === 'todo' ? 'repaso' : `repaso-${group}`, activities: buildTest(unitsFromRefs(pickForReview(entries).map((e) => e.ref))), completes: [], review: true })
  return (
    <div className="page">
      <Header title="Repaso" jp="ふくしゅう" />
      {all.length === 0 ? (
        <div className="empty">
          <div className="big-emoji"><Icon name="trofeo" size={96} /></div>
          <p>No tienes nada pendiente. Aquí aparecerán las actividades que falles y las palabras que marques al tocarlas en un enunciado.</p>
        </div>
      ) : (
        <>
          <div className="segmented review-groups" role="tablist">
            {GROUPS.map((x) => (
              <button key={x.id} role="tab" aria-selected={group === x.id} className={group === x.id ? 'on' : ''} onClick={() => setGroup(x.id)}>
                {x.label} <small>{inGroup(x.id).length}</small>
              </button>
            ))}
          </div>
          {entries.length === 0 ? (
            <p className="muted review-none">No tienes nada pendiente de {g.label.toLowerCase()}.</p>
          ) : (
            <>
              <p className="muted">Cada elemento sale de la lista cuando lo aciertas 2 veces seguidas en Repaso.</p>
              <button className="btn primary wide" onClick={begin}>{group === 'todo' ? 'Repasar todo' : `Repasar ${g.label.toLowerCase()}`} (hasta 10 actividades)</button>
              <div className="list review-list">
                {entries.map((e) => {
                  const d = describe(e.ref)
                  const key = refKey(e.ref)
                  return (
                    <SwipeRow key={key} open={open?.key === key ? open.side : null} onOpen={(s) => setOpenRow(key, s)} onAction={() => learn(e)} action={<><span aria-hidden>✓</span>Aprendida</>}>
                    <div className="list-item static">
                      <span className="li-main">
                        <span className="li-title"><Ja text={d.jp} /></span>
                        <span className="li-sub">{d.es}</span>
                        <span className="review-tags">
                          <span className="tag">{d.kind}</span>
                          {e.marked && <button className="link" onClick={() => toggleMark([e.ref], false)}>Quitar marca</button>}
                        </span>
                      </span>
                      {e.fails > 0 && <span className="fails" title="Veces fallado">✕{e.fails}</span>}
                      <span className="streak">{'●'.repeat(e.streak)}{'○'.repeat(2 - e.streak)}</span>
                    </div>
                    </SwipeRow>
                  )
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
