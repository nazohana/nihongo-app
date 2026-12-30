import { useEffect, useState } from 'react'
import { useBack } from '../lib/back'
import type { StartQuiz } from '../App'
import { WeeklyModule } from '../components/Weekly'
import { Chev, HeroHeader, Progress, Icon, PickGrid, ImgTag } from '../components/ui'
import { PickingBar, PickingLink, usePicking, type Picking } from '../components/Picking'
import { KANA, KANA_GROUPS } from '../data/kana'
import { KANJI, KANJI_GROUPS } from '../data/kanji'
import { buildKanaTest, buildKanjiTest } from '../lib/engine'
import { DONE_PCT } from '../lib/lesson'
import { testLength } from '../lib/pace'
import { speak } from '../lib/speech'
import { Ja } from '../lib/furigana'
import { kanaLine } from '../lib/romaji'
import { useStore, type State } from '../lib/store'
import { useLefts } from '../lib/unfinished'
import { ContinueIn } from '../components/Continue'
import type { KanjiChar } from '../lib/types'

export type Script = 'hira' | 'kata' | 'kanji'

/** Las tres subsecciones: nombre en rōmaji y, entre paréntesis, en su propia escritura. */
const SCRIPTS: { id: Script; title: string; jp: string; desc: string; img: string; groups: string[] }[] = [
  { id: 'hira', title: 'Hiragana', jp: 'ひらがな', desc: 'El primero que se aprende. Cada carácter es una sílaba y sirve para las palabras japonesas y la gramática.', img: 'hira-basico', groups: KANA_GROUPS.filter((g) => g.id.startsWith('hira')).map((g) => g.id) },
  { id: 'kata', title: 'Katakana', jp: 'カタカナ', desc: 'Las mismas sílabas con otra forma. Se usa para palabras de otros idiomas y nombres extranjeros.', img: 'kata-extranjero', groups: KANA_GROUPS.filter((g) => g.id.startsWith('kata')).map((g) => g.id) },
  { id: 'kanji', title: 'Kanji', jp: '漢字{かんじ}', desc: 'Caracteres de origen chino. Cada uno tiene un significado y puede leerse de varias formas.', img: 'kanji-lugares', groups: KANJI_GROUPS.map((g) => 'kanji-' + g.id) },
]

const doneIn = (groups: string[], completed: Record<string, number>) => groups.filter((g) => (completed[g] ?? 0) >= DONE_PCT).length
/** El que toca aprender: el primero con grupos por aprobar. Con el N4 abierto ya se leen los dos primeros: kanji */
const scriptNow = (s: Pick<State, 'completed' | 'unlocked'>) => (s.unlocked.N4 ? undefined : SCRIPTS.find((x) => doneIn(x.groups, s.completed) < x.groups.length)) ?? SCRIPTS[2]

/** Módulo de Home: el botón va al alfabeto que toca; «Ver todos los alfabetos», a la página con los tres */
export function AlphabetsSection({ onScript, onOpen }: { onScript: (id: Script) => void; onOpen: () => void }) {
  const { id, title } = useStore(scriptNow)
  return <WeeklyModule all="Ver todos los alfabetos" place="alfabetos" title="¡Aprende los alfabetos!" text="Hiragana, katakana y kanji, poco a poco." onOpen={onOpen}
    button={{ label: `Aprender ${title.toLowerCase()}`, onClick: () => onScript(id) }} />
}

/** Su página, con los tres. `only`: se abre directamente uno, y al volver se sale */
export function AlphabetsView({ start, only, onBack }: { start: StartQuiz; only?: Script; onBack: () => void }) {
  const [mode, setMode] = useState<Script | null>(only ?? null)
  const leave = only ? onBack : () => setMode(null)
  useBack(!!mode && !only, leave)
  const pick = usePicking()
  // Lo elegido es de una sola página
  useEffect(pick.clear, [mode])
  const completed = useStore((s) => s.completed), { last } = useLefts(start)
  const script = SCRIPTS.find((s) => s.id === mode)
  /** Test solo de lo elegido. No completa ningún grupo */
  const practice = () => {
    const kanji = script!.id === 'kanji', n = pick.picked.size, len = testLength()
    const made = kanji ? buildKanjiTest(KANJI.filter((k) => pick.picked.has(k.k)), len) : buildKanaTest(KANA.filter((k) => pick.picked.has(k.k)), len)
    // Los letreros de relleno pueden ser de otras letras (を no sale en ninguno): fuera
    const activities = made.filter((a) => a.refs.some((r) => pick.picked.has(r.id)))
    start({ title: `${n} ${script!.title.toLowerCase()}`, scope: script!.id + '-sueltos', activities, completes: [] })
    pick.clear()
  }
  if (script) return (
    <div className="page detail" key={script.id}>
      <HeroHeader title={script.title} jp={script.jp} img={`./heads/${script.img}.webp`} bar={<PickingLink pick={pick} />} onBack={leave} />
      <ContinueIn start={start} has={(key) => key === script.id || key === script.id + '-sueltos'} img={`./cards/${script.img}.webp`} />
      {script.id === 'kanji' ? <KanjiSection start={start} pick={pick} onPicked={practice} /> : <KanaSection script={script.id} start={start} pick={pick} onPicked={practice} />}
    </div>
  )
  return (
    <div className="page" key="portada">
      <HeroHeader title="Alfabetos" jp="もじ" img="./heads/alfabetos.webp" onBack={onBack} />
      <p className="alpha-intro">En japonés existen tres tipos de alfabetos, que se mezclan en una misma frase: hiragana, katakana y kanji. Empieza estudiando cada uno por separado, en este orden.</p>
      <div className="sub-grid alpha-list">
        {SCRIPTS.map((s) => {
          const done = doneIn(s.groups, completed)
          return (
            <button key={s.id} className="sub-card" onClick={() => setMode(s.id)}>
              <span className="sub-img"><img src={`./cards/${s.img}.webp`} alt="" /><ImgTag text={last((key) => key.startsWith(s.id)) ? 'A medias' : done === s.groups.length ? '✓ Completado' : `${done}/${s.groups.length} grupos`} /></span>
              <span className="sub-body">
                <span className="alpha-jp" lang="ja"><Ja text={s.jp} /></span>
                <span className="li-title">{s.title}</span>
                <span className="sub-desc">{s.desc}</span>
              </span>
              <Chev />
            </button>
          )
        })}
      </div>
    </div>
  )
}

function KanaSection({ script, start, pick, onPicked }: { script: Exclude<Script, 'kanji'>; start: StartQuiz; pick: Picking; /** Practica los caracteres elegidos */ onPicked: () => void }) {
  const groups = KANA_GROUPS.filter((g) => g.id.startsWith(script))
  const [sel, setSel] = useState(new Set<string>()), { of } = useLefts(start)
  const completed = useStore((s) => s.completed)
  /** Los grupos marcados o, sin ninguno, todos. Con uno solo, el test es el suyo: así cuenta para su misión */
  const begin = () => {
    const on = groups.filter((g) => !sel.size || sel.has(g.id)), ids = on.map((g) => g.id), one = on.length === 1
    start({ title: one ? on[0].title : script === 'hira' ? 'Hiragana' : 'Katakana', scope: one ? ids[0] : script, activities: buildKanaTest(KANA.filter((k) => ids.includes(k.group)), testLength()), completes: ids })
  }
  return (
    <>
      <section className="card-section">
        <h2>Practica</h2>
        <p className="muted">Marca los grupos que quieras practicar o toca uno para ver sus caracteres. Si no marcas nada, los practicas todos. Para elegir caracteres sueltos, mantén pulsado uno o toca «Seleccionar».</p>
        <PickGrid selected={sel} setSelected={setSel}
          items={groups.map((g) => ({ id: g.id, title: g.title, desc: `${KANA.filter((k) => k.group === g.id).length} caracteres`, img: `./cards/${g.id}.webp`, pct: completed[g.id], left: of(g.id) }))}
          onOpen={(id) => document.getElementById('g-' + id)?.scrollIntoView({ behavior: 'smooth' })} />
      </section>
      {groups.map((g) => (
        <section className="card-section" key={g.id} id={'g-' + g.id}>
          <h2>{g.title} <Progress pct={completed[g.id]} /></h2>
          <div className="kana-grid">
            {KANA.filter((k) => k.group === g.id).map((k) => (
              <button key={k.k} {...pick.card(k.k, () => speak(k.k))}>
                <span lang="ja">{k.k}</span>
                <small>{k.r.split('/')[0]}</small>
              </button>
            ))}
          </div>
        </section>
      ))}
      <PickingBar pick={pick} unit={script === 'hira' ? 'hiragana' : 'katakana'} src="kana" groups={sel.size} onPractice={pick.picked.size ? onPicked : begin} />
    </>
  )
}

function KanjiSection({ start, pick, onPicked }: { start: StartQuiz; pick: Picking; /** Practica los caracteres elegidos */ onPicked: () => void }) {
  const [sel, setSel] = useState(new Set<string>()), { of } = useLefts(start)
  const [open, setOpen] = useState<KanjiChar | null>(null)
  useBack(!!open, () => setOpen(null))
  const completed = useStore((s) => s.completed)
  const begin = () => {
    const on = KANJI_GROUPS.filter((g) => !sel.size || sel.has(g.id)), ids = on.map((g) => g.id), one = on.length === 1
    start({ title: one ? 'Kanji: ' + on[0].title : 'Kanji', scope: one ? 'kanji-' + ids[0] : 'kanji', activities: buildKanjiTest(KANJI.filter((k) => ids.includes(k.group)), testLength()), completes: ids.map((g) => 'kanji-' + g) })
  }
  return (
    <>
      <section className="card-section">
        <h2>Practica</h2>
        <p className="muted">Marca los grupos que quieras practicar o toca uno para ver sus caracteres. Si no marcas nada, los practicas todos. Para elegir caracteres sueltos, mantén pulsado uno o toca «Seleccionar».</p>
        <PickGrid selected={sel} setSelected={setSel}
          items={KANJI_GROUPS.map((g) => ({ id: g.id, title: g.title, desc: `${KANJI.filter((k) => k.group === g.id).length} kanji`, img: `./cards/kanji-${g.id}.webp`, pct: completed['kanji-' + g.id], left: of('kanji-' + g.id) }))}
          onOpen={(id) => document.getElementById('k-' + id)?.scrollIntoView({ behavior: 'smooth' })} />
      </section>
      {KANJI_GROUPS.map((g) => (
        <section className="card-section" key={g.id} id={'k-' + g.id}>
          <h2>{g.title} <Progress pct={completed['kanji-' + g.id]} /></h2>
          <div className="kana-grid kanji-grid">
            {KANJI.filter((k) => k.group === g.id).map((k) => (
              <button key={k.k} {...pick.card(k.k, () => setOpen(k))}>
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
      <PickingBar pick={pick} unit="kanji" src="kanji" groups={sel.size} onPractice={pick.picked.size ? onPicked : begin} />
    </>
  )
}
