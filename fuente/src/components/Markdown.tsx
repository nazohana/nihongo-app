import { createContext, Fragment, useContext, type ReactNode } from 'react'
import { Ja } from '../lib/furigana'
import { speak } from '../lib/speech'
import { Icon } from './ui'
import { Words } from './Words'

/** En las actividades, las palabras del texto se pueden marcar para Repaso. */
export type Tappable = 'hidden' | 'revealed'
const TapContext = createContext<Tappable | undefined>(undefined)

const HAS_JA = /[\u3040-\u30ff\u3400-\u9fff]/

/** Texto en línea: **negrita** y japonés con furigana. */
function Inline({ text }: { text: string }) {
  const tap = useContext(TapContext)
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((p, i) => {
        const bold = p.startsWith('**') && p.endsWith('**')
        const inner = bold ? p.slice(2, -2) : p
        const node = HAS_JA.test(inner) ? (tap ? <Words text={inner} revealed={tap === 'revealed'} /> : <Ja text={inner} />) : inner
        return bold ? <strong key={i}>{node}</strong> : <Fragment key={i}>{node}</Fragment>
      })}
    </>
  )
}

export function Markdown({ text, tappable }: { text: string; tappable?: Tappable }) {
  const lines = text.split('\n')
  const out: ReactNode[] = []
  let i = 0
  while (i < lines.length) {
    const l = lines[i]
    if (!l.trim()) { i++; continue }
    if (l.startsWith('## ')) { out.push(<h3 key={i}><Inline text={l.slice(3)} /></h3>); i++; continue }
    if (l.startsWith('> ')) {
      const ex: string[] = []
      while (i < lines.length && lines[i].startsWith('> ')) ex.push(lines[i++].slice(2))
      out.push(
        <div className="examples" key={i}>
          {ex.map((e, j) => {
            const [jp, es] = e.split(' | ')
            return (
              <button className="example" key={j} onClick={() => speak(jp)}>
                <span className="ex-jp"><Ja text={jp} /></span>
                {es && <span className="ex-es">{es}</span>}
                <span className="ex-play" aria-hidden><Icon name="audio" size={26} /></span>
              </button>
            )
          })}
        </div>,
      )
      continue
    }
    if (l.startsWith('- ')) {
      const items: string[] = []
      while (i < lines.length && lines[i].startsWith('- ')) items.push(lines[i++].slice(2))
      out.push(<ul key={i}>{items.map((t, j) => <li key={j}><Inline text={t} /></li>)}</ul>)
      continue
    }
    if (l.startsWith('|')) {
      const rows: string[][] = []
      while (i < lines.length && lines[i].startsWith('|')) {
        const cells = lines[i++].split('|').slice(1, -1).map((c) => c.trim())
        if (!cells.every((c) => /^-+$/.test(c))) rows.push(cells)
      }
      out.push(
        <div className="table-wrap" key={i}>
          <table>
            <thead><tr>{rows[0].map((c, j) => <th key={j}><Inline text={c} /></th>)}</tr></thead>
            <tbody>{rows.slice(1).map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}><Inline text={c} /></td>)}</tr>)}</tbody>
          </table>
        </div>,
      )
      continue
    }
    const para: string[] = []
    while (i < lines.length && lines[i].trim() && !/^(## |> |- |\|)/.test(lines[i])) para.push(lines[i++])
    out.push(<p key={i}><Inline text={para.join(' ')} /></p>)
  }
  return <TapContext.Provider value={tappable}><div className="md">{out}</div></TapContext.Provider>
}
