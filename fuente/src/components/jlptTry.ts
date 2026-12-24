import type { StartQuiz } from '../App'
import { PRICES } from '../data/shop'
import { buildJlpt, JLPT_LENGTH, loadTest } from '../lib/jlpt'
import { askBuy, examKey, freeExams, openTry, type ExamLevel } from '../lib/pearls'
import { useStore } from '../lib/store'

/** Lo que duran 75 preguntas al ritmo del examen real: 90 minutos para 67 (N5) y 115 para 85 (N4) */
const MINUTES: Record<ExamLevel, number> = { N5: 100, N4: 100 }
export const examCover = (level: ExamLevel) => (level === 'N4' ? 'exam-n4' : 'exam')

/**
 * Intento del Test Real JLPT, en la tarjeta del examen y en la tienda. Cada uno cuesta perlas, o usa uno gratis.
 * El que se dejó a medias se sigue sin pagar, o se empieza de nuevo si fue en otro dispositivo.
 */
export function useJlptTry(level: ExamLevel, start: StartQuiz) {
  const free = useStore((s) => freeExams(s.pearls))
  const paid = useStore((s) => openTry(s, level))
  const saved = paid ? loadTest(level) : undefined
  const title = `Test Real JLPT ${level}`
  const begin = () => start({ title, scope: `jlpt-${level}`, activities: saved?.activities ?? buildJlpt(level), completes: [], exam: level, jlpt: true, saved })
  const ask = () => askBuy({
    key: examKey(level), price: free ? 0 : PRICES.jlpt[level], img: `./covers/${examCover(level)}.webp`, title,
    text: `Un intento: ${JLPT_LENGTH} preguntas como las del examen, en unos ${MINUTES[level]} minutos. ${free > 1 ? `Usas uno de tus ${free} exámenes gratis. ` : free ? 'Usas tu examen gratis. ' : ''}Puedes salir y seguir más tarde por la misma pregunta.`,
    thanks: '', go: { label: 'Empezar', run: begin },
  })
  return {
    title, open: paid ? begin : ask,
    /** Sin perlas de por medio: hay un intento a medias o un examen gratis */
    label: paid ? (saved ? `Seguir por la pregunta ${saved.idx + 1}` : 'Seguir con tu intento') : free ? `Usar examen gratis${free > 1 ? ` (${free})` : ''}` : undefined,
  }
}
