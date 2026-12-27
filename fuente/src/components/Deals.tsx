import { useMemo } from 'react'
import { DAILY_PEARLS } from '../data/deals'
import { addDays, weekOf } from '../lib/badges'
import { dailyTaken, dealsOf, takeDaily, type Deal } from '../lib/deals'
import { askBuy } from '../lib/pearls'
import { playPrize } from '../lib/sounds'
import { useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { Deadline } from './Deadline'
import { Price } from './Pearls'
import { ProductArt } from './Shop'
import { showSnack } from './Snackbar'
import { ImgTag } from './ui'
import { WeeklyModule } from './Weekly'
import './deals.css'

/** Las perlas gratis de hoy: se recogen al tocar la tarjeta */
function DailyCard({ taken }: { taken: boolean }) {
  const take = () => {
    if (!takeDaily()) return
    playPrize('perlas')
    showSnack({ text: <>Has recogido <b>{DAILY_PEARLS} perlas</b>. Mañana tendrás otras {DAILY_PEARLS}.</> })
  }
  return (
    <button className={`shop-card deal-card ${taken ? 'done' : ''}`} disabled={taken} onClick={take}>
      <span className="shop-art"><img src="./shop/bolsa.webp" alt="" draggable={false} /><ImgTag text={taken ? '✓ Recogidas' : 'Cada día'} /></span>
      <span className="shop-info">
        <b>{DAILY_PEARLS} perlas gratis</b>
        <small>{taken ? 'Mañana, otras' : 'Solo por entrar hoy'}</small>
        <span className="deal-cta">{taken ? 'Mañana' : 'Recoger'}</span>
      </span>
    </button>
  )
}

function DealCard({ id, off, used, item, wait }: Deal) {
  const closed = used || !!wait || !item
  return (
    <button className={`shop-card deal-card ${used ? 'done' : ''}`} disabled={closed} onClick={() => item && askBuy(item)}>
      <span className="shop-art">
        {item ? <ProductArt p={item} /> : <img src={ART[id] ?? `./shop/${id}.webp`} alt="" draggable={false} />}
        <ImgTag text={used ? '✓ Comprada' : `−${off} %`} />
      </span>
      <span className="shop-info">
        <b>{TITLES[id]}</b>
        <small>{used ? 'El lunes, otra ganga' : wait ?? item?.note}</small>
        {used || !item ? <span className="deal-cta">Hecho</span> : <><s className="deal-was"><span className="sr-only">Antes, </span>{item.deal?.was}</s><span className="deal-cta"><Price n={item.price} /></span></>}
      </span>
    </button>
  )
}
/** Dibujo de una ganga que ya no tiene ficha, como la última pieza comprada; los demás están en public/shop */
const ART: Partial<Record<Deal['id'], string>> = { pieza: './spirits/pieza.webp', comida: './spirits/comida/onigiri.webp' }
/** Cortos, para que quepan en una tarjeta estrecha; el nombre completo sale al tocarla */
const TITLES: Record<Deal['id'], string> = { comida: 'Comida para tu espíritu', x2: 'X2 en experiencia', x3: 'X3 en experiencia', pieza: 'Pieza mística', protector: 'Protector de racha' }

/** Módulo de la portada: las perlas de hoy y las tres gangas de la semana, en una fila que se desliza */
export function DealsSection({ onShop }: { onShop: () => void }) {
  const today = useToday()
  const state = useStore((s) => s)
  const deals = useMemo(() => dealsOf(state, today), [state, today])
  return (
    <WeeklyModule place="gangas" title="Gangas de la tienda" text="Elegidas para ti. Cada lunes llegan otras." row onOpen={onShop} action={<Deadline weekly last={addDays(weekOf(today), 6)} />}>
      <DailyCard taken={dailyTaken(state.pearls, today)} />
      {deals.map((d) => <DealCard key={d.id} {...d} />)}
    </WeeklyModule>
  )
}
