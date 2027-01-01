import { useContext, type CSSProperties } from 'react'
import { LUCK, PRAYERS } from '../data/shop'
import { Ja, RomajiOn } from '../lib/furigana'
import { toPlain } from '../lib/reading'

const NUMBERS = ['一{いち}', '二{に}', '三{さん}', '四{よん}', '五{ご}', '六{ろく}', '七{なな}', '八{はち}', '九{きゅう}', '十{じゅう}']
/** Número en kanji con su lectura, hasta el 99 */
const kanji = (n: number) => `${n >= 20 ? NUMBERS[Math.floor(n / 10) - 1] : ''}${n >= 10 ? NUMBERS[9] : ''}${n % 10 ? NUMBERS[n % 10 - 1] : ''}`
/** Dobleces del papel; los mismos que en shop.css */
const FOLDS = [0, 1, 2, 3, 4, 5]
/** Columnas en que se reparte el texto: lo que cabe a lo ancho en el móvil más estrecho */
const COLS = 5

/** Largo del texto en letras: los espacios ocupan menos */
const jpLength = (t: string) => [...toPlain(t)].reduce((n, c) => n + (c === ' ' ? .3 : 1), 0)

/** Lo impreso: marco rojo, número, suerte, mensaje en vertical (en horizontal con rōmaji, que va debajo de cada palabra) y traducción */
function Print({ prayer }: { prayer: string }) {
  const romaji = useContext(RomajiOn)
  const [jp, es] = prayer.split('|')
  const at = Math.max(0, PRAYERS.indexOf(prayer)), [luck, means] = LUCK[at]
  return (
    <div className="omikuji-print">
      <p className="omikuji-head" lang="ja"><span>おみくじ</span><span><Ja text={`第{だい}${kanji(at + 1)}番{ばん}`} /></span></p>
      <p className="omikuji-luck" lang="ja"><Ja text={luck} /></p>
      <p className="omikuji-means">{means}</p>
      {romaji ? <div className="omikuji-jp">{jp.split(/(?<=。) /).map((t) => <p key={t}><Ja text={t} /></p>)}</div>
        : <div className="omikuji-jp is-tall" style={{ '--rows': Math.ceil(jpLength(jp) / COLS + 1.2) } as CSSProperties}><p><Ja text={jp} /></p></div>}
      <p className="omikuji-es">{es}</p>
      <img className="omikuji-seal" src="./shop/sello.webp" alt="" draggable={false} />
    </div>
  )
}

/**
 * El mensaje de suerte de un omamori, como el papelito de un santuario: una tira doblada en acordeón que se despliega doblez a doblez.
 * Cada doblez enseña su trozo del mismo impreso; al acabar quedan debajo del entero, que es el que se lee.
 */
export function Omikuji({ prayer }: { prayer: string }) {
  return (
    <div className="omikuji">
      <div className="omikuji-folds" aria-hidden>
        {FOLDS.map((i) => <div key={i} className="omikuji-fold" style={{ '--i': i } as CSSProperties}><i /><div><Print prayer={prayer} /></div></div>)}
      </div>
      <Print prayer={prayer} />
    </div>
  )
}
