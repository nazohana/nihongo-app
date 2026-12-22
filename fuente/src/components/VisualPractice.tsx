import type { StartQuiz } from '../App'
import { VOCAB } from '../data/vocab'
import { buildTest, vocabUnits } from '../lib/engine'
import { useStore } from '../lib/store'
import { buildVisual, hasPic } from '../lib/visual'
import { Grade } from './ui'

const MODES = [
  { id: 'vis-historietas', title: 'Historietas', desc: 'Mira las viñetas y elige o escribe qué está ocurriendo.', img: 'gato-roba' },
  { id: 'vis-palabras', title: 'Viñetas y palabras', desc: 'Relaciona cada ilustración con su palabra en japonés.', img: 'v-pez' },
  { id: 'vis-secuencias', title: 'Ordena la secuencia', desc: 'Lee qué hace クコさん y pon las viñetas en orden.', img: 'correr' },
]
const VISUAL_KINDS = ['picToWord', 'wordToPic', 'picMatch', 'picWrite']

/** Tests solo de actividades ilustradas. */
export function VisualPractice({ start }: { start: StartQuiz }) {
  const completed = useStore((s) => s.completed)
  const n4 = useStore((s) => s.unlocked.N4)
  const go = (m: (typeof MODES)[number]) => start({
    title: m.title, scope: m.id, completes: [m.id],
    activities: m.id === 'vis-palabras' ? buildTest(vocabUnits(VOCAB.filter(hasPic)), 10, VISUAL_KINDS)
      : buildVisual(m.id === 'vis-historietas' ? 'historietas' : 'secuencias', n4 ? 'N4' : 'N5'),
  })
  return (
    <section className="visual-practice">
      <h2 className="level-title">Practica con ilustraciones</h2>
      <div className="sub-grid">
        {MODES.map((m) => (
          <button key={m.id} className="sub-card" onClick={() => go(m)}>
            <span className="sub-img"><img src={`./scenes/${m.img}.webp`} alt="" loading="lazy" /></span>
            <Grade pct={completed[m.id]} />
            <span className="sub-body"><span className="li-title">{m.title}</span><span className="sub-desc">{m.desc}</span></span>
          </button>
        ))}
      </div>
    </section>
  )
}
