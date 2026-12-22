// Texto japonés: los kanji llevan su lectura entre llaves, p. ej. 学生{がくせい}.
// En frases de gramática, la parte que se oculta en los huecos va entre corchetes: 私{わたし}[は]学生{がくせい}です。

export interface Example { jp: string; es: string }

export interface Trap { jp: string; why: string }
export interface EsTrap { es: string; why: string }
export interface Distractor { t: string; why: string }

export interface GrammarItem {
  id: string
  jp: string
  es: string
  /** Opciones incorrectas para el hueco marcado con [ ] */
  blank?: Distractor[]
  /** Frases japonesas casi iguales pero incorrectas (para ES→JP) */
  traps?: Trap[]
  /** Traducciones españolas casi iguales pero incorrectas (para JP→ES) */
  esTraps?: EsTrap[]
  /** Por qué esa es la respuesta (qué palabra de la frase lo indica) */
  clue?: string
  /** El japonés basta para responder: la traducción sale oculta */
  hide?: boolean
  /** Verbo o adjetivo que hay que conjugar en el hueco, sin conjugar */
  base?: string
}

export interface Subtopic {
  id: string
  title: string
  /** Mini-markdown: ## título, párrafos, "- " listas, **negrita**, "> jp | es" ejemplos */
  theory: string
  items: GrammarItem[]
  /** Ids de vocabulario relacionados (se usan para parejas y listening) */
  vocab?: string[]
  /** Subtema inicial de repaso de vocabulario */
  words?: VocabWord[]
}

export interface Topic {
  id: string
  title: string
  jp: string
  intro: string
  subtopics: Subtopic[]
  optional?: boolean
  level?: 'N5' | 'N4'
}

export interface VocabWord {
  id: string
  jp: string
  es: string
  cat: string
  /** origen: MN1 = Minna lección 1, M3 = Marugoto lección 3 */
  src?: string
  note?: string
  /** Grupo del verbo */
  g?: 1 | 2 | 3
  /** Verbo sin voluntad (llover, terminar…): no admite deseo, propuesta, orden… */
  limited?: boolean
}

export interface KanaChar { k: string; r: string; group: string }

export interface KanjiChar {
  k: string
  es: string
  on: string
  kun: string
  ex: Example[]
  group: string
}

/** Referencia a un elemento de estudio: sirve para el repaso */
export type ItemRef =
  | { src: 'grammar'; id: string }
  | { src: 'vocab'; id: string }
  | { src: 'kana'; id: string }
  | { src: 'kanji'; id: string }
  /** Palabra marcada que no está en el vocabulario: lleva sus datos para poder sincronizarse. */
  | { src: 'word'; id: string; jp: string; es: string; ctx?: { jp: string; es: string } }
  /** Forma conjugada marcada: base en forma ます (o adjetivo い) y la forma (ver conjugate.ts). */
  | { src: 'conj'; id: string; base: string; es: string; form: string }

export interface ChoiceOption { text: string; lang: 'ja' | 'es' | 'romaji'; correct: boolean; why?: string }

export type Activity =
  | {
      kind: 'choice'
      label: string
      prompt: string
      promptLang: 'ja' | 'es' | 'romaji'
      /** Si existe, la consigna se escucha en vez de leerse */
      speak?: string
      /** Actividad equivalente sin audio (para «No puedo escuchar») */
      alt?: Activity
      hidePrompt?: boolean
      /** Viñeta de manga que se enseña encima del texto */
      panel?: { src: string; alt: string; credit: string }
      context?: string
      /** Traducción que solo se ve si se pide */
      hint?: string
      options: ChoiceOption[]
      explanation: string
      refs: ItemRef[]
    }
  | {
      kind: 'pairs'
      label: string
      pairs: { left: string; leftLang: 'ja' | 'es' | 'romaji'; right: string; rightLang: 'ja' | 'es' | 'romaji'; ref: ItemRef; note: string }[]
      explanation: string
      refs: ItemRef[]
    }
  | {
      kind: 'write'
      label: string
      prompt: string
      promptLang: 'ja' | 'es'
      context?: string
      /** Verbo o adjetivo que hay que conjugar */
      base?: string
      answerLang: 'ja' | 'es' | 'romaji'
      answers: string[]
      shown: string
      explanation: string
      refs: ItemRef[]
      /** Otras respuestas válidas con su explicación (sinónimos) */
      alts?: { answers: string[]; note: string }[]
    }
  | {
      /** Ordenar las piezas de una frase */
      kind: 'order'
      label: string
      prompt: string
      /** Piezas en el orden correcto */
      chunks: string[]
      /** Piezas que sobran */
      decoys: string[]
      explanation: string
      refs: ItemRef[]
    }
  | {
      /** Canción con karaoke: al terminar hay que tocar todos los fragmentos donde se dice algo */
      kind: 'song'
      label: string
      song: Song
      find: SongFind
      /** La primera vez se escucha antes de preguntar */
      listenFirst: boolean
      explanation: string
      refs: ItemRef[]
    }

/** Palabra cantada: t = [inicio, fin] en segundos; dic = palabra base (verbos en forma ます). */
export interface SongWord { jp: string; dic: string; es: string; t: number[] }
export interface Song { id: string; title: string; es: string; credit: string; meaning: string; dur: number; lines: SongWord[][] }
/** Lo que se busca: la palabra tal como suena, o todas las formas de un verbo. */
export interface SongFind { by: 'text' | 'base'; key: string; shown: string; hits: string[] }
