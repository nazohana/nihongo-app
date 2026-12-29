import { useEffect, useState } from 'react'
import { askBuy, balance, buy, usePearls, type Product } from '../lib/pearls'
import { Ja } from '../lib/furigana'
import { playPrize } from '../lib/sounds'
import { useStore } from '../lib/store'
import { PEARL, Price } from './Pearls'
import { Sheet } from './Sheet'
import './unlock.css'

/** Lo que dura el dibujo en abrirse (unlock.css), cuándo recupera el color y lo que se queda a la vista al acabar */
const OPEN_MS = 1500, COLOR_MS = 1050, REST_MS = 650

/** Desbloquear una lección (askLesson, en lib/locks.ts): el dibujo en sepia; al pagar tiembla, se encoge y vuelve de un salto, ya a color. Después sigue sola (`go`). */
export function Unlock({ p }: { p: Product }) {
  const [paid, setPaid] = useState(false)
  const have = usePearls(), left = p.price - useStore((s) => balance(s.pearls))
  const close = () => askBuy(null)
  useEffect(() => {
    if (!paid) return
    const id = setTimeout(() => { close(); p.go!.run() }, OPEN_MS + REST_MS)
    return () => clearTimeout(id)
  }, [paid])
  const pay = () => {
    if (paid || !buy(p.key, p.price)) return
    playPrize('abre', COLOR_MS / 1000)
    setPaid(true)
  }
  return (
    <Sheet title="Desbloquear lección" onClose={close}>
      <div className="unlock">
        {/* Los dibujos de la Ruta van sin fondo; los demás, con las esquinas redondas */}
        <img className={`unlock-art ${p.img!.includes('/ruta/') ? '' : 'framed'} ${paid ? 'opening' : ''}`} src={p.img} alt="" draggable={false} />
        <h3><Ja text={p.title} /></h3>
        <p>{p.text}</p>
        <p className="buy-have">Tienes <img src={PEARL} alt="" /> <b>{have}</b>{!paid && left > 0 && <> · te faltan <b>{left}</b></>}</p>
        <button className={`btn primary wide buy-btn ${paid ? 'paid' : ''}`} disabled={paid || left > 0} onClick={pay}><span className="buy-label">{paid ? '¡Es tuya!' : <>Desbloquear por <Price n={p.price} /></>}</span></button>
      </div>
    </Sheet>
  )
}
