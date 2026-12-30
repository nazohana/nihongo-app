import { FOODS } from '../data/shop'
import { spiritLines } from '../data/spiritVoices'
import { foodImg, kindName, useCare, type Care } from '../lib/spirits'
import { setPhoto, useStore } from '../lib/store'
import './stone.css'

export const KindTag = ({ kind, children }: { kind: Care['kind']; children?: string }) => <span className={`kind-tag kind-${kind}`}>{children ?? kindName(kind)}</span>

/** En Perfil: lo que cuenta quien te acompaña, con su voz, en el mismo pergamino que la piedra. Abre su comida, en la tienda. Una leyenda descansa siempre, así que no sale. */
export function SpiritCard({ onFeed }: { onFeed: () => void }) {
  const care = useCare()
  const photo = useStore((s) => s.photo)
  if (!care) return null
  const [title, text] = spiritLines({ ...care, photo })
  return <button className="makimono spirit-card" onClick={onFeed}><b>{title}</b><p>{text}</p></button>
}

/** Sobre la foto, cuando tiene hambre: abre su comida, en la tienda. Va fuera del botón de la foto, que abre otra cosa. */
export function HungryBubble({ onFeed }: { onFeed: () => void }) {
  const care = useCare()
  return care?.hunger ? <button className="avatar-hungry" onClick={onFeed} aria-label="Tiene hambre: comprarle comida"><img src={foodImg(FOODS[0].id)} alt="" draggable={false} /></button> : null
}

/** Al conseguir un espíritu: hacerlo acompañante, que lo pone en la foto, o dejarlo descansar con los demás */
export const SpiritButtons = ({ photo, onDone, className = '' }: { photo: string; onDone: () => void; className?: string }) => (
  <>
    <button className={`btn primary wide ${className}`} autoFocus onClick={() => { setPhoto(photo); onDone() }}>Hacer acompañante</button>
    <button className={`btn wide ${className}`} onClick={onDone}>Dejar descansar</button>
  </>
)
