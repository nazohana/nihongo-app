import { foodImg, foodsFor, HUNGER_MAX, kindName, useCare, type Care } from '../lib/spirits'
import { setPhoto, useStore } from '../lib/store'
import { photoName } from './Badges'
import { Face } from './Face'
import './stone.css'

const daysText = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`
/** Nombre sin la semana en la que se consiguió */
export const spiritName = (photo = '') => (photo ? photoName(photo).split(', semana')[0] : 'El gato de Nekongo')

/** Cómo está y qué necesita */
export function careText({ mood, hunger, exam, stock }: Care) {
  if (mood === 'triste') return exam ? 'El último examen lo ha dejado triste. Una comida de un día lo anima.'
    : hunger >= HUNGER_MAX ? 'Está hambriento y triste. Practica o dale de comer.' : `Tiene hambre de ${daysText(hunger)}. Practica o dale de comer.`
  if (mood === 'feliz') return 'Ha comido bien y está muy contento.'
  return stock ? 'Está contento. Si hoy no practicas, se comerá lo que tienes guardado.' : 'Está contento. Practica hoy y comerá.'
}

export const KindTag = ({ kind }: { kind: Care['kind'] }) => <span className={`kind-tag kind-${kind}`}>{kindName(kind)}</span>

/** En Perfil: cómo está quien te acompaña. Abre su comida, en la tienda. Una leyenda descansa siempre, así que no sale. */
export function SpiritCard({ onFeed }: { onFeed: () => void }) {
  const care = useCare()
  const photo = useStore((s) => s.photo)
  if (!care) return null
  return (
    <button className="level-card spirit-card" onClick={onFeed}>
      <img src={foodImg(foodsFor(care.kind)[0].id)} alt="" draggable={false} />
      <span className="spirit-info">
        <b className="level-card-title">{spiritName(photo)}</b>
        <KindTag kind={care.kind} />
        <span>{careText(care)}</span>
        <small>{care.stock ? `Comida guardada para ${daysText(care.stock)}` : 'Sin comida guardada'} · {care.mood === 'triste' ? 'Dar de comer' : 'Ver comida'}</small>
      </span>
    </button>
  )
}

/** Sobre la foto, cuando tiene hambre: lo que quiere comer */
export function HungryBubble() {
  const care = useCare()
  return care?.mood === 'triste' ? <span className="avatar-hungry" role="img" aria-label="Tiene hambre"><img src={foodImg(foodsFor(care.kind)[0].id)} alt="" draggable={false} /></span> : null
}

/** Cabecera de su comida, en la tienda */
export function SpiritNow() {
  const care = useCare()
  const photo = useStore((s) => s.photo)
  return care ? <div className="spirit-now"><Face photo={photo} mood={care.mood} /><p><b>{spiritName(photo)}</b><br />{careText(care)}{care.stock > 0 && ` Guardas comida para ${daysText(care.stock)}.`}</p></div> : null
}

/** Al conseguir un espíritu: guardarlo con los que descansan o cuidarlo desde ya, que lo pone en la foto */
export const SpiritButtons = ({ photo, onDone, className = '' }: { photo: string; onDone: () => void; className?: string }) => (
  <>
    <button className={`btn wide ${className}`} onClick={onDone}>Guardar</button>
    <button className={`btn primary wide ${className}`} autoFocus onClick={() => { setPhoto(photo); onDone() }}>Cuidar</button>
  </>
)
