import { useEffect, useState } from 'react'
import type { StartQuiz } from '../App'
import { Header, Progress, Icon, PickGrid } from '../components/ui'
import { KANA, KANA_GROUPS } from '../data/kana'
import { KANJI, KANJI_GROUPS } from '../data/kanji'
import { buildKanaTest, buildTest, kanjiUnits } from '../lib/engine'
import { speak } from '../lib/speech'
import { Ja } from '../lib/furigana'
import { useStore } from '../lib/store'
import { ReviewBanner, ReviewView } from './Review'
import type { KanjiChar } from '../lib/types'

type Mode = 'hira' | 'kata' | 'kanji'

export function AlphabetsTab({ start, home }: { start: StartQuiz; home?: number }) {
  const [mode, setMode] = useState<Mode>('hira')
  const [review, setReview] = useState(false)
  // Al tocar otra vez su pestaña se cierran las pantallas interiores
  useEffect(() => { setReview(false) }, [home])
  if (review) return <ReviewView start={start} only="alfabeto" onBack={() => setReview(false)} />
  return (
    <div className="page">
      <Header title="Alfabetos" jp="もじ" />
      <ReviewBanner group="alfabeto" onOpen={() => setReview(true)} />
      <div className="segmented">
        <button className={mode === 'hira' ? 'on' : ''} onClick={() => setMode('hira')}>ひらがな</button>
        <button className={mode === 'kata' ? 'on' : ''} onClick={() => setMode('kata')}>カタカナ</button>
        <button className={mode === 'kanji' ? 'on' : ''} onClick={() => setMode('kanji')}>漢字</button>
      </div>
      {mode === 'kanji' ? <KanjiSection start={start} /> : <KanaSection key={mode} script={mode} start={start} />}
    </div>
  )
}

function KanaSection({ script, start }: { script: 'hira' | 'kata'; start: StartQuiz }) {
  const groups = KANA_GROUPS.filter((g) => g.id.startsWith(script))
  const [sel, setSel] = useState(new Set([groups[0].id]))
  const completed = useStore((s) => s.completed)
  const begin = () => {
    const chars = KANA.filter((k) => sel.has(k.group))
    start({ title: script === 'hira' ? 'Hiragana' : 'Katakana', scope: script, activities: buildKanaTest(chars), completes: [...sel] })
  }
  return (
    <>
      <section className="card-section">
        <h2>Practicar</h2>
        <PickGrid unit={['grupo', 'grupos']} selected={sel} setSelected={setSel} onStart={begin}
          items={groups.map((g) => ({ id: g.id, title: g.title, desc: `${KANA.filter((k) => k.group === g.id).length} caracteres`, img: `./cards/${g.id}.webp`, pct: completed[g.id] }))}
          onOpen={(id) => document.getElementById('g-' + id)?.scrollIntoView({ behavior: 'smooth' })}
          onTest={(id) => start({ title: groups.find((g) => g.id === id)!.title, scope: id, activities: buildKanaTest(KANA.filter((k) => k.group === id)), completes: [id] })} />
      </section>
      {groups.map((g) => (
        <section className="card-section" key={g.id} id={'g-' + g.id}>
          <h2>{g.title} <Progress pct={completed[g.id]} /></h2>
          <div className="kana-grid">
            {KANA.filter((k) => k.group === g.id).map((k) => (
              <button key={k.k} className="kana-cell" onClick={() => speak(k.k)}>
                <span lang="ja">{k.k}</span>
                <small>{k.r.split('/')[0]}</small>
              </button>
            ))}
          </div>
        </section>
      ))}
    </>
  )
}

function KanjiSection({ start }: { start: StartQuiz }) {
  const [sel, setSel] = useState(new Set([KANJI_GROUPS[0].id]))
  const [open, setOpen] = useState<KanjiChar | null>(null)
  const completed = useStore((s) => s.completed)
  const begin = () => start({ title: 'Kanji', scope: 'kanji', activities: buildTest(kanjiUnits(KANJI.filter((k) => sel.has(k.group)))), completes: [...sel].map((g) => 'kanji-' + g) })
  return (
    <>
      <section className="card-section">
        <h2>Practicar</h2>
        <PickGrid unit={['grupo', 'grupos']} selected={sel} setSelected={setSel} onStart={begin}
          items={KANJI_GROUPS.map((g) => ({ id: g.id, title: g.title, desc: `${KANJI.filter((k) => k.group === g.id).length} kanji`, img: `./cards/kanji-${g.id}.webp`, pct: completed['kanji-' + g.id] }))}
          onOpen={(id) => document.getElementById('k-' + id)?.scrollIntoView({ behavior: 'smooth' })}
          onTest={(id) => start({ title: 'Kanji: ' + KANJI_GROUPS.find((g) => g.id === id)!.title, scope: 'kanji-' + id, activities: buildTest(kanjiUnits(KANJI.filter((k) => k.group === id))), completes: ['kanji-' + id] })} />
      </section>
      {KANJI_GROUPS.map((g) => (
        <section className="card-section" key={g.id} id={'k-' + g.id}>
          <h2>{g.title} <Progress pct={completed['kanji-' + g.id]} /></h2>
          <div className="kana-grid kanji-grid">
            {KANJI.filter((k) => k.group === g.id).map((k) => (
              <button key={k.k} className="kana-cell" onClick={() => setOpen(k)}>
                <span lang="ja">{k.k}</span>
                <small>{k.es.split(';')[0]}</small>
              </button>
            ))}
          </div>
        </section>
      ))}
      {open && (
        <div className="modal" onClick={() => setOpen(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="kanji-big" lang="ja">{open.k}</div>
            <p className="kanji-es">{open.es}</p>
            <p><b>On:</b> <span lang="ja">{open.on || '—'}</span> · <b>Kun:</b> <span lang="ja">{open.kun || '—'}</span></p>
            <div className="examples">
              {open.ex.map((e, i) => (
                <button key={i} className="example" onClick={() => speak(e.jp)}>
                  <span className="ex-jp"><Ja text={e.jp} /></span><span className="ex-es">{e.es}</span><span className="ex-play"><Icon name="audio" size={26} /></span>
                </button>
              ))}
            </div>
            <button className="btn wide" onClick={() => setOpen(null)}>Cerrar</button>
          </div>
        </div>
      )}
    </>
  )
}
