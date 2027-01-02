import { useEffect, useLayoutEffect, useRef } from 'react'
import { Es, Ja } from '../lib/furigana'
import { markTheory, theorySection, type Theory as Note } from '../lib/theory'
import { Words } from './Words'
import { speak } from '../lib/speech'
import './theory.css'

/** Español con algo de japonés: lo que lleva lectura, con su furigana */
const Mixed = ({ text }: { text: string }) => (text.includes('{') ? <Ja text={text} /> : <Es text={text} />)

/**
 * Un párrafo de teoría con dos ejemplos, entre dos preguntas: solo se lee y se pasa de largo, sin nada que elegir. En los Reels se desliza hacia arriba; en los tests, de lado.
 * onNext: en los tests. El aviso de abajo también se puede tocar, para quien use teclado, ratón o lector de pantalla.
 */
export function Theory({ note, zone, on, onNext }: { note: Note; /** La de la carta de la Ruta */ zone?: string; /** Es la que se ve */ on: boolean; onNext?: () => void }) {
  const box = useRef<HTMLElement>(null)
  useEffect(() => { if (on) markTheory(note) }, [on, note])
  // La letra, lo más grande que quepa sin deslizar
  useLayoutEffect(() => {
    const el = box.current!
    const fit = () => {
      if (!el.clientHeight) return
      for (let k = 1; k > .6; k -= .05) { el.style.setProperty('--k', k.toFixed(2)); if (el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1) break }
    }
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    let live = true
    document.fonts?.ready.then(() => live && fit())
    return () => { live = false; watch.disconnect() }
  }, [note])
  return (
    <section ref={box} className={`theory ${onNext ? 'in-test' : ''}`} aria-label="Teoría">
      <div className="theory-body">
        <p className="theory-over">{theorySection(note, zone)}</p>
        <h2><Mixed text={note.title} /></h2>
        <p className="theory-text"><Mixed text={note.text} /></p>
        {note.letters && <div className={`theory-letters ${note.letters[0].k.length > 1 ? 'is-pairs' : ''}`}>{note.letters.map((k) => <button key={k.k} onClick={() => speak(k.k)} aria-label={`Escuchar ${k.r.split('/')[0]}`}><b lang="ja">{k.k}</b><small>{k.r.split('/')[0]}</small></button>)}</div>}
        {note.examples.length > 0 && <ul>{note.examples.map((x) => <li key={x.jp}><b lang="ja"><Words text={x.jp} revealed ctx={x} /></b><span><Mixed text={x.es} /></span></li>)}</ul>}
      </div>
      {onNext && <button className="theory-hint" onClick={onNext}>Desliza para seguir</button>}
    </section>
  )
}
