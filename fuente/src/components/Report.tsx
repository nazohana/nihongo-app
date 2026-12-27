import type { ReportKind } from '../lib/reports'
import { Sheet } from './Sheet'
import { Chev, Icon } from './ui'
import './report.css'

const REASONS: { kind: ReportKind; icon: string; title: string; sub: string }[] = [
  { kind: 'correcta', icon: 'respuesta-bien', title: 'Mi respuesta era correcta', sub: 'La damos por buena y sale de Repaso.' },
  { kind: 'entender', icon: 'entender', title: 'No se entiende', sub: 'Te ponemos otra y esta no cuenta como fallo.' },
  { kind: 'mal', icon: 'pregunta-mal', title: 'La pregunta o las respuestas están mal', sub: 'Te ponemos otra y esta no cuenta como fallo.' },
]

/** Banderita del mensaje de error de una pregunta: abre la ventana de avisar */
export const FlagButton = ({ onClick }: { onClick: () => void }) => (
  <button className="flag-card" onClick={onClick} aria-label="Avisar de un problema con esta pregunta"><Icon name="bandera" size={34} /></button>
)

/** Qué falla en la pregunta. Lo que pasa después está en `report`, en Quiz.tsx, y el aviso se manda con lib/reports.ts. */
export function ReportSheet({ onPick, onClose }: { onPick: (kind: ReportKind) => void; onClose: () => void }) {
  return (
    <Sheet title="¿Qué falla en esta pregunta?" onClose={onClose}>
      <div className="report-list">
        {REASONS.map((r) => (
          <button key={r.kind} className="list-item" onClick={() => onPick(r.kind)}>
            <Icon name={r.icon} size={44} />
            <span className="report-text"><span className="li-title">{r.title}</span><small>{r.sub}</small></span>
            <Chev />
          </button>
        ))}
      </div>
    </Sheet>
  )
}
