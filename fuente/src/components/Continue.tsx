import type { CSSProperties } from 'react'
import type { StartQuiz } from '../App'
import { keyOf, restart, resume, useAllUnfinished } from '../lib/unfinished'
import { examCover, useJlptTry } from './jlptTry'
import { WeeklyCard } from './Weekly'
import './continue.css'

const NAME = 'Lo que has dejado a medias'
/** Al principio de la página de una sección, lo que está a medias y no tiene en ella su propia tarjeta: un test de varias categorías, grupos o lecciones. `has`: cuáles, por su clave (keyOf) */
export function ContinueIn({ start, has, img, art }: { start: StartQuiz; has: (key: string) => boolean; img: string; art?: CSSProperties }) {
  const list = useCards(start, has, img, art)
  return list.length ? <section className="continue-list" aria-label={NAME}>{list}</section> : null
}
const useCards = (start: StartQuiz, has: (key: string) => boolean, img: string, art?: CSSProperties) => useAllUnfinished().filter((spec) => has(keyOf(spec))).map((spec) => (
  <WeeklyCard key={keyOf(spec)} img={img} art={art} title={spec.title} left={{ saved: spec.saved, placement: !!spec.placement, go: () => start(resume(spec)), again: () => start(restart(spec)) }} />
))

/** Lo mismo en la página de un nivel: su Test JLPT, su práctica y, en el N5, la prueba de nivel. Las tarjetas de los exámenes están al final de una página muy larga */
export function ContinueLevel({ start, level }: { start: StartQuiz; level: 'N5' | 'N4' }) {
  const { title, left } = useJlptTry(level, start)
  const list = useCards(start, (key) => key === `exam-${level}` || key === `nivel-${level}`, `./covers/${examCover(level).replace('exam', 'practica')}.webp`)
  return left || list.length ? <section className="continue-list" aria-label={NAME}>{left && <WeeklyCard img={`./covers/${examCover(level)}.webp`} title={title} left={left} />}{list}</section> : null
}
