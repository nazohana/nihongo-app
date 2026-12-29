import { FOODS } from '../data/shop'
import { spiritLines } from '../data/spiritVoices'
import { foodImg, kindName, spiritTitle, useCare, type Care } from '../lib/spirits'
import { setPhoto, useStore } from '../lib/store'
import './stone.css'

export const KindTag = ({ kind, children }: { kind: Care['kind']; children?: string }) => <span className={`kind-tag kind-${kind}`}>{children ?? kindName(kind)}</span>

/** Bajo el nombre, en Perfil: qué es quien acompaña y cómo se llama */
export function CompanionTag() {
  const care = useCare()
  const photo = useStore((s) => s.photo) || ''
  return care ? <KindTag kind={care.kind}>{spiritTitle(photo)}</KindTag> : null
}

/** En Perfil: lo que cuenta quien te acompaña, con su voz, en el mismo pergamino que la piedra. Abre su comida, en la tienda. Una leyenda descansa siempre, así que no sale. */
export function SpiritCard({ onFeed }: { onFeed: () => void }) {
  const care = useCare()
  const photo = useStore((s) => s.photo)
  if (!care) return null
  const [title, text] = spiritLines({ ...care, photo })
  return <button className="makimono spirit-card" onClick={onFeed}><b>{title}</b><p>{text}</p></button>
}

/** Sobre la foto, cuando tiene hambre */
export function HungryBubble() {
  const care = useCare()
  return care?.hunger ? <span className="avatar-hungry" role="img" aria-label="Tiene hambre"><img src={foodImg(FOODS[0].id)} alt="" draggable={false} /></span> : null
}

/** Al conseguir un espíritu: guardarlo con los que descansan o cuidarlo desde ya, que lo pone en la foto */
export const SpiritButtons = ({ photo, onDone, className = '' }: { photo: string; onDone: () => void; className?: string }) => (
  <>
    <button className={`btn wide ${className}`} onClick={onDone}>Guardar</button>
    <button className={`btn primary wide ${className}`} autoFocus onClick={() => { setPhoto(photo); onDone() }}>Cuidar</button>
  </>
)
