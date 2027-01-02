import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { useBack } from '../lib/back'
import { closers, Ja, RomajiOn, Stuck, toKana, toPlain, unbroken } from '../lib/furigana'
import { romajiOf, romajiPhrase } from '../lib/romaji'
import { tokenize, tokenFor, refsOf, type Token } from '../lib/words'
import { formTitle, kindOf } from '../lib/conjugate'
import { kanjiNumber } from '../lib/kanjiNumber'
import { numToEs, numToJa } from '../lib/variants'
import { refKey, toggleMark, useStore } from '../lib/store'
import type { Activity, ItemRef } from '../lib/types'

export interface WordContext { jp: string; es: string }

/**
 * Texto japonés en el que se puede tocar cualquier palabra: sale un bocadillo con su lectura, su significado y un botón para guardarla en Repaso.
 * Sirve en cualquier actividad: <Words text="私{わたし}は 行{い}きました。" />
 * - blank: igual que en <Ja>, oculta la parte entre corchetes.
 * - revealed: true cuando ya se ha respondido; en los exámenes, el bocadillo solo da la ayuda entonces.
 * - knownOnly: si alguna palabra no está en el diccionario no se marca nada (para opciones incorrectas, que pueden ser formas inventadas).
 * - secret: la palabra es lo que se pregunta; el bocadillo lo dice en vez de dar la ayuda.
 * - ctx: frase y traducción; se guarda con las palabras que no están en el diccionario.
 */
export function Words({ text, blank, revealed = false, knownOnly = false, secret = false, ctx }: { text: string; blank?: string; revealed?: boolean; knownOnly?: boolean; secret?: boolean; ctx?: WordContext }): ReactNode {
  const review = useStore((s) => s.review)
  const romaji = useContext(RomajiOn)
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
  const fake = knownOnly && tokens.some((t) => t.word && !t.entry && !t.name)
  if (fake && romaji && !hasBlank) return <Ja text={src} reading={unbroken(src)} />
  const inBlank = (t: Token) => hasBlank && t.start < h1 && t.end > h0
  /** Con rōmaji, la puntuación que va pegada tras esa palabra se pinta con ella */
  const tailOf = (i: number) => (romaji && tokens[i]?.word && tokens[i + 1] && !inBlank(tokens[i]) && !inBlank(tokens[i + 1]) ? closers(tokens[i + 1]) : '')
  return (
    <span lang="ja" className="ja words">
      {tokens.map((t, i) => {
        const hidden = inBlank(t)
        const before = hidden ? src.slice(t.start, Math.max(t.start, h0)) : t.text.slice(t.word ? 0 : tailOf(i - 1).length)
        const after = hidden ? src.slice(Math.min(t.end, h1), t.end) : ''
        const gap = hidden && !blankDone ? <span className="blank">{blank || '\u3000\u3000'}</span> : null
        if (hidden) blankDone = true
        /** Rōmaji de un trozo de la palabra; el final, con lo que sigue */
        const read = (s: string) => (t.word ? romajiOf(s, t.text.endsWith(s) ? tokens[i + 1]?.text : '') : null)
        if (!t.word || fake) return <Stuck key={t.start} tail={tailOf(i)}><span><Ja text={before} reading={read(before)} />{gap}{after && <Ja text={after} reading={read(after)} />}</span></Stuck>
        // Si parte de la palabra está en el hueco, solo se guarda el vocabulario: la forma sería la solución.
        const refs = refsOf(t, ctx).filter((r) => !(hidden && r.src === 'conj'))
        const part = (s: string) => s && <Word token={t} refs={refs} on={refs.length > 0 && refs.every((r) => review[refKey(r)]?.marked)} revealed={revealed} hidden={hidden || secret}><Ja text={s} reading={read(s)} /></Word>
        return <Stuck key={t.start} tail={tailOf(i)}><span>{part(before)}{gap}{part(after)}</span></Stuck>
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
  return <Word token={token} refs={refs} on={refs.length > 0 && refs.every((r) => review[refKey(r)]?.marked)} revealed={revealed} hidden={false}><Ja text={text} reading={romajiPhrase(text, base ?? text)} /></Word>
}

/** true durante los exámenes: hasta responder, el bocadillo no da lectura ni significado. */
export const ExamHelp = createContext(false)

function Word({ token, refs, on, revealed, hidden, children }: { token: Token; refs: ItemRef[]; on: boolean; revealed: boolean; hidden: boolean; children: ReactNode }) {
  const exam = useContext(ExamHelp)
  const tap = (el: HTMLElement) => toggleTip({ el, token, refs, secret: hidden ? 'answer' : exam && !revealed ? 'exam' : null })
  return (
    <span role="button" tabIndex={0} aria-haspopup="dialog" className={`word-tap ${on ? 'marked' : ''}`}
      onClick={(e) => { e.stopPropagation(); tap(e.currentTarget) }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); tap(e.currentTarget) } }}>
      {children}
    </span>
  )
}

/** Número en kanji que se puede tocar para ver cómo se lee: el de cada nivel del camino. No se guarda en Repaso; `info` sale a la derecha, tras una línea. */
export function TapNumber({ n, label, info, className = '' }: { n: number; label: string; info?: ReactNode; className?: string }) {
  const kanji = kanjiNumber(n)
  const text = `${kanji}{${numToJa(n)[0]}}`
  const es = `${numToEs(n)} (${n})`
  const known = tokenFor(text, text, es)
  const token = { ...known, entry: { ...known.entry, jp: text, es } } // siempre con la cifra, aunque esté en el vocabulario
  return (
    <button className={`${className} tap-number`} aria-haspopup="dialog" onClick={(e) => toggleTip({ el: e.currentTarget, token, refs: [], secret: null, info })}>
      <span className="sr-only">{label}</span><span className={`knum ${kanji.length > 2 ? 'long' : ''}`} lang="ja" aria-hidden>{kanji}</span>
    </button>
  )
}

/* ---------- bocadillo de la palabra ---------- */
interface Tip { el: HTMLElement; token: Token; refs: ItemRef[]; secret: 'answer' | 'exam' | null; info?: ReactNode; /** En vez de una palabra, este texto */ note?: ReactNode; /** A qué apunta, si no es a todo `el` */ at?: HTMLElement }
let tip: Tip | null = null
const listeners = new Set<() => void>()
function showTip(t: Tip | null) { tip = t; listeners.forEach((l) => l()) }
/** Solo enseña la ayuda; guardar la palabra es decisión de quien estudia, con el botón del bocadillo. */
const toggleTip = (t: Tip) => showTip(tip?.el === t.el ? null : t)
/** El mismo bocadillo con un texto suelto, sin palabra: se abre al tocar `el` y apunta a `at` */
export const toggleNote = (el: HTMLElement, at: HTMLElement, note: ReactNode) => toggleTip({ el, at, note, token: { text: '', start: 0, end: 0, word: false }, refs: [], secret: null })
export const hideWordTip = () => { if (tip) showTip(null) }

const KIND = { verb: 'Verbo', adjI: 'Adjetivo en い', copula: '' }

function describe({ token, refs }: Tip) {
  const e = token.entry
  const conj = refs.find((r) => r.src === 'conj')
  const kind = e && !token.name ? kindOf(e.jp) : null
  return {
    es: e?.es || (refs[0]?.src === 'word' ? refs[0].es : ''),
    kind: kind ? KIND[kind] : '',
    conj: conj?.src === 'conj' ? conj : undefined,
  }
}

/** Bocadillo con lectura, significado y el botón para guardar la palabra en Repaso o quitarla. Se monta una sola vez en App. */
export function WordTip() {
  const t = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => tip)
  useBack(!!t, () => showTip(null))
  const review = useStore((s) => s.review)
  const box = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number; arrow: number; below: boolean } | null>(null)
  useLayoutEffect(() => {
    if (!t || !box.current) return setPos(null)
    // Si la palabra ocupa dos líneas, se apunta a la primera
    const at = t.at ?? t.el
    const w = at.getClientRects()[0] ?? at.getBoundingClientRect()
    const b = box.current.getBoundingClientRect()
    const mid = w.left + w.width / 2
    const left = Math.max(12, Math.min(window.innerWidth - b.width - 12, mid - b.width / 2))
    const below = w.top - b.height - 22 < 12
    setPos({ left, top: below ? w.bottom + 14 : w.top - b.height - 22, arrow: Math.max(16, Math.min(b.width - 16, mid - left)), below })
  }, [t])
  useEffect(() => {
    if (!t) return
    const out = (e: Event) => { const n = e.target as Node; if (!box.current?.contains(n) && !t.el.contains(n)) showTip(null) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); showTip(null) } } // solo cierra el bocadillo, no lo que hay debajo
    document.addEventListener('pointerdown', out, true)
    document.addEventListener('scroll', out, true)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', out, true); document.removeEventListener('scroll', out, true); document.removeEventListener('keydown', esc) }
  }, [t])
  if (!t) return null
  const on = t.refs.every((r) => review[refKey(r)]?.marked)
  const d = describe(t)
  return (
    <RomajiOn value={false}>
    <div ref={box} className={`word-tip ${pos?.below ? 'below' : ''} ${t.note ? 'is-note' : ''}`} role="dialog" aria-label={t.note ? 'Ayuda' : 'Ayuda de la palabra'}
      style={pos ? { left: pos.left, top: pos.top, '--arrow': `${pos.arrow}px` } as CSSProperties : { visibility: 'hidden' }}>
      {t.note ? <p role="status">{t.note}</p> : t.secret
        ? <p className="tip-kind">{t.secret === 'exam' ? 'En el examen, la lectura y el significado salen después de responder.' : 'Es parte de la respuesta: la ayuda sale después de responder.'}</p>
        : <>
          <p className="tip-word"><Ja text={t.token.text} /> <span className="tip-romaji">{romajiOf(t.token.text)}</span></p>
          <p className="tip-es">{t.token.name ? 'Nombre propio' : d.es || 'No tengo su significado guardado.'}</p>
          {(d.conj || d.kind) && <p className="tip-kind">{d.conj ? <>{d.kind || 'Forma'}: {formTitle(d.conj.form)} de <Ja text={d.conj.base} /> ({romajiOf(d.conj.base)})</> : d.kind}</p>}
          {t.info && <p className="tip-info">{t.info}</p>}
        </>}
      {t.refs.length > 0 && <button className={`btn tip-save ${on ? 'on' : ''}`} onClick={() => toggleMark(t.refs, !on)}>{on ? 'Quitar de Repaso' : 'Guardar en Repaso'}</button>}
    </div>
    </RomajiOn>
  )
}

export const hasJa = (s: string) => /[\u3040-\u30ff\u3400-\u9fff]/.test(toPlain(s))

/** Se pueden marcar las palabras de cualquier texto japonés, salvo en los ejercicios de kana sueltos. */
export const markable = (refs: ItemRef[], text: string, lang: string) => lang !== 'romaji' && hasJa(text) && !refs.some((r) => r.src === 'kana')
/** Frase con su traducción, para las palabras que no están en el diccionario. */
export function contextOf(a: Extract<Activity, { kind: 'choice' | 'write' }>) {
  const es = a.context ?? (a.kind === 'choice' ? a.hint : undefined)
  if (es && a.promptLang === 'ja') return { jp: a.prompt, es }
  const conj = a.refs[0]?.src === 'conj' ? a.refs[0] : undefined
  // «¿Qué forma es?»: la respuesta no es lo que significa
  if (conj && a.promptLang === 'ja') return { jp: a.prompt, es: conj.es }
  const ok = a.kind === 'choice' ? a.options.find((o) => o.correct) : undefined
  if (a.promptLang === 'ja' && ok?.lang === 'es') return { jp: a.prompt, es: ok.text }
  if (a.promptLang === 'es' && ok?.lang === 'ja') return { jp: ok.text, es: a.prompt }
}
