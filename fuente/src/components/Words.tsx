import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { Ja, toKana, toPlain } from '../lib/furigana'
import { tokenize, tokenFor, refsOf, type Token } from '../lib/words'
import { formTitle } from '../lib/conjugate'
import { refKey, toggleMark, useStore } from '../lib/store'
import type { ItemRef } from '../lib/types'

export interface WordContext { jp: string; es: string }

/**
 * Texto japonés en el que se puede tocar cualquier palabra para guardarla en Repaso.
 * Sirve en cualquier actividad: <Words text="私{わたし}は 行{い}きました。" />
 * - blank: igual que en <Ja>, oculta la parte entre corchetes.
 * - revealed: true cuando ya se ha respondido; el aviso enseña entonces lectura y significado.
 * - knownOnly: si alguna palabra no está en el diccionario no se marca nada (para opciones incorrectas, que pueden ser formas inventadas).
 * - ctx: frase y traducción; se guarda con las palabras que no están en el diccionario.
 */
export function Words({ text, blank, revealed = false, knownOnly = false, ctx }: { text: string; blank?: string; revealed?: boolean; knownOnly?: boolean; ctx?: WordContext }): ReactNode {
  const review = useStore((s) => s.review)
  // << >> subraya lo que se pregunta en el examen
  const asked = text.match(/^([^<]*)<<([^>]*)>>([\s\S]*)$/)
  if (asked) return <span lang="ja" className="ja words"><Words text={asked[1]} revealed={revealed} ctx={ctx} /><u className="asked"><Words text={asked[2]} revealed={revealed} ctx={ctx} /></u><Words text={asked[3]} revealed={revealed} ctx={ctx} /></span>
  const open = text.indexOf('[')
  const close = text.indexOf(']')
  const hasBlank = blank !== undefined && open >= 0 && close > open
  const src = text.replace(/\[|\]/g, '')
  // Tramo oculto, medido sin los corchetes
  const h0 = hasBlank ? open : -1
  const h1 = hasBlank ? close - 1 : -1
  let blankDone = false
  const tokens = tokenize(src)
  const fake = knownOnly && tokens.some((t) => t.word && !t.entry)
  return (
    <span lang="ja" className="ja words">
      {tokens.map((t) => {
        const hidden = hasBlank && t.start < h1 && t.end > h0
        const before = hidden ? src.slice(t.start, Math.max(t.start, h0)) : t.text
        const after = hidden ? src.slice(Math.min(t.end, h1), t.end) : ''
        const gap = hidden && !blankDone ? <span className="blank">{blank || '\u3000\u3000'}</span> : null
        if (hidden) blankDone = true
        if (!t.word || fake) return <span key={t.start}><Ja text={before} />{gap}<Ja text={after} /></span>
        // Si parte de la palabra está en el hueco, solo se guarda el vocabulario: la forma sería la solución.
        const refs = refsOf(t, ctx).filter((r) => !(hidden && r.src === 'conj'))
        const part = (s: string) => s && <Word token={t} refs={refs} on={refs.every((r) => review[refKey(r)]?.marked)} revealed={revealed} hidden={hidden}><Ja text={s} /></Word>
        return <span key={t.start}>{part(before)}{gap}{part(after)}</span>
      })}
    </span>
  )
}

/**
 * Una sola palabra marcable, para textos ya troceados:
 * <MarkWord text="走{はし}って" base="走{はし}ります" es="correr" revealed />
 */
export function MarkWord({ text, base, es, revealed = false, ctx }: { text: string; base?: string; es?: string; revealed?: boolean; ctx?: WordContext }) {
  const review = useStore((s) => s.review)
  const token = tokenFor(text, base, es)
  const refs = refsOf(token, ctx)
  return <Word token={token} refs={refs} on={refs.every((r) => review[refKey(r)]?.marked)} revealed={revealed} hidden={false}><Ja text={text} /></Word>
}

function Word({ token, refs, on, revealed, hidden, children }: { token: Token; refs: ItemRef[]; on: boolean; revealed: boolean; hidden: boolean; children: ReactNode }) {
  const toggle = () => {
    toggleMark(refs, !on)
    showToast({ token, refs, on: !on, revealed, hidden })
  }
  return (
    <span role="button" tabIndex={0} aria-pressed={on} className={`word-tap ${on ? 'marked' : ''}`}
      onClick={(e) => { e.stopPropagation(); toggle() }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); toggle() } }}>
      {children}
    </span>
  )
}

/* ---------- aviso al marcar ---------- */
interface Toast { token: Token; refs: ItemRef[]; on: boolean; revealed: boolean; hidden: boolean }
let toast: Toast | null = null
const listeners = new Set<() => void>()
function showToast(t: Toast | null) { toast = t; listeners.forEach((l) => l()) }

/** Aviso «Guardada en Repaso», con Deshacer. Se monta una sola vez en App. */
export function MarkToast() {
  const t = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => toast)
  useEffect(() => {
    if (!t) return
    const id = setTimeout(() => showToast(null), 4000)
    return () => clearTimeout(id)
  }, [t])
  if (!t) return null
  const conj = t.refs.find((r) => r.src === 'conj')
  const e = t.token.entry
  // Antes de responder no se dan pistas: ni significado, ni lectura, ni el nombre de la forma.
  const shown = t.hidden ? 'La palabra' : <Ja text={t.revealed && e && !conj && toKana(e.jp) === toKana(t.token.text) ? e.jp : t.token.text} />
  return (
    <div className="mark-toast" role="status">
      <div>
        <strong>{shown}{t.on ? ' guardada en Repaso' : ' quitada de Repaso'}</strong>
        {t.on && (conj
          ? <small>{t.revealed && conj.src === 'conj' ? <><Ja text={conj.base} /> («{conj.es}») en Vocabulario y su {formTitle(conj.form)} en Gramática</> : 'El verbo o adjetivo en Vocabulario y su forma conjugada en Gramática'}</small>
          : <small>{t.revealed && e?.es ? `«${e.es}», en Vocabulario` : 'En Vocabulario'}</small>)}
      </div>
      {t.on && <button className="link" onClick={() => { toggleMark(t.refs, false); showToast(null) }}>Deshacer</button>}
    </div>
  )
}

/** Ayuda breve; desaparece en cuanto se ha marcado alguna palabra. */
export function MarkHint() {
  const used = useStore((s) => Object.values(s.review).some((e) => e.marked))
  return used ? null : <p className="mark-hint">Toca una palabra para guardarla en Repaso</p>
}

export const hasJa = (s: string) => /[\u3040-\u30ff\u3400-\u9fff]/.test(toPlain(s))
