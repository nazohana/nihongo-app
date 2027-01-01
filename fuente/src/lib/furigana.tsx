import { createContext, Fragment, useContext, type ReactNode } from 'react'
import { RE } from './reading'
import { romajiOf } from './romaji'
import { tokenize, type Token } from './words'

export * from './reading'

/** Rōmaji debajo de cada palabra japonesa (Settings.showRomaji). Se pone a false alrededor de lo que no debe llevarlo: ver romajiGivesAway, en lib/romaji.ts. */
export const RomajiOn = createContext(false)

/** Puntuación pegada al final de una palabra. Con rōmaji cada palabra es un bloque y, sin <Stuck>, el navegador la dejaría sola en la línea siguiente. */
export const closers = (t?: Token) => (t && !t.word ? (t.text.match(/^[。、！？!?.,:;)）」』»”]+/)?.[0] ?? '') : '')
export const Stuck = ({ tail, children }: { tail: string; children: ReactNode }) => (tail ? <span className="stuck">{children}{tail}</span> : children)

const KANA1 = /^[\u3041-\u3096]$/, KANA = /^[\u3041-\u3096]+$/, PARTICLES = 'はがをにへとでもの'
/** Palabras para leer en rōmaji: une lo que el diccionario no reconoce y deja troceado (な|ま|は|げ, 〜ま|せん, 散っ|て). Las partículas van aparte. */
export function readable(list: Token[]): Token[] {
  const out: Token[] = []
  for (let i = 0; i < list.length; i++) {
    const t = list[i], suffix = KANA.test(t.text) && !!list[i - 1]?.text.endsWith('〜')
    /** ¿La palabra que sigue a `a` es parte de la misma? */
    const joins = (a: Token, b?: Token) => !!b?.word && (suffix ? KANA.test(b.text)
      : /^[ゃゅょっんャュョッン]/.test(b.text) || /[っッ]$/.test(a.text) || a.text === 'お' || (KANA1.test(b.text) && (KANA1.test(a.text) || (!a.entry && a.text.endsWith('}') && !PARTICLES.includes(b.text)))))
    let j = i
    if (t.word) {
      while (joins(list[j], list[j + 1])) j++
      const run = list.slice(i, j + 1)
      if (run.every((x) => PARTICLES.includes(x.text))) j = i // で|は
      else if (j > i && (suffix ? 'はをへ' : PARTICLES).includes(list[j].text)) j--
    }
    out.push(j > i ? { text: list.slice(i, j + 1).map((x) => x.text).join(''), start: t.start, end: list[j].end, word: true } : t)
    i = j
  }
  return out
}

/** Rōmaji de una opción sin separar sus partes: el corte en 働い|で delataría que esa forma no existe. */
export const unbroken = (text: string) => text.split(' ').map((s) => readable(tokenize(s)).map((t) => (t.word ? romajiOf(t.text) : '')).join('')).join(' ').trim()

/** Un trozo con su lectura en rōmaji debajo; sin lectura, tal cual. Los lectores de pantalla ya leen el japonés. */
export function Under({ romaji, children }: { romaji?: string | null; children: ReactNode }) {
  return useContext(RomajiOn) && romaji ? <span className="ro" data-ro={romaji}><span>{children}</span></span> : children
}

/**
 * Muestra el texto con furigana en todos los kanji y, si está activado, con rōmaji debajo de cada palabra.
 * reading: rōmaji de todo el texto, cuando es una sola palabra ya separada.
 */
export function Ja({ text, blank, reading }: { text: string; blank?: string; reading?: string | null }): ReactNode {
  const on = useContext(RomajiOn)
  if (!on) return <Ruby text={text} blank={blank} />
  if (reading !== undefined) return <span lang="ja" className="ja"><Under romaji={reading}><Ruby text={text} /></Under></span>
  const parts = (blank === undefined ? text.replace(/\[|\]/g, '') : text).split(/(<<[^>]*>>|\[[^\]]*\])/)
  return (
    <span lang="ja" className="ja">
      {parts.map((p, i) => /^(<<|\[)/.test(p) ? <Ruby key={i} text={p} blank={blank} />
        : readable(tokenize(p)).map((t, j, all) => t.word
          ? <Stuck key={`${i}-${t.start}`} tail={closers(all[j + 1])}><Under romaji={romajiOf(t.text)}><Ruby text={t.text} /></Under></Stuck>
          : <Fragment key={`${i}-${t.start}`}>{all[j - 1]?.word ? t.text.slice(closers(t).length) : t.text}</Fragment>))}
    </span>
  )
}

function Ruby({ text, blank }: { text: string; blank?: string }): ReactNode {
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

/** Texto en español que puede llevar algo de japonés («forma て»). */
export function Es({ text }: { text: string }): ReactNode {
  return useContext(RomajiOn) && /[\u3041-\u30fa]/.test(text) ? <Ja text={text} /> : text
}

/** Muestra texto que puede ser japonés o español. whole: es una forma o lo que va en un hueco (unbroken). */
export function Txt({ text, lang, whole }: { text: string; lang: 'ja' | 'es' | 'romaji'; whole?: boolean }) {
  const on = useContext(RomajiOn)
  return lang === 'ja' ? <Ja text={text} reading={on && whole ? unbroken(text) : undefined} /> : <span>{lang === 'es' ? <Es text={text} /> : text}</span>
}
