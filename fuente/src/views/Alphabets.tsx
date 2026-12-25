import { useEffect, useState } from 'react'
import type { StartQuiz } from '../App'
import { Header, Progress, Icon, PickGrid } from '../components/ui'
import { KANA, KANA_GROUPS } from '../data/kana'
import { KANJI, KANJI_GROUPS } from '../data/kanji'
import { buildKanaTest, buildTest, kanjiUnits } from '../lib/engine'
import { testLength } from '../lib/pace'
import { speak } from '../lib/speech'
import { Ja } from '../lib/furigana'
import { kanaLine } from '../lib/romaji'
import { useStore } from '../lib/store'
import { ReviewBanner, ReviewView } from './Review'
import type { KanjiChar } from '../lib/types'

type Mode = 'hira' | 'kata' | 'kanji'

/** Las tres subsecciones: nombre en rōmaji y, entre paréntesis, en su propia escritura. */
const SCRIPTS: { id: Mode; title: string; jp: string; desc: string; img: string; groups: string[] }[] = [
  { id: 'hira', title: 'Hiragana', jp: 'ひらがな', desc: 'El primero que se aprende. Cada carácter es una sílaba y sirve para las palabras japonesas y la gramática.', img: 'hira-basico', groups: KANA_GROUPS.filter((g) => g.id.startsWith('hira')).map((g) => g.id) },
  { id: 'kata', title: 'Katakana', jp: 'カタカナ', desc: 'Las mismas sílabas con otra forma. Se usa para palabras de otros idiomas y nombres extranjeros.', img: 'kata-extranjero', groups: KANA_GROUPS.filter((g) => g.id.startsWith('kata')).map((g) => g.id) },
  { id: 'kanji', title: 'Kanji', jp: '漢字{かんじ}', desc: 'Caracteres de origen chino. Cada uno tiene un significado y puede leerse de varias formas.', img: 'kanji-lugares', groups: KANJI_GROUPS.map((g) => 'kanji-' + g.id) },
]

export function AlphabetsTab({ start, home, kanji }: { start: StartQuiz; home?: number; /** Al cambiar, abre los kanji */ kanji?: number }) {
  const [mode, setMode] = useState<Mode | null>(null)
  const [review, setReview] = useState(false)
  // Al tocar otra vez su pestaña se cierran las pantallas interiores
  useEffect(() => { setMode(null); setReview(false) }, [home])
  useEffect(() => { if (kanji) { setReview(false); setMode('kanji') } }, [kanji])
  const completed = useStore((s) => s.completed)
  if (review) return <ReviewView start={start} only="alfabeto" onBack={() => setReview(false)} />
  const script = SCRIPTS.find((s) => s.id === mode)
  const next = script && SCRIPTS[SCRIPTS.indexOf(script) + 1]
  if (script) return (
    <div className="page" key={script.id}>
      <Header title={script.title} jp={<Ja text={script.jp} />} onBack={() => setMode(null)} />
      {script.id === 'kanji' ? <KanjiSection start={start} /> : <KanaSection script={script.id} start={start} />}
      {next && (
        <div className="sub-grid alpha-list">
          <button className="sub-card" onClick={() => setMode(next.id)}>
            <span className="sub-img"><img src={`./cards/${next.img}.webp`} alt="" /></span>
            <span className="sub-body">
              <span className="sub-desc">Continúa con el siguiente</span>
              <span className="li-title">Estudia {next.title.toLowerCase()} <span className="alpha-jp">(<Ja text={next.jp} />)</span></span>
              <span className="sub-foot"><span className="chev alpha-next" aria-hidden>›</span></span>
            </span>
          </button>
        </div>
      )}
    </div>
  )
  return (
    <div className="page" key="portada">
      <Header title="Alfabetos" jp="もじ" />
      <p className="alpha-intro">En japonés existen tres tipos de alfabetos, que se mezclan en una misma frase: hiragana, katakana y kanji. Empieza estudiando cada uno por separado, en este orden.</p>
      <div className="sub-grid alpha-list">
        {SCRIPTS.map((s) => {
          const done = s.groups.filter((g) => (completed[g] ?? 0) >= 80).length
          return (
            <button key={s.id} className="sub-card" onClick={() => setMode(s.id)}>
              <span className="sub-img"><img src={`./cards/${s.img}.webp`} alt="" /></span>
              <span className="sub-body">
                <span className="li-title">{s.title} <span className="alpha-jp">(<Ja text={s.jp} />)</span></span>
                <span className="sub-desc">{s.desc}</span>
                <span className="sub-foot"><span className="tag">{done === s.groups.length ? '✓ Completado' : `${done}/${s.groups.length} grupos`}</span><span className="chev" aria-hidden>›</span></span>
              </span>
            </button>
          )
        })}
      </div>
      <ReviewBanner group="alfabeto" onOpen={() => setReview(true)} />
    </div>
  )
}

function KanaSection({ script, start }: { script: Exclude<Mode, 'kanji'>; start: StartQuiz }) {
  const groups = KANA_GROUPS.filter((g) => g.id.startsWith(script))
  const [sel, setSel] = useState(new Set([groups[0].id]))
  const completed = useStore((s) => s.completed)
  const begin = () => {
    const chars = KANA.filter((k) => sel.has(k.group))
    start({ title: script === 'hira' ? 'Hiragana' : 'Katakana', scope: script, activities: buildKanaTest(chars, testLength()), completes: [...sel] })
  }
  return (
    <>
      <section className="card-section">
        <h2>Tests</h2>
        <p className="muted">Toca un grupo para ver sus caracteres, pulsa «Test» para practicar solo ese, o marca varios y haz un test mezclado.</p>
        <PickGrid unit={['grupo', 'grupos']} selected={sel} setSelected={setSel} onStart={begin}
          items={groups.map((g) => ({ id: g.id, title: g.title, desc: `${KANA.filter((k) => k.group === g.id).length} caracteres`, img: `./cards/${g.id}.webp`, pct: completed[g.id] }))}
          onOpen={(id) => document.getElementById('g-' + id)?.scrollIntoView({ behavior: 'smooth' })}
          onTest={(id) => start({ title: groups.find((g) => g.id === id)!.title, scope: id, activities: buildKanaTest(KANA.filter((k) => k.group === id), testLength()), completes: [id] })} />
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
  const begin = () => start({ title: 'Kanji', scope: 'kanji', activities: buildTest(kanjiUnits(KANJI.filter((k) => sel.has(k.group))), testLength()), completes: [...sel].map((g) => 'kanji-' + g) })
  return (
    <>
      <section className="card-section">
        <h2>Tests</h2>
        <p className="muted">Toca un grupo para ver sus caracteres, pulsa «Test» para practicar solo ese, o marca varios y haz un test mezclado.</p>
        <PickGrid unit={['grupo', 'grupos']} selected={sel} setSelected={setSel} onStart={begin}
          items={KANJI_GROUPS.map((g) => ({ id: g.id, title: g.title, desc: `${KANJI.filter((k) => k.group === g.id).length} kanji`, img: `./cards/kanji-${g.id}.webp`, pct: completed['kanji-' + g.id] }))}
          onOpen={(id) => document.getElementById('k-' + id)?.scrollIntoView({ behavior: 'smooth' })}
          onTest={(id) => start({ title: 'Kanji: ' + KANJI_GROUPS.find((g) => g.id === id)!.title, scope: 'kanji-' + id, activities: buildTest(kanjiUnits(KANJI.filter((k) => k.group === id)), testLength()), completes: ['kanji-' + id] })} />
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
            <p><b>On:</b> <Ja text={open.on || '—'} reading={kanaLine(open.on)} /> · <b>Kun:</b> <Ja text={open.kun || '—'} reading={kanaLine(open.kun)} /></p>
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
