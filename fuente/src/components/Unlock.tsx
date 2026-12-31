import { useEffect, useState } from 'react'
import { askBuy, buy, type Product } from '../lib/pearls'
import { Ja } from '../lib/furigana'
import { playPrize } from '../lib/sounds'
import { BuyButton, useShort } from './BuyButton'
import { Price } from './Pearls'
import { Sheet } from './Sheet'
import './unlock.css'

/** Lo que dura el dibujo en abrirse (unlock.css), cuándo recupera el color y lo que se queda a la vista al acabar */
const OPEN_MS = 1500, COLOR_MS = 1050, REST_MS = 650

/** Desbloquear una lección (askLesson, en lib/locks.ts) o las otras tres misiones de la semana (UnlockMissions, en views/Media.tsx): el dibujo en sepia; al pagar tiembla, se encoge y vuelve de un salto, ya a color. Después sigue sola (`go`). */
export function Unlock({ p }: { p: Product }) {
  const [paid, setPaid] = useState(false)
  const short = useShort(p.price)
  const close = () => askBuy(null)
  useEffect(() => {
    if (!paid) return
    const id = setTimeout(() => { close(); p.go!.run() }, OPEN_MS + REST_MS)
    return () => clearTimeout(id)
  }, [paid])
  const pay = () => {
    if (paid || !buy(p.key, p.price, p.mark)) return
    playPrize('abre', COLOR_MS / 1000)
    setPaid(true)
  }
  return (
    <Sheet title={`Desbloquear ${p.unlock}`} className="buy" onClose={close}>
      <div className="unlock">
        {/* Los dibujos de la Ruta y el de las misiones van sin fondo; los demás, con las esquinas redondas */}
        <img className={`unlock-art ${/\/ruta\/|suelto/.test(p.img!) ? '' : 'framed'} ${paid ? 'opening' : ''}`} src={p.img} alt="" draggable={false} />
        <h3><Ja text={p.title} /></h3>
        <p>{p.text}</p>
        <BuyButton why={paid ? undefined : short} paid={paid} onBuy={pay}><span className="buy-label">{paid ? p.unlock === 'misiones' ? '¡Son tuyas!' : '¡Es tuya!' : <>Desbloquear por <Price n={p.price} /></>}</span></BuyButton>
      </div>
    </Sheet>
  )
}
