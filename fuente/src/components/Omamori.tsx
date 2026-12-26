import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { useBack } from '../lib/back'
import { BADGE_WEEKS } from '../data/badges'
import { Ja } from '../lib/furigana'
import { photoImg } from '../lib/photo'
import { clearOmamori, useOmamori, boostStart } from '../lib/pearls'
import { EXAM_ART, omamoriImg, topicIcon, topicTitle } from './LevelPath'
import { FramedPhoto, photoName } from './Badges'
import { CountUp, PEARL, PearlRain, SHEET_MS } from './Pearls'
import { addMonths, monthWord, PIECES, type Tier } from '../lib/badges'
import { setPhoto, thisMonth } from '../lib/store'
import { playPrize } from '../lib/sounds'
import { Puzzle } from './Puzzle'
import { tiltEvents } from './tilt'
import './shop.css'

/**
 * Pasos: quieto; `open`, gira, destella y se desvanece; `turn`, gira igual pero va a cambiar de color; `born`, sale del destello ya del color nuevo y vuelve a quedarse quieto.
 * Cuánto dura cada uno; los mismos tiempos están en shop.css. `turn` acaba justo en el destello de `open`: hasta ahí no se distinguen.
 */
type Phase = 'idle' | 'open' | 'turn' | 'born' | 'prize'
const NEXT = { open: ['prize', 1200], turn: ['born', 780], born: ['idle', 1300] } as const satisfies Partial<Record<Phase, [Phase, number]>>

const COLOR = { azul: 'azul', verde: 'verde', oro: 'dorado' }

/** El destello: la silueta del omamori de un solo color, pieza a pieza para que tenga el mismo relieve */
const Flash = ({ body, lace }: { body: string; lace: string }) => {
  const mask = (img: string) => ({ WebkitMaskImage: `url(${img})`, maskImage: `url(${img})` })
  return <>{['front', 'medal', 'back'].map((z) => <i key={z} className={`omamori-flash omamori-body ${z}`} style={mask(body)} aria-hidden />)}<i className="omamori-flash omamori-lace" style={mask(lace)} aria-hidden /></>
}

/** Remaches de los omamoris de marco, en % de su dibujo: se encienden uno tras otro, dando la vuelta */
const SIDE = [24.9, 30.1, 35.4, 40.8, 46.1, 51.5, 57, 62.4, 67.7, 73.3, 78.7]
const RIVETS = [...SIDE.map((y) => [92.5, y]), ...[60.9, 48.4, 35.9].map((x) => [x, 97.1]), ...[...SIDE].reverse().map((y) => [3.9, y])]
/** Destellos alrededor, en % del omamori */
const SPARKS = [[-14, 30], [108, 22], [-8, 74], [112, 66], [20, 10], [84, 98], [6, 102], [50, 48]]
const RIVET_LOOP = 2.5

/** El de un marco, de su metal: con grosor, el medallón en relieve y luces. Se mece solo y se inclina siguiendo el dedo. */
function MetalOmamori({ tier }: { tier: Tier }) {
  const img = `./shop/omamori-${tier}.webp`, lace = `./shop/lazo-${tier}.webp`
  return (
    <span className="omamori-float">
      <span className="omamori-spin metal-in">
        {[1, 2, 3, 4].map((i) => <img key={i} className="omamori-body metal-edge" style={{ '--z': `${i * -4}px` } as CSSProperties} src={img} alt="" draggable={false} />)}
        <img className="omamori-body" src={img} alt="" draggable={false} />
        <span className="omamori-body metal-lights">
          <span className="metal-sheen" style={{ WebkitMaskImage: `url(${img})`, maskImage: `url(${img})` }} />
          {RIVETS.map(([x, y], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i / RIVETS.length - 1) * RIVET_LOOP}s` }} />)}
        </span>
        <img className="omamori-body metal-medal" src={img} alt="" draggable={false} />
        <span className="metal-lace">
          <img className="omamori-lace" src={lace} alt="" draggable={false} />
        </span>
        <Flash body={img} lace={lace} />
        {SPARKS.map(([x, y], i) => <b key={i} className="metal-spark" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.37) % 2.2}s` }} />)}
      </span>
    </span>
  )
}

/** El papel de un tema nuevo: se desenrolla hacia los lados, aparece su icono y se estampa el sello */
function TopicScroll({ id }: { id: string }) {
  return (
    <div className="prize-topic" aria-hidden>
      <i className="topic-paper" /><i className="topic-roll" /><i className="topic-roll is-right" />
      <img className="topic-icon" src={topicIcon(id)} alt="" draggable={false} />
      <img className="topic-seal" src="./shop/sello.webp" alt="" draggable={false} />
    </div>
  )
}

/**
 * Omamori del final de un test, de cada subida de nivel y, de metal, del puesto final en el ranking del mes. Al tocarlo gira, se vuelve blanco de repente y se desvanece, y llega el premio (los dorados, en dorado):
 * perlas, una pieza del puzzle o un X2 o X3, un protector de racha, un examen JLPT gratis o un mensaje de suerte (lib/pearls.ts). Los hay azules, verdes y dorados; algunos cambian al color siguiente al tocarlos (colors), y hay que tocarlos otra vez.
 * Los avatares de un nivel (lib/levels.ts) se abren ya en ese último paso.
 */
export function OmamoriModal({ onClose, onShop, onTopic }: { onClose: () => void; onShop: () => void; onTopic: (id: string) => void }) {
  const now = useOmamori()
  const gift = useRef(now).current // el que se abre no cambia aunque se vacíe el pendiente
  const [phase, setPhase] = useState<Phase>(gift?.direct ? 'prize' : 'idle')
  /** Dónde empezó el toque: si se arrastra para inclinar el de metal, no se abre */
  const down = useRef([0, 0])
  /** Cuántas veces ha cambiado ya de color */
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (phase === 'idle' || phase === 'prize') return
    const [next, ms] = NEXT[phase]
    const t = setTimeout(() => { if (next === 'born') setStep((n) => n + 1); setPhase(next) }, ms)
    return () => clearTimeout(t)
  }, [phase])
  // Suena al aparecer, al girar, al cambiar de color y, según lo que traiga, al salir el premio. La pieza del puzzle pone su propio sonido.
  useEffect(() => {
    if (!gift) return
    if (phase === 'idle') return step ? undefined : playPrize('omamori')
    if (phase === 'open' || phase === 'turn') return playPrize('giro')
    if (phase === 'born') return playPrize('dorado')
    if (!gift.piece) playPrize(gift.avatar || gift.topic ? 'avatar' : gift.frame ? 'marco' : gift.x3 ? 'x3' : gift.x2 ? 'x2' : gift.protector ? 'racha' : gift.exam ? 'avatar' : gift.pearls > 0 ? 'perlas' : 'suerte', SHEET_MS / 1000)
  }, [phase])
  const close = () => { clearOmamori(); onClose() }
  useBack(!!gift, close)
  const prize = phase === 'prize'
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  if (!gift) return null
  const week = (BADGE_WEEKS.filter((w) => w.id <= gift.week).pop() ?? BADGE_WEEKS[0]).id
  const open = (e: MouseEvent<HTMLButtonElement>) => {
    if (phase !== 'idle') return
    if (metal && e.detail && Math.hypot(e.clientX - down.current[0], e.clientY - down.current[1]) > 12) return
    setPhase(step < colors.length - 1 ? 'turn' : 'open')
  }
  const [jp, es] = gift.prayer.split('|')
  const n = gift.pearls
  const colors = gift.colors ?? ['verde'], color = colors[step], next = colors[step + 1] ?? color
  /** Solo trae el mensaje de suerte */
  const message = !(n > 0 || gift.avatar || gift.frame || gift.piece || gift.x2 || gift.x3 || gift.protector || gift.exam || gift.topic)
  /** De qué metal es, si no es de tela: el del marco, o dorado */
  const metal: Tier | undefined = gift.frame ?? (color === 'oro' ? 'oro' : undefined)
  const small = gift.jlpt && !gift.jlpt.pass && !step
  const tilt = metal && phase === 'idle' ? { ...tiltEvents, onPointerDown: (e: PointerEvent<HTMLElement>) => { down.current = [e.clientX, e.clientY]; tiltEvents.onPointerDown(e) } } : {}
  return (
    <div className={`modal party omamori-modal ${metal ? `is-metal metal-${metal}` : ''} color-${gift.frame ? 'marco' : color} next-${phase === 'turn' ? next : color}`} role="dialog" aria-modal="true" aria-label={prize ? 'Tu premio' : metal ? `Un omamori de ${metal} para ti` : `Un omamori ${color} para ti`}>
      {(metal || step > 0) && !prize && <div className="metal-rays" aria-hidden />}
      {!prize ? (
        <div className={`omamori-stage is-${phase} ${small ? 'is-small' : ''} ${metal && !gift.frame ? 'is-golden' : ''} ${step ? 'is-turned' : ''}`}>
          {step ? <h2 key={step}><small>{step > 1 ? '¡Otra vez!' : '¡Qué suerte!'}</small> Se ha vuelto {COLOR[color]}</h2> : gift.weekly ? <h2><small>¡Misión semanal hecha!</small> Un omamori dorado</h2> : gift.jlpt ? <h2>{gift.jlpt.pass ? <><small>¡Aprobado el {gift.jlpt.level}!</small> Un omamori dorado</> : <><small>¡No te rindas!</small> Un omamori pequeño</>}</h2> : metal ? <h2><small>¡{gift.place}.º en {monthWord(gift.month!)}!</small> Un omamori especial</h2> : <h2>{gift.level && <small>¡Nivel {gift.level}!</small>} ¡Un omamori {COLOR[color]} para ti!</h2>}
          <button className="omamori" onClick={open} autoFocus aria-label="Toca para ver tu suerte" {...tilt}>
            {metal ? <MetalOmamori tier={metal} /> : <span className="omamori-float">
              <span className="omamori-spin">
                <img className="omamori-body" src={omamoriImg(color, week)} alt="" draggable={false} />
                <img className="omamori-lace" src="./shop/lazo.webp" alt="" draggable={false} />
                <Flash body={omamoriImg(color, week)} lace="./shop/lazo.webp" />
              </span>
            </span>}
          </button>
          <p className="omamori-hint">Toca para ver tu suerte</p>
        </div>
      ) : (
        <div className="modal-card party-card omamori-prize">
          <div className={`party-body ${message ? 'has-scroll' : ''}`}>
            {gift.direct && <p className="badge-new">{gift.level ? `¡Nivel ${gift.level}!` : '¡Por estudiar hoy!'}</p>}
            {gift.topic ? (
              <>
                <h2>¡Un tema nuevo!</h2>
                <TopicScroll id={gift.topic} />
                <p className="badge-es"><b>{topicTitle(gift.topic)}</b></p>
                <p className="party-text">Es tu premio por llegar al nivel {gift.level}. Ya puedes estudiarlo en Temas.</p>
              </>
            ) : gift.avatar ? (
              <>
                <h2>¡Un avatar exclusivo!</h2>
                <img className="medal-pop prize-photo" src={photoImg(gift.avatar)} alt="" draggable={false} />
                <p className="badge-es"><b>{photoName(gift.avatar)}</b></p>
                <p className="party-text">{!gift.avatar.startsWith('nivel/') ? 'De la tienda, sin gastar perlas.' : !gift.level ? 'Es de los del camino de niveles, que no se venden.' : 'Solo se consigue subiendo de nivel.'} Lo tienes para siempre entre tus fotos de perfil.</p>
              </>
            ) : gift.frame ? (
              <>
                <h2>¡Marco de {gift.frame}!</h2>
                <div className="medal-pop frame-prize"><FramedPhoto tier={gift.frame} /></div>
                <p className="frame-pearls" aria-label={`${n} perlas`}><img src={PEARL} alt="" />+<CountUp to={n} /> perlas</p>
                <p className="party-text">Has acabado en el puesto {gift.place} del ranking de {monthWord(gift.month!)}. {addMonths(gift.month!, 1) === thisMonth() && `Llevas este marco en tu foto todo ${monthWord(thisMonth())}.`}</p>
              </>
            ) : gift.piece ? (
              <>
                <h2>{gift.today && gift.level ? '¡Dos piezas del puzzle!' : '¡Una pieza del puzzle!'}</h2>
                <Puzzle week={gift.week} count={gift.piece} fresh className="puzzle-result" />
                <p className="party-text">{gift.today && gift.level && 'Una por estudiar hoy y otra por subir de nivel. '}{gift.piece === PIECES ? '¡Con ella completas el puzzle de la semana!' : `Ya tienes ${gift.piece} de ${PIECES}.`}</p>
              </>
            ) : gift.x3 ? (
              <>
                <h2>¡X3 en experiencia!</h2>
                <img className="medal-pop prize-photo" src="./shop/x3.webp" alt="" draggable={false} />
                <p className="party-text">No empieza ahora: se activa {boostStart(gift.x3)} y dura 24 horas. Todos tus tests darán el triple.</p>
              </>
            ) : gift.x2 ? (
              <>
                <h2>¡X2 en experiencia!</h2>
                <img className="medal-pop prize-photo" src="./shop/x2.webp" alt="" draggable={false} />
                <p className="party-text">No empieza ahora: se activa {boostStart()} y dura 24 horas. Todos tus tests darán el doble.</p>
              </>
            ) : gift.protector ? (
              <>
                <h2>¡Un protector de racha!</h2>
                <img className="medal-pop prize-photo" src="./shop/protector.webp" alt="" draggable={false} />
                <p className="party-text">Si un día no estudias, se gasta solo y tu racha sigue. No caduca.</p>
              </>
            ) : gift.exam ? (
              <>
                <h2>¡Un examen JLPT gratis!</h2>
                <img className="medal-pop prize-photo" src={EXAM_ART} alt="" draggable={false} />
                <p className="party-text">Un intento del Test JLPT, de N5 o de N4, sin gastar perlas. Está al final de los temas de cada nivel y no caduca.</p>
              </>
            ) : n > 0 ? (
              <>
                <PearlRain count={Math.min(6, n)} />
                <h2 aria-label={`${n} perlas`}>+<CountUp to={n} /> perlas</h2>
                <p className="party-text">{gift.jlpt?.pass ? `Es tu premio por aprobar el Test JLPT ${gift.jlpt.level}. Úsalas en la tienda.` : gift.weekly ? 'Es tu premio por la misión semanal. Úsalas en la tienda.' : gift.level ? `Es tu premio por llegar al nivel ${gift.level}. Úsalas en la tienda.` : step ? `Tu omamori se ha vuelto ${COLOR[color]}. Úsalas en la tienda.` : gift.pair ? 'Es tu premio por completar dos temas. Úsalas en la tienda.' : color === 'verde' ? '¡Qué buen trabajo! Úsalas en la tienda para conseguir piezas del puzzle, avatares y canciones.' : 'Esta vez ha costado, pero el esfuerzo también tiene premio.'}</p>
              </>
            ) : (
              <div className="scroll">
                <i className="scroll-mid" aria-hidden /><i className="scroll-top" aria-hidden /><i className="scroll-foot" aria-hidden />
                <div className="scroll-text">
                  <p className="party-jp" lang="ja"><Ja text="おいのり" /></p>
                  <div className="prayer">{jp.split(/(?<=。) /).map((t) => <p key={t}><Ja text={t} /></p>)}</div>
                  <p className="party-text prayer-es">{es}</p>
                  <img className="scroll-seal" src="./shop/sello.webp" alt="" draggable={false} />
                </div>
              </div>
            )}
          </div>
          {gift.avatar && <button className="btn wide" onClick={() => { setPhoto(gift.avatar!); close() }}>Poner de foto de perfil</button>}
          <button className="btn primary wide" autoFocus onClick={close}>{message ? '¡Gracias!' : '¡Genial!'}</button>
          {gift.topic && <button className="link promo-later" onClick={() => { close(); onTopic(gift.topic!) }}>Ver el tema</button>}
          {n > 0 && <button className="link promo-later" onClick={() => { clearOmamori(); onShop() }}>Ir a la tienda</button>}
        </div>
      )}
    </div>
  )
}
