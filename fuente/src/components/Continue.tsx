import type { CSSProperties } from 'react'
import type { StartQuiz } from '../App'
import { duelSave, duelTest, liveDuel } from '../lib/duels'
import { toPlain } from '../lib/furigana'
import { loadTest } from '../lib/jlpt'
import { cutOf, patternOf } from '../lib/pattern'
import { getState, useStore } from '../lib/store'
import { isTorii, toriiNo } from '../lib/torii'
import { stories } from '../lib/stories'
import { goOn, pendingOf, resume, useAllUnfinished, type UnfinishedSpec } from '../lib/unfinished'
import type { QuizSpec } from './Quiz'
import { examCover, useJlptTry } from './jlptTry'
import './continue.css'

/** Más llenarían Home: las demás salen al acabar estas, y siguen en su apartado (Unfinished.tsx) */
const MAX = 3
const ALPHABET: Record<string, string> = { hira: 'hira-basico', kata: 'kata-basico', kanji: 'kanji-numeros' }

/** Qué se continúa, para su botón, y su dibujo. `art`: la trama de detrás, si va sin fondo */
function lookOf({ scope, exam, mission }: QuizSpec): { what: string; img: string; art?: CSSProperties } {
  if (exam) return { what: 'prueba', img: `./covers/${examCover(exam).replace('exam', 'practica')}.webp` }
  if (mission) return { what: 'misión', img: `./mision/${mission.theme.pic}.webp` }
  if (scope.startsWith('song-')) return { what: 'karaoke', img: `./media/${scope.slice(5)}.webp` }
  if (scope.startsWith('story-')) return { what: 'historieta', img: `./scenes/${stories().find((x) => 'story-' + x.id === scope)?.pages[0].pic}.webp` }
  if (scope.startsWith('repaso')) return { what: 'repaso', img: './covers/gato-libreta.webp' }
  if (isTorii(scope)) return { what: 'test', img: `./ruta/torii-${toriiNo(scope)}.webp`, art: patternOf(scope.slice(6)) }
  if (/^t\d\d/.test(scope)) {
    const art = patternOf(scope), whole = scope.length === 3 || scope.endsWith('v')
    return { what: scope.length === 3 ? 'test' : 'lección', img: art ? cutOf(scope) : whole ? `./covers/${scope.slice(0, 3)}.webp` : `./subs/${scope}.webp`, art }
  }
  return { what: 'test', img: `./cards/${scope === 'vocab' ? 'voc-expresiones' : ALPHABET[scope] ?? scope}.webp` }
}

function ContinueCard({ title, saved, what, img, art, onOpen }: { title: string; saved: UnfinishedSpec['saved']; what: string; img: string; art?: CSSProperties; onOpen: () => void }) {
  const n = pendingOf({ saved })
  return (
    <button className="list-item continue-card" onClick={onOpen}>
      <span className="continue-img"><img src={img} style={art} alt="" draggable={false} /></span>
      <span className="li-main">
        <span className="li-title">{toPlain(title)}</span>
        <span className="li-sub">{n > 1 ? `Te quedan ${n} de ${saved.activities.length} preguntas` : n ? 'Te queda 1 pregunta' : 'Lo has respondido todo'}</span>
        <span className="btn primary card-cta">{goOn(saved, what)}</span>
      </span>
    </button>
  )
}

/** Lo que se ha dejado a medias, en Home, encima de la Ruta: primero los Test JLPT guardados, después el duelo y lo demás, de lo más reciente a lo más antiguo */
export function ContinueList({ start }: { start: StartQuiz }) {
  const jlpt = [useJlptTry('N5', start), useJlptTry('N4', start)]
  const duels = useStore((s) => s.duels), others = useAllUnfinished()
  const duel = liveDuel(duels), played = duel && !duel.mine ? loadTest(duelSave(duel.id)) : undefined
  const cards = [
    ...(['N5', 'N4'] as const).flatMap((level, i) => {
      const { saved, title, go } = jlpt[i]
      return saved?.results.some(Boolean) ? [<ContinueCard key={level} title={title} saved={saved} what="test" img={`./covers/${examCover(level)}.webp`} onOpen={go} />] : []
    }),
    ...(duel && played?.results.some(Boolean) ? [<ContinueCard key="duelo" title={`Duelo con ${duel.rival.name}`} saved={played} what="duelo" img="./covers/gato-bandana.webp"
      onOpen={() => { const now = liveDuel(getState().duels); if (now && !now.mine) start(duelTest(now)) }} />] : []),
    ...others.map((spec) => <ContinueCard key={spec.scope} title={spec.title} saved={spec.saved} {...lookOf(spec)} onOpen={() => start(resume(spec))} />),
  ].slice(0, MAX)
  return cards.length ? <section className="list continue-list" aria-label="Lo que has dejado a medias">{cards}</section> : null
}
