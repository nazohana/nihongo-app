import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { BADGE_WEEKS } from '../data/badges'
import { Ja } from '../lib/furigana'
import { photoImg } from '../lib/photo'
import { clearOmamori, useOmamori, boostStart } from '../lib/pearls'
import { EXAM_ART } from './LevelPath'
import { FramedPhoto, photoName } from './Badges'
import { CountUp, PEARL, PearlRain, SHEET_MS } from './Pearls'
import { addMonths, monthWord, PIECES, type Tier } from '../lib/badges'
import { setPhoto, thisMonth } from '../lib/store'
import { playPrize } from '../lib/sounds'
import { Puzzle } from './Puzzle'
import { tiltEvents } from './tilt'
import './shop.css'

/** Cuánto dura cada paso; los mismos tiempos están en shop.css. */
const OPEN_MS = 1500, OUT_MS = 480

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
      <span className="metal-in">
        <span className="omamori-paper" aria-hidden><span lang="ja">おいのり</span></span>
        {[1, 2, 3, 4].map((i) => <img key={i} className="omamori-body metal-edge" style={{ '--z': `${i * -4}px` } as CSSProperties} src={img} alt="" draggable={false} />)}
        <img className="omamori-body" src={img} alt="" draggable={false} />
        <span className="omamori-body metal-lights">
          <span className="metal-sheen" style={{ WebkitMaskImage: `url(${img})`, maskImage: `url(${img})` }} />
          {RIVETS.map(([x, y], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i / RIVETS.length - 1) * RIVET_LOOP}s` }} />)}
        </span>
        <img className="omamori-body metal-medal" src={img} alt="" draggable={false} />
        <span className="metal-lace">
          <img className="omamori-lace left" src={lace} alt="" draggable={false} />
          <img className="omamori-lace right" src={lace} alt="" draggable={false} />
        </span>
        {SPARKS.map(([x, y], i) => <b key={i} className="metal-spark" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.37) % 2.2}s` }} />)}
      </span>
    </span>
  )
}

/**
 * Omamori del final de un test, de cada subida de nivel y, de metal, del puesto final en el ranking del mes. Al tocarlo se rompe el lazo y sale la oración; después sube y se va, y desde abajo llega el premio:
 * perlas, una pieza del puzzle o un X2 o X3, un examen JLPT gratis o un mensaje de suerte (lib/pearls.ts). Los avatares de un nivel (lib/levels.ts) se abren ya en ese último paso.
 */
export function OmamoriModal({ onClose, onShop }: { onClose: () => void; onShop: () => void }) {
  const now = useOmamori()
  const gift = useRef(now).current // el que se abre no cambia aunque se vacíe el pendiente
  const [phase, setPhase] = useState<'idle' | 'open' | 'out' | 'prize'>(gift?.direct ? 'prize' : 'idle')
  /** Dónde empezó el toque: si se arrastra para inclinar el de metal, no se abre */
  const down = useRef([0, 0])
  const [at, setAt] = useState<CSSProperties>({})
  useEffect(() => {
    if (phase !== 'open' && phase !== 'out') return
    const t = setTimeout(() => setPhase(phase === 'open' ? 'out' : 'prize'), phase === 'open' ? OPEN_MS : OUT_MS)
    return () => clearTimeout(t)
  }, [phase])
  // Suena al aparecer, al romperse el lazo y, según lo que traiga, al salir el premio. La pieza del puzzle pone su propio sonido.
  useEffect(() => {
    if (!gift || phase === 'out') return
    if (phase === 'idle') return playPrize('omamori')
    if (phase === 'open') return playPrize('lazo')
    if (!gift.piece) playPrize(gift.avatar ? 'avatar' : gift.frame ? 'marco' : gift.x3 ? 'x3' : gift.x2 ? 'x2' : gift.exam ? 'avatar' : gift.pearls > 0 ? 'perlas' : 'suerte', SHEET_MS / 1000)
  }, [phase])
  const close = () => { clearOmamori(); onClose() }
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
    const r = e.currentTarget.getBoundingClientRect()
    // Con el teclado no hay punto de toque: la onda sale del centro
    setAt(e.detail ? { left: e.clientX - r.left, top: e.clientY - r.top } : { left: '50%', top: '55%' })
    setPhase('open')
  }
  const [jp, es] = gift.prayer.split('|')
  const n = gift.pearls
  /** De qué metal es: el del marco, o dorado por aprobar el Test JLPT o por una misión semanal */
  const metal: Tier | undefined = gift.frame ?? (gift.jlpt?.pass || gift.weekly ? 'oro' : undefined)
  const small = gift.jlpt && !gift.jlpt.pass
  const tilt = metal && phase === 'idle' ? { ...tiltEvents, onPointerDown: (e: PointerEvent<HTMLElement>) => { down.current = [e.clientX, e.clientY]; tiltEvents.onPointerDown(e) } } : {}
  return (
    <div className={`modal party omamori-modal ${metal ? `is-metal metal-${metal}` : ''}`} role="dialog" aria-modal="true" aria-label={prize ? 'Tu premio' : metal ? `Un omamori de ${metal} para ti` : 'Un omamori para ti'}>
      {metal && !prize && <div className="metal-rays" aria-hidden />}
      {!prize ? (
        <div className={`omamori-stage is-${phase} ${small ? 'is-small' : ''}`}>
          {gift.weekly ? <h2><small>¡Misión semanal hecha!</small> Un omamori dorado</h2> : gift.jlpt ? <h2>{gift.jlpt.pass ? <><small>¡Aprobado el {gift.jlpt.level}!</small> Un omamori dorado</> : <><small>¡No te rindas!</small> Un omamori pequeño</>}</h2> : metal ? <h2><small>¡{gift.place}.º en {monthWord(gift.month!)}!</small> Un omamori especial</h2> : <h2>{gift.level && <small>¡Nivel {gift.level}!</small>} ¡Un omamori para ti!</h2>}
          <button className="omamori" onClick={open} autoFocus aria-label="Abrir el omamori" {...tilt}>
            {metal ? <MetalOmamori tier={metal} /> : <span className="omamori-float">
              <span className="omamori-paper" aria-hidden><span lang="ja">おいのり</span></span>
              <img className="omamori-body" src={`./badges/${week}/omamori.webp`} alt="" draggable={false} />
              <img className="omamori-lace left" src="./shop/lazo.webp" alt="" draggable={false} />
              <img className="omamori-lace right" src="./shop/lazo.webp" alt="" draggable={false} />
            </span>}
            {phase !== 'idle' && [0, 1, 2].map((i) => <span key={i} className="ripple" style={{ ...at, animationDelay: `${i * 0.14}s` }} />)}
          </button>
          <p className="omamori-hint">Tócalo para abrirlo</p>
        </div>
      ) : (
        <div className="modal-card party-card omamori-prize">
          <div className="party-body">
            {gift.direct && <p className="badge-new">{gift.level ? `¡Nivel ${gift.level}!` : '¡Por estudiar hoy!'}</p>}
            {gift.avatar ? (
              <>
                <h2>¡Un avatar exclusivo!</h2>
                <img className="medal-pop prize-photo" src={photoImg(gift.avatar)} alt="" draggable={false} />
                <p className="badge-es"><b>{photoName(gift.avatar)}</b></p>
                <p className="party-text">{!gift.avatar.startsWith('nivel/') ? 'De la tienda, sin gastar perlas.' : gift.jlpt || gift.weekly ? 'Es de los del camino de niveles, que no se venden.' : 'Solo se consigue subiendo de nivel.'} Lo tienes para siempre entre tus fotos de perfil.</p>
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
                <p className="party-text">{gift.jlpt?.pass ? `Es tu premio por aprobar el Test JLPT ${gift.jlpt.level}. Úsalas en la tienda.` : gift.weekly ? 'Es tu premio por la misión semanal. Úsalas en la tienda.' : gift.level ? `Es tu premio por llegar al nivel ${gift.level}. Úsalas en la tienda.` : n > 5 ? '¡Qué buen trabajo! Úsalas en la tienda para conseguir piezas del puzzle, avatares y canciones.' : 'Esta vez ha costado, pero el esfuerzo también tiene premio.'}</p>
              </>
            ) : (
              <>
                <p className="party-jp" lang="ja"><Ja text="おいのり" /></p>
                <div className="prayer">{jp.split(/(?<=。) /).map((t) => <p key={t}><Ja text={t} /></p>)}</div>
                <p className="party-text prayer-es">{es}</p>
              </>
            )}
          </div>
          {gift.avatar && <button className="btn wide" onClick={() => { setPhoto(gift.avatar!); close() }}>Poner de foto de perfil</button>}
          <button className="btn primary wide" autoFocus onClick={close}>{n > 0 || gift.avatar || gift.piece || gift.x2 || gift.x3 || gift.exam ? '¡Genial!' : '¡Gracias!'}</button>
          {n > 0 && <button className="link promo-later" onClick={() => { clearOmamori(); onShop() }}>Ir a la tienda</button>}
        </div>
      )}
    </div>
  )
}
