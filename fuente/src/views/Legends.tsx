import type { StartQuiz } from '../App'
import { moduleGo } from '../components/GoOn'
import { WeeklyCard, WeeklyModule } from '../components/Weekly'
import { KIND_NAME, legendDue, legendKey, legendPic, legends, legendSpec, type LegendKind } from '../lib/legends'
import { useStore } from '../lib/store'
import { useLefts } from '../lib/unfinished'
import { SectionPage } from './Media'

const KINDS: LegendKind[] = ['mito', 'historia']

/** Módulo de Home: el relato que toca; «Ver todos los relatos» abre su página */
export function LegendsSection({ start, onOpen }: { start: StartQuiz; onOpen: () => void }) {
  const due = useStore((s) => legendDue(s.completed)), left = useLefts(start).of(legendKey(due))
  return <WeeklyModule all="Ver todos los relatos" place="leyendas" title="Mitología e historia de Japón" text={`«${due.title}». ${due.about}`} onOpen={onOpen} {...moduleGo(left, { label: 'Leer el relato', onClick: () => start(legendSpec(due)) })} />
}

/** Su página: primero los mitos y después la historia, en su orden */
export function LegendsView({ start, onBack }: { start: StartQuiz; onBack: () => void }) {
  const { of } = useLefts(start), completed = useStore((s) => s.completed)
  return (
    <SectionPage title="Mitología e historia" jp="神話{しんわ}と歴史{れきし}" img="leyendas" lead="Relatos ilustrados, en español, para conocer a los dioses y a las personas que hicieron Japón." onBack={onBack}>
      {KINDS.map((kind) => (
        <section key={kind} className="legend-group">
          <h2>{KIND_NAME[kind]}</h2>
          <div className="week-list">
            {legends().filter((l) => l.kind === kind).map((l, i) => {
              const pct = completed[legendKey(l)]
              return <WeeklyCard key={l.id} left={of(legendKey(l))} img={legendPic(l, COVER[l.id] ?? 1)} tag={pct !== undefined ? '✓ Leído' : `Relato ${i + 1}`} title={l.title} text={l.about} pct={pct} repeat onOpen={() => start(legendSpec(l))} />
            })}
          </div>
        </section>
      ))}
    </SectionPage>
  )
}
/** La página que mejor representa cada relato */
const COVER: Record<string, number> = { cueva: 6, orochi: 2, inaba: 2, sakuya: 3, hoori: 3, himiko: 2, genji: 3, genpei: 5, mongoles: 6, unificadores: 1, barcos: 2 }
