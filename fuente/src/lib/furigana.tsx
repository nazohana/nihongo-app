import { Fragment, type ReactNode } from 'react'

const RE = /([\u3400-\u9fff\u3005々〆ヶ]+)\{([^}]+)\}/g

/** Muestra el texto con furigana (ruby) en todos los kanji. */
export function Ja({ text, blank }: { text: string; blank?: string }): ReactNode {
  const parts: ReactNode[] = []
  const src = blank !== undefined ? text.replace(/\[([^\]]*)\]/, '\u0000') : text.replace(/\[|\]/g, '')
  let last = 0
  let i = 0
  const push = (s: string) => {
    const chunks = s.split('\u0000')
    chunks.forEach((c, j) => {
      // << >> subraya lo que se pregunta en el examen (va sin furigana)
      c.split(/(<<[^>]*>>)/).forEach((p) => {
        if (p) parts.push(p.startsWith('<<') ? <u key={'u' + i++} className="asked">{p.slice(2, -2)}</u> : <Fragment key={'t' + i++}>{p}</Fragment>)
      })
      if (j < chunks.length - 1) parts.push(<span key={'b' + i++} className="blank">{blank || '\u3000\u3000'}</span>)
    })
  }
  for (const m of src.matchAll(RE)) {
    push(src.slice(last, m.index))
    parts.push(
      <ruby key={'r' + i++}>
        {m[1]}
        <rt>{m[2]}</rt>
      </ruby>,
    )
    last = (m.index ?? 0) + m[0].length
  }
  push(src.slice(last))
  return <span lang="ja" className="ja">{parts}</span>
}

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

/** Muestra texto que puede ser japonés o español. */
export function Txt({ text, lang }: { text: string; lang: 'ja' | 'es' | 'romaji' }) {
  return lang === 'ja' ? <Ja text={text} /> : <span>{text}</span>
}
