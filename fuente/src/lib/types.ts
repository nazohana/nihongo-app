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
  /** Situación en la que se dice (frases para viajar) */
  when?: string
  /** Ilustración de esa situación (public/scenes) */
  pic?: string
  /** Las frases que comparten alguna de estas etiquetas (separadas por espacios) no salen juntas como opciones: valdrían las dos */
  like?: string
}

export interface Subtopic {
  id: string
  title: string
  /** Mini-markdown: ## título, párrafos, "- " listas, **negrita**, "> jp | es" ejemplos */
  theory: string
  items: GrammarItem[]
  /** Ids de vocabulario relacionados (se usan para parejas y listening) */
  vocab?: string[]
  /** Letras que enseña (data/kanaRoute.ts) */
  kana?: string[]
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
  /** viaje: «Japonés de guerrilla» (t00), frases para viajar que no cuentan para ningún nivel */
  /** kana: los dos alfabetos de las rutas 1 y 2 (data/kanaRoute.ts) */
  level?: 'viaje' | 'kana' | 'N5' | 'N4'
}

export interface VocabWord {
  id: string
  jp: string
  es: string
  cat: string
  /** origen: MN1 = Minna lección 1, M3 = Marugoto lección 3 */
  src?: string
  note?: string
  /** Frase de ejemplo (las coloquiales) */
  ex?: { jp: string; es: string }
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
  /** Pregunta del Test JLPT, p. ej. «N5-kanji-3» */
  | { src: 'jlpt'; id: string }
  | { src: 'scene'; id: string }
  /** Pregunta sobre un texto entero: misión, canción o historieta (lib/comprehension.ts) */
  | { src: 'text'; id: string }
  /** Palabra marcada que no está en el vocabulario: lleva sus datos para poder sincronizarse. */
  | { src: 'word'; id: string; jp: string; es: string; ctx?: { jp: string; es: string } }
  /** Forma conjugada marcada: base en forma ます (o adjetivo い) y la forma (ver conjugate.ts). */
  | { src: 'conj'; id: string; base: string; es: string; form: string }

/** De qué va un test: con esto se eligen las viñetas, canciones y secuencias que mejor encajan. */
export interface Focus {
  subs: string[]
  /** Tema más alto (1 a 23) */
  top: number
  /** Palabras que se practican, como están en el vocabulario */
  words: Set<string>
  /** Formas verbales que se practican (ids de conjugate.ts) */
  forms: Set<string>
}

/** Traducción que se da al responder. Sin `jp`, la de toda la pregunta */
export interface Meaning { jp?: string; es: string }

export interface ChoiceOption { text: string; lang: 'ja' | 'es' | 'romaji'; correct: boolean; why?: string; /** viñeta en lugar de texto */ img?: string; /** Nombre en español que va debajo de la viñeta */ caption?: string }

export type JlptPart = 'lengua' | 'escucha'
export interface SpokenLine { v: 'n' | 'f' | 'm'; t: string }

/** `means`: lo que significa la palabra o la frase, para decirlo al responder si el ejercicio no lo da en español */
export type Activity = { means?: Meaning[] } & (
  | {
      kind: 'choice'
      label: string
      prompt: string
      promptLang: 'ja' | 'es' | 'romaji'
      /** Si existe, la consigna se escucha en vez de leerse */
      speak?: string
      /** Actividad equivalente sin audio (para «No puedo escuchar») */
      alt?: Activity
      /** Fragmento cantado que se escucha en vez de `speak` */
      clip?: SongClip
      hidePrompt?: boolean
      /** Dibujo que se enseña encima del texto */
      panel?: { src: string; alt: string }
      /** Diálogo que se escucha línea a línea (n = narración, f = mujer, m = hombre); sustituye a `speak` al reproducir */
      lines?: SpokenLine[]
      /** El mismo diálogo grabado (data/jlpt/audio.ts), con una voz por persona: qué partes suenan y en qué orden. `lines` queda por si no se puede cargar */
      rec?: { id: string; parts: number[] }
      /** Opciones que solo se oyen: hasta responder se ven como 1, 2, 3 */
      hideOptions?: boolean
      /** Sin botón de audio en el enunciado (daría la respuesta) */
      muted?: boolean
      /** Texto, tabla o anuncio que hay que leer para responder (mini-markdown) */
      passage?: string
      /** Prueba y número de ejercicio del examen real */
      section?: { part: JlptPart; title: string }
      /** Viñetas (public/scenes) que acompañan a la pregunta; `focus` resalta una */
      images?: string[]
      focus?: number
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
      images?: string[]
      focus?: number
      prompt: string
      promptLang: 'ja' | 'es'
      context?: string
      /** Verbo o adjetivo que hay que conjugar */
      base?: string
      answerLang: 'ja' | 'es' | 'romaji'
      answers: string[]
      /** Texto en kana que hay que leer: vale cualquier forma de escribir su lectura (lib/kanaWords.ts) */
      reads?: string
      /** Hay que escribirlo en este alfabeto, no vale el otro */
      script?: 'hira' | 'kata'
      shown: string
      explanation: string
      refs: ItemRef[]
      /** Otras respuestas válidas con su explicación (sinónimos) */
      alts?: { answers: string[]; note: string }[]
    }
  | {
      /** Varias viñetas y cards con palabras: a cada viñeta le toca una */
      kind: 'match'
      label: string
      items: { img: string; answer: string; ref: ItemRef; note: string }[]
      cards: string[]
      cardLang: 'ja' | 'romaji' | 'es'
      /** Receta: el plato que sale con las viñetas, que van numeradas */
      dish?: { text: string; img?: string }
      numbered?: boolean
      explanation: string
      refs: ItemRef[]
    }
  | {
      /** Texto con varias acciones y viñetas desordenadas */
      kind: 'sequence'
      label: string
      /** Lista de palabras o frases, una por viñeta: se enseña numerada en vez de `prompt` */
      list?: string[]
      prompt: string
      es: string
      steps: string[]
      /** todas las viñetas mostradas (con alguna que sobra) */
      images: string[]
      explanation: string
      refs: ItemRef[]
    }
  | {
      /** Ordenar las piezas de una frase */
      kind: 'order'
      label: string
      /** Viñeta de lo que dice la frase */
      images?: string[]
      prompt: string
      /** Piezas en el orden correcto */
      chunks: string[]
      /** Piezas que sobran */
      decoys: string[]
      /** Fragmento cantado que hay que ordenar tal como suena; `prompt` (su traducción) solo se ve al responder */
      clip?: SongClip
      /** Actividad equivalente sin audio */
      alt?: Activity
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
  | {
      /** Minijuego: hacer con gestos lo que dice la instrucción (data/games.ts, components/GameAct.tsx) */
      kind: 'game'
      label: string
      /** La instrucción, en japonés */
      prompt: string
      /** Palabras sueltas en vez de una instrucción (kanji: sin su lectura) */
      list?: string[]
      listLang?: 'ja' | 'romaji'
      play: Play
      explanation: string
      refs: ItemRef[]
    }
  | {
      /** Conversación en un chat con notas de voz y varias preguntas (lib/talks.ts) */
      kind: 'talk'
      label: string
      /** id en content/conversaciones.txt */
      talk: string
      steps: TalkStep[]
      /** Ilustración de la situación. Sin ella, hay que deducirla */
      pic?: string
      /** Escrita, para quien no puede escuchar */
      read?: true
      alt?: Activity
      explanation: string
      refs: ItemRef[]
    }
  | {
      /** Mini historia de manga que se lee viñeta a viñeta, con varias preguntas al final (lib/mangas.ts) */
      kind: 'manga'
      label: string
      /** id en content/mangas.txt */
      manga: string
      steps: TalkStep[]
      explanation: string
      refs: ItemRef[]
    }
  | {
      /** Historieta o dibujo con dos o tres preguntas en japonés, en forma de chat (components/ComicAct.tsx) */
      kind: 'comic'
      label: string
      /** id en STORIES (data/scenes.ts) */
      story: string
      images: string[]
      steps: TalkStep[]
      explanation: string
      refs: ItemRef[]
    }
)

/** Algo que se arrastra: un dibujo (public/…), un texto o una moneda */
export interface GameItem { key: string; img?: string; text?: string; yen?: number; jp: string; es: string; size?: '+' | '-'; /** Giro de color, en grados */ hue?: number }
export type Play =
  /** Meter cosas en un recipiente (`box`, de BOXES) o repartirlas entre varios sitios (`spots`). `goal`: qué va en cada uno; lo demás sobra. `yen`: basta con que sume eso */
  | { type: 'board'; box?: string; spots: { key: string; img?: string; text?: string; es: string }[]; items: GameItem[]; goal: Record<string, string[]>; ordered?: true; yen?: number }
  /** Tocar algo dentro de un dibujo con varias cosas (SCENES de data/games.ts) */
  | { type: 'find'; scene: string; goal: string }
  /** Cosas que se abren, se cierran, se encienden o se apagan: 1, abierta o encendida */
  | { type: 'room'; start: Record<string, 0 | 1>; goal: Record<string, 0 | 1> }
  /** Minutos desde las 12 */
  | { type: 'clock'; start: number; goal: number }
  | { type: 'day'; month: number; first: number; days: number; goal: number }

export interface TalkOption { text: string; /** Ilustración (public/scenes), con `text` debajo */ img?: string; correct: boolean; /** Lo que significa, si va en japonés */ es?: string; /** Por qué no es esa */ why?: string }
/** Pregunta del chat, tras oír las notas de voz anteriores a `to`, o de un manga o una historieta */
export interface TalkStep { to: number; q: string; /** La pregunta y sus respuestas van en japonés, y esto es lo que significa */ es?: string; /** La viñeta de la que se pregunta */ focus?: number; options: TalkOption[]; why: string }

/** Palabra cantada: t = [inicio, fin] en segundos; dic = palabra base (verbos en forma ます). */
export interface SongWord { jp: string; dic: string; es: string; t: number[] }
export interface Song { id: string; title: string; es: string; /** Autores. Sale en los términos, no en el ejercicio */ credit: string; meaning: string; /** Crédito obligatorio de la voz, también en los términos */ voice: string; dur: number; lines: SongWord[][]; /** Hay que comprarla en la tienda (lib/weekly.ts) */ locked?: boolean }
/** Fragmento de una canción que se escucha, en segundos. Con carpeta (talks/cafe), otro audio */
export interface SongClip { song: string; t: [number, number] }
/** Lo que se busca: la palabra tal como suena, o todas las formas de un verbo. */
export interface SongFind { by: 'text' | 'base'; key: string; shown: string; hits: string[] }
