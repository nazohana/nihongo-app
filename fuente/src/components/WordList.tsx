import type { VocabWord } from '../lib/types'
import { Ja } from '../lib/furigana'
import { speak } from '../lib/speech'
import { Icon } from './ui'

/** De dónde sale la palabra: libro y lección. */
export function srcLabel(src: string): string {
  if (src === 'INFORMAL') return 'Informal'
  if (src === 'FICHA') return 'Tu ficha'
  if (src === 'N4' || src === 'N5') return src
  return src.startsWith('MN') ? `Minna ${src.slice(2)}` : `Marugoto ${src.slice(1)}`
}
const GROUP = { 1: 'grupo I', 2: 'grupo II', 3: 'grupo III' } as const

/** Lista de palabras: al tocar una, se escucha. */
export function WordList({ words }: { words: VocabWord[] }) {
  return (
    <div className="list vocab-list">
      {words.map((w) => (
        <button key={w.id} className="list-item" onClick={() => speak(w.jp)}>
          <span className="li-main"><span className="li-title word"><Ja text={w.jp} /></span><span className="li-sub">{w.es}{w.g && ` · ${GROUP[w.g]}`}</span>
            {w.ex && <span className="li-ex"><Ja text={w.ex.jp} /><small>{w.ex.es}</small></span>}
            {w.ex && w.note && <span className="li-sub"><Ja text={w.note[0].toUpperCase() + w.note.slice(1)} />.</span>}
          </span>
          {w.src && <span className="tag">{srcLabel(w.src)}</span>}
          <span className="ex-play"><Icon name="audio" size={26} /></span>
        </button>
      ))}
    </div>
  )
}
