/** Funciones sobre el formato 漢字{かんじ}. Aparte de furigana.tsx para que los datos puedan usarlas sin importar el diccionario. */
export const RE = /([\u3400-\u9fff\u3005々〆ヶ]+)\{([^}]+)\}/g

/** Solo la lectura en kana (para voz y para comparar respuestas escritas). */
export function toKana(text: string): string {
  return text.replace(RE, '$2').replace(/\[|\]|<<|>>/g, '')
}

/** Solo la escritura con kanji, sin lecturas. */
export function toPlain(text: string): string {
  return text.replace(RE, '$1').replace(/\[|\]|<<|>>/g, '')
}

/** Contenido del hueco [ ] de una frase. */
export function blankOf(text: string): string | null {
  const m = text.match(/\[([^\]]*)\]/)
  return m ? m[1] : null
}

export function fillBlank(text: string, value: string): string {
  return text.replace(/\[[^\]]*\]/, value)
}

/** Lo que se puede leer en voz alta de una frase con hueco sin dar la respuesta: lo de antes y lo de después. Una partícula suelta al principio se escribe como suena. */
export function gapParts(text: string): string[] {
  return text.split(/\[[^\]]*\]/)
    .map((p) => toKana(p).replace(/[〜~＿]/g, '').trim())
    .filter((p) => /[\p{L}\p{N}]/u.test(p))
    .map((p, i) => (i || text.startsWith('[') ? p.replace(/^([にでと]?)は(?=[\s、])/, '$1わ').replace(/^へ(?=[\s、])/, 'え') : p))
}
