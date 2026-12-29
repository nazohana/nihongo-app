import { useReducer, type CSSProperties, type ReactNode } from 'react'
import type { StartQuiz } from '../App'
import { duelSave, duelTest, liveDuel } from '../lib/duels'
import { toPlain } from '../lib/furigana'
import { loadTest, saveTest } from '../lib/jlpt'
import { cutOf, patternOf } from '../lib/pattern'
import { syncReminder } from '../lib/account'
import { getState, useStore } from '../lib/store'
import { isTorii, toriiImg } from '../lib/torii'
import { stories } from '../lib/stories'
import { dropUnfinished, goOn, keepUnfinished, pendingOf, resume, useAllUnfinished, type UnfinishedSpec } from '../lib/unfinished'
import type { QuizSpec } from './Quiz'
import { examCover, useJlptTry } from './jlptTry'
import { showSnack } from './Snackbar'
import './continue.css'

/** Más llenarían Home: las demás salen al acabar estas, y siguen en su apartado (ContinueIn) */
const MAX = 3
const ALPHABET: Record<string, string> = { hira: 'hira-basico', kata: 'kata-basico', kanji: 'kanji-numeros', 'hira-sueltos': 'hira-basico', 'kata-sueltos': 'kata-basico', 'kanji-sueltos': 'kanji-numeros' }

/** Qué se continúa, para su botón, y su dibujo. `art`: la trama de detrás, si va sin fondo */
function lookOf({ scope, exam, mission }: QuizSpec): { what: string; img: string; art?: CSSProperties } {
  if (exam) return { what: 'prueba', img: `./covers/${examCover(exam).replace('exam', 'practica')}.webp` }
  if (mission) return { what: 'misión', img: `./mision/${mission.theme.pic}.webp` }
  if (scope.startsWith('song-')) return { what: 'karaoke', img: `./media/${scope.slice(5)}.webp` }
  if (scope.startsWith('story-')) return { what: 'historieta', img: `./scenes/${stories().find((x) => 'story-' + x.id === scope)?.pages[0].pic}.webp` }
  if (scope.startsWith('repaso')) return { what: 'repaso', img: './covers/gato-libreta.webp' }
  if (isTorii(scope)) return { what: 'test', img: toriiImg(scope), art: patternOf(scope.slice(6)) }
  if (/^t\d\d/.test(scope)) {
    const art = patternOf(scope), whole = scope.length === 3 || scope.endsWith('v')
    return { what: scope.length === 3 ? 'test' : 'lección', img: art ? cutOf(scope) : whole ? `./covers/${scope.slice(0, 3)}.webp` : `./subs/${scope}.webp`, art }
  }
  return { what: 'test', img: `./cards/${scope === 'vocab' ? 'voc-expresiones' : ALPHABET[scope] ?? scope}.webp` }
}

/** Tarjeta de un test empezado, con el aspecto de las de las misiones (WeeklyCard): se sigue tocándola entera o su botón, y «Cancelar» olvida lo respondido */
function ContinueCard({ title, saved, what, img, art, onOpen, onCancel }: { title: string; saved: UnfinishedSpec['saved']; what: string; img: string; art?: CSSProperties; onOpen: () => void; onCancel: () => void }) {
  const n = pendingOf({ saved }), name = toPlain(title)
  return (
    <div className="sub-card continue-card" onClick={onOpen}>
      <span className="sub-img"><img src={img} style={art} className={art && 'cut'} alt="" draggable={false} /></span>
      <div className="sub-body">
        <span className="li-title">{name}</span>
        <span className="sub-desc">{n > 1 ? `Te quedan ${n} de ${saved.activities.length} preguntas` : n ? 'Te queda 1 pregunta' : 'Lo has respondido todo'}</span>
        <div className="continue-go" onClick={(e) => e.stopPropagation()}>
          <button className="btn primary card-cta" aria-label={`${goOn(saved, what)}: ${name}`} onClick={onOpen}>{n ? 'Continuar' : 'Ver nota'}</button>
          <button className="link" aria-label={`Cancelar: ${name}`} onClick={onCancel}>Cancelar</button>
        </div>
      </div>
    </div>
  )
}

/** Se cancela sin preguntar, con unos segundos para deshacerlo */
const undoable = (text: string, onAction: () => void) => showSnack({ text, action: 'Deshacer', onAction })
const cardOf = (spec: UnfinishedSpec, start: StartQuiz) => (
  <ContinueCard key={spec.scope} title={spec.title} saved={spec.saved} {...lookOf(spec)} onOpen={() => start(resume(spec))}
    onCancel={() => { dropUnfinished(spec.scope); undoable(`Has cancelado «${toPlain(spec.title)}».`, () => keepUnfinished(spec)) }} />
)
const List = ({ children }: { children: ReactNode[] }) => (children.length ? <section className="continue-list" aria-label="Lo que has dejado a medias">{children.slice(0, MAX)}</section> : null)

/** Lo que se ha dejado a medias, en Home, encima de la Ruta: primero los Test JLPT guardados, después el duelo y lo demás, de lo más reciente a lo más antiguo */
export function ContinueList({ start }: { start: StartQuiz }) {
  const jlpt = [useJlptTry('N5', start), useJlptTry('N4', start)]
  const duels = useStore((s) => s.duels), others = useAllUnfinished()
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  const duel = liveDuel(duels), played = duel && !duel.mine ? loadTest(duelSave(duel.id)) : undefined
  /** El Test JLPT y los duelos guardan lo suyo aparte: se olvida lo respondido, pero el intento pagado y el duelo siguen abiertos */
  const cancel = (id: string, text: string, after?: () => unknown) => {
    const saved = loadTest(id) ?? null, put = (s: typeof saved) => { saveTest(id, s); after?.(); redraw() }
    put(null)
    undoable(text, () => put(saved))
  }
  return <List>{[
    ...(['N5', 'N4'] as const).flatMap((level, i) => {
      const { saved, title, go } = jlpt[i]
      return saved?.results.some(Boolean) ? [<ContinueCard key={level} title={title} saved={saved} what="test" img={`./covers/${examCover(level)}.webp`} onOpen={go}
        onCancel={() => cancel(level, `Has cancelado el ${title}. Tu intento sigue abierto y puedes empezarlo de nuevo.`, syncReminder)} />] : []
    }),
    ...(duel && played?.results.some(Boolean) ? [<ContinueCard key="duelo" title={`Duelo con ${duel.rival.name}`} saved={played} what="duelo" img="./covers/gato-bandana.webp"
      onOpen={() => { const now = liveDuel(getState().duels); if (now && !now.mine) start(duelTest(now)) }}
      onCancel={() => cancel(duelSave(duel.id), 'Has cancelado el test. El duelo sigue abierto y puedes empezarlo de nuevo.')} />] : []),
    ...others.map((spec) => cardOf(spec, start)),
  ]}</List>
}

/** Las mismas tarjetas en la portada de un apartado, con sus tests. `has`: cuáles son suyos. Dentro de cada lección o categoría no salen. */
export function ContinueIn({ start, has }: { start: StartQuiz; has: (scope: string) => boolean }) {
  return <List>{useAllUnfinished().filter((spec) => has(spec.scope)).map((spec) => cardOf(spec, start))}</List>
}
