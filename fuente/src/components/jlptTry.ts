import type { StartQuiz } from '../App'
import { PRICES } from '../data/shop'
import { buildJlpt, JLPT_LENGTH, loadTest } from '../lib/jlpt'
import { askBuy, balance, buy, examKey, firstTryFree, firstTryKey, freeExams, keepKey, keptTries, openTry, spendKeptKey, type ExamLevel } from '../lib/pearls'
import { getState, useStore } from '../lib/store'
import { continueLabel, resumeAt } from '../lib/unfinished'

/** Lo que duran 75 preguntas al ritmo del examen real: 90 minutos para 67 (N5) y 115 para 85 (N4) */
const MINUTES: Record<ExamLevel, number> = { N5: 100, N4: 100 }
export const examCover = (level: ExamLevel) => (level === 'N4' ? 'exam-n4' : 'exam')
export const examLoose = (level: ExamLevel) => (level === 'N4' ? 'examen-n4' : 'examen-n5')
/** Su dibujo como producto de la tienda (scripts/productos.py) */
export const examArt = (level: ExamLevel) => `./shop/examen-${level.toLowerCase()}.webp`

/**
 * Intento del Test JLPT, en Home, en la tarjeta del examen y en la tienda. Se gastan por este orden: el primero del N5, que es gratis, uno gratis de un omamori, uno comprado en la tienda y, si no hay, perlas.
 * El que se dejó a medias se sigue sin pagar, o se empieza de nuevo si fue en otro dispositivo.
 */
export function useJlptTry(level: ExamLevel, start: StartQuiz) {
  const free = useStore((s) => freeExams(s.pearls))
  const first = useStore((s) => level === 'N5' && firstTryFree(s))
  const kept = useStore((s) => keptTries(s.pearls, level))
  const paid = useStore((s) => openTry(s, level))
  const half = paid ? loadTest(level) : undefined
  const saved = half && { ...half, idx: resumeAt(half) }
  const title = `Test JLPT ${level}`, price = PRICES.jlpt[level]
  const begin = () => start({ title, scope: `jlpt-${level}`, activities: saved?.activities ?? buildJlpt(level), completes: [], exam: level, jlpt: true, saved })
  const again = () => start({ title, scope: `jlpt-${level}`, activities: saved!.activities, completes: [], exam: level, jlpt: true, again: true })
  const short = useStore((s) => Math.max(0, price - balance(s.pearls)))
  const ready = paid || first || !!free || !!kept
  /** Lo que haya en ese momento: desde la tienda se llega recién comprado */
  const go = () => {
    const s = getState()
    if (openTry(s, level)) return begin()
    const [key, cost] = level === 'N5' && firstTryFree(s) ? [firstTryKey(), 0] : freeExams(s.pearls) ? [examKey(level), 0] : keptTries(s.pearls, level) ? [spendKeptKey(level), 0] : [examKey(level), price]
    if (buy(key, cost)) begin()
  }
  /** Con otro por hacer, el comprado espera */
  const before = paid ? 'Primero termina el que tienes empezado' : first ? 'Tu primer intento es gratis y se usa antes' : free ? 'Primero se usa el que tienes gratis' : ''
  const act = { label: saved ? continueLabel(saved) : 'Realizar test', run: go }
  return {
    title, first, /** Hay un intento abierto */ paid, minutes: MINUTES[level],
    /** El que está a medias en este dispositivo */
    saved,
    /** Lo mismo, con algo respondido, para su tarjeta */
    left: saved?.results.some(Boolean) ? { saved, go: begin, again } : undefined,
    /** Comprados y sin empezar */
    kept,
    /** En la tienda: compra uno, que queda guardado */
    open: () => askBuy({
      key: keepKey(level), price, img: examArt(level), loose: examLoose(level), title,
      text: `Un intento: ${JLPT_LENGTH} preguntas como las del examen, en unos ${MINUTES[level]} minutos. ${before ? `${before}: este queda guardado para después.` : ''}`.trim(),
      thanks: before ? `${before}. Este queda guardado para la próxima vez.` : 'Queda guardado hasta que lo empieces. Puedes salir y seguir más tarde por la misma pregunta.',
      go: act, mine: ready ? act : undefined,
    }),
    /** En Home se entra directamente: el precio va en el propio botón */
    go,
    /** Perlas que faltan para el intento */
    short: ready ? 0 : short,
    /** Sin perlas de por medio: hay un intento a medias, es el primero del N5, se tiene un examen gratis o uno comprado */
    label: paid ? (saved ? continueLabel(saved) : 'Seguir con tu intento') : first ? 'Empezar gratis' : free ? `Usar examen gratis${free > 1 ? ` (${free})` : ''}` : kept ? 'Realizar test' : undefined,
    /** El gratis que se usaría ahora */
    gift: !paid && (first || !!free),
  }
}
