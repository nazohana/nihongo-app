import { useEffect, type CSSProperties } from 'react'
import { Ja } from '../lib/furigana'
import { jlptScore, JLPT_MIN, type PartScore } from '../lib/jlpt'
import { EXAM_PASS, useStore } from '../lib/store'
import { playPrize } from '../lib/sounds'
import type { ExamLevel } from '../lib/pearls'
import { Xp } from './ui'
import { Confetti } from './Badges'
import { XpBar } from './XpBar'
import './jlpt-end.css'

/** Corazones que suben flotando: x y tamaño, en % del ancho y en px, y cuándo sale y cuánto tarda cada uno */
const HEARTS = Array.from({ length: 14 }, (_, i) => ({ x: (i * 37 + 6) % 96, w: 20 + (i * 11) % 24, delay: (i * 1.7) % 6, time: 5 + (i % 4) * .8 }))

const Hearts = () => (
  <div className="hearts" aria-hidden>
    {HEARTS.map((h, i) => (
      <span key={i} style={{ left: `${h.x}%`, width: h.w, animationDelay: `${h.delay}s`, animationDuration: `${h.time}s` } as CSSProperties}>
        <svg viewBox="0 0 32 29" className={`h${i % 3}`}><path d="M16 26.5C6 19 2.5 14.5 2.5 9.5 2.5 5.5 5.5 2.5 9.2 2.5c2.9 0 5.3 1.6 6.8 4.3 1.5-2.7 3.9-4.3 6.8-4.3 3.7 0 6.7 3 6.7 7 0 5-3.5 9.5-13.5 17Z" /></svg>
      </span>
    ))}
  </div>
)

/** Confeti y corazones de haber aprobado: van por encima de toda la pantalla, sin desplazarse con el resultado */
export const JlptParty = () => <div className="jlpt-party" aria-hidden><Confetti /><Hearts /></div>

/** Pantalla final del Test JLPT: aprobado, a lo grande; si no, ánimos. Al seguir sale su omamori (giveGoldOmamori o giveOmamori, en lib/pearls.ts). */
export function JlptEnd({ level, parts, gained, onExit, onShare }: { level: ExamLevel; parts: PartScore; gained: { from: number; to: number; boost?: 2 | 3 }; onExit: () => void; onShare: () => void }) {
  const r = jlptScore(level, parts)
  // El N5 se aprueba por aciertos y no por puntos: sin columna de mínimos
  const min = level === 'N4' ? JLPT_MIN : null
  const n4 = useStore((s) => s.unlocked.N4)
  const ok = parts.lengua.ok + parts.escucha.ok, total = parts.lengua.total + parts.escucha.total
  useEffect(() => playPrize(r.pass ? 'badge' : 'suerte', .3), [])
  const weak = r.escucha / 60 < r.lengua / 120 ? 'la escucha' : 'la lengua y la lectura'
  return (
    <div className={`quiz-body result jlpt-end ${r.pass ? 'is-pass' : 'is-fail'}`}>
      <div className="cat-up" aria-hidden><img src={`./covers/${r.pass ? 'gato-banzai' : 'gato-bandana'}.webp`} alt="" draggable={false} /></div>
      <p className="party-jp" lang="ja"><Ja text={r.pass ? 'おめでとう！' : 'がんばって！'} /></p>
      <h2>{r.pass ? '¡Felicidades, lo has conseguido!' : '¡Ánimo, tú puedes!'}</h2>
      <p className="jlpt-msg">{r.pass
        ? <>Has aprobado el <b>Test JLPT {level}</b> con {ok} de {total} aciertos{min ? '' : ` (${r.pct}%)`}.{level === 'N5' && <> <b>El N4 ya está desbloqueado</b>: lo tienes en Temas.</>}</>
        : <>Esta vez no ha podido ser, pero has llegado hasta el final y eso ya es mucho. Repasa sobre todo <b>{weak}</b>: tus fallos te esperan en Repaso.</>}</p>
      {!r.pass && level === 'N5' && <p className="jlpt-msg">Has acertado un {r.pct}%. Necesitas al menos un <b>{EXAM_PASS}%</b> para aprobar{!n4 && ' y desbloquear el N4'}.</p>}
      <div className="xp-gain"><Xp n={gained.to - gained.from} sign="+" />{gained.boost && <span className="x2-tag">X{gained.boost}</span>}</div>
      <XpBar from={gained.from} to={gained.to} />
      <table className="jlpt-table">
        <thead><tr><th>Prueba</th><th>Aciertos</th><th>Puntos</th>{min && <th>Mínimo</th>}</tr></thead>
        <tbody>
          <tr><td>Lengua y lectura</td><td>{parts.lengua.ok}/{parts.lengua.total}</td><td>{r.lengua}/120</td>{min && <td>{min.lengua}</td>}</tr>
          <tr><td>Escucha</td><td>{parts.escucha.ok}/{parts.escucha.total}</td><td>{r.escucha}/60</td>{min && <td>{min.escucha}</td>}</tr>
          <tr><th>Total</th><th>{ok}/{total}</th><th>{r.total}/180</th>{min && <th>{min.total}</th>}</tr>
        </tbody>
      </table>
      <p className="muted">Puntuación orientativa: el examen oficial usa su propia escala.</p>
      <div className="result-cta"><button className="btn" onClick={onShare}>Compartir</button><button className="btn primary" onClick={onExit}>Continuar</button></div>
    </div>
  )
}
