/** El aspecto de los Reels en los tests (components/quiz-reel.css): la trama del fondo y lo que va encima de cada pregunta */
import type { CSSProperties } from 'react'
import { KANA } from '../data/kana'
import { TOPICS } from '../data/topics'
import { SUB_BY_ITEM } from './engine'
import { gameSub } from './games'
import { KIND_NAME, legendOf } from './legends'
import { mangaById } from './mangas'
import { patternOf, pillPattern } from './pattern'
import { headline, lessonSection, sectionName, wide } from './pillTests'
import type { Activity } from './types'

/** La trama de todo el test: la de su zona de la Ruta o, si no es de ella, las olas del color de su sección, los mismos de los Reels */
export const quizPattern = (scope: string): CSSProperties => {
  const back = patternOf(scope) ?? pillPattern(/^t\d\d/.test(scope) ? { lesson: true } : /^(voc|hira|kata|kanji)/.test(scope) ? {} : /^(exam|jlpt|nivel|repaso|duelo|torii)/.test(scope) ? { test: true } : { history: true })
  // --trama: la misma, para pintarla en cada página (quiz-reel.css)
  return { ...back, '--trama': back.backgroundImage } as CSSProperties
}

/** Encima del titular, de qué es la pregunta, como en los Reels: nunca algo que dé la respuesta */
export function quizSection(a: Activity, scope: string): string | undefined {
  if (scope.startsWith('t00')) return 'Frases para viajar'
  if (a.kind === 'song' || ((a.kind === 'choice' || a.kind === 'order') && a.clip)) return 'Canción'
  if (a.kind === 'talk') return 'Conversación'
  if (a.kind === 'manga') return 'Manga'
  const legend = legendOf(scope)
  if (legend) return KIND_NAME[legend.kind]
  const ref = a.refs[0]
  if (ref?.src === 'kana') return KANA.find((k) => k.k === ref.id)?.group.startsWith('kata') ? 'Katakana' : 'Hiragana'
  if (ref?.src === 'kanji') return 'Kanji'
  if (ref?.src === 'vocab') return 'Vocabulario'
  if (ref?.src === 'conj') return sectionName('Gramática', 'Conjugación')
  const game = ref?.src === 'scene' && gameSub(ref.id), sub = ref?.src === 'grammar' ? SUB_BY_ITEM.get(ref.id) : game && TOPICS.flatMap((t) => t.subtopics).find((x) => x.id === game)
  return sub ? lessonSection(sub) : a.kind === 'sequence' || a.kind === 'comic' || (a.kind === 'choice' && a.images) ? 'Viñetas' : undefined
}

/** El titular. Si la pregunta es una frase en español, va entera en él y `whole` dice que debajo ya no hace falta */
export function quizTitle(a: Activity): { title: string; whole?: true } {
  if (a.kind === 'manga') return { title: mangaById(a.manga)?.title ?? a.label }
  // El nombre de una historieta puede dar la respuesta
  const label = a.label.replace(/^.*: (mira la historieta y responde)$/, 'Mira la historieta y responde')
  if (a.kind === 'choice' && a.promptLang === 'es' && a.prompt && !a.hidePrompt && !a.options[0].caption) {
    const h = headline(label, a.prompt, false)
    if (!h.prompt) return { title: h.title, whole: true }
  }
  return { title: label }
}

/** Respuestas cortas: de dos en dos, como en los Reels. Las largas, una por fila */
export const inPairs = (a: Extract<Activity, { kind: 'choice' }>) => a.options.length === 4 && a.options.every((o) => wide(o.text, o.lang) <= (a.images ? 26 : 18))
