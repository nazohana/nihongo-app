import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Face } from './Face'
import { useBack } from '../lib/back'
import { Ja } from '../lib/furigana'
import {
  addDays, addMonths, badgeInfo, dayName, frameName, FRAMES, giftLegends, LEGEND_MIN, monthWord, PIECES, weekBadge, weekName, weekOf, weekTheme, yearLegends, yearStreak, zodiacOf, type Tier,
} from '../lib/badges'
import { LEGENDS_GIFT, redeem } from '../lib/gifts'
import { replayGlow, watchGlow } from '../lib/glow'
import { boughtAvatars, giveMonthProtector, levelAvatars, protectStreak, useCart, useDone, useOmamori, usePieces, useWeekBadges } from '../lib/pearls'
import { ALL_SHOP_AVATARS, LEVEL_AVATARS } from '../data/shop'
import { useAccount } from '../lib/account'
import { useSync } from '../lib/sync'
import { useNow, useToday } from '../lib/today'
import { DuelModal } from './Duels'
import { Daijobu } from './Daijobu'
import { weakTests } from '../lib/opinion'
import { askPearlTip, PearlTip, pearlTipWaits } from './Pearls'
import { RankingNotice } from './Ranking'
import { hasWrapped, lastYear } from '../lib/year'
import { challengeNow, duelNews, refreshDuels } from '../lib/duels'
import { closeMonths } from '../lib/account'
import { heldWelcome, levelWelcome, newFriends } from '../lib/invite'
import { giveMonthOmamori, monthsToClose, pendingResult, useMyFrame } from '../lib/ranking'
import { FrameWon, MonthResult } from './MonthResult'
import { FriendModal, WelcomePearls } from './Invite'
import { Welcome } from './Welcome'
import { isNewcomer } from '../lib/placement'
import { OmamoriModal } from './Omamori'
import { Wrapped } from './Wrapped'
import { playPrize } from '../lib/sounds'
import './shop.css'
import { Stone, StoneAwake, WholeStone } from './Stone'
import { KindTag } from './Spirit'
import { bodyImg, type Mood } from '../data/spirits'
import { spiritOf, startCare, useCare } from '../lib/spirits'
import { tiltEvents } from './tilt'
import { DEFAULT_NAME, markSeen, NAME_MAX, inRanking, RANKING_NOTICE, setName, setPhoto, setPlainFrame, setShowRomaji, studyDay, useStore } from '../lib/store'
import type { StartQuiz } from '../App'
import { showSnack } from './Snackbar'
import { Header, Icon } from './ui'

/** Dibujo de un badge; la leyenda, con su marco. El id dice qué badge es: ver lib/badges.ts. Con loop, el brillo se repite. */
export function Badge({ id, className = '', loop }: { id: string; className?: string; loop?: boolean }) {
  const b = badgeInfo(id)
  return b ? <Medal tier={b.tier} ring={b.ring} img={b.img} label={`${b.es}, ${b.label}`} className={className} loop={loop} /> : null
}

const MOOD: Record<Mood, string> = { triste: 'hambriento y triste', contento: 'contento', feliz: 'muy contento' }

/** Imagen de perfil: el espíritu que acompaña, con la cara de cómo está y con el marco ganado en el ranking del mes pasado. Una leyenda lleva siempre el suyo. */
export function Avatar() {
  const photo = useStore((s) => s.photo)
  const own = photo?.startsWith('leyenda/') ? badgeInfo(photo) : undefined
  const mine = useMyFrame()
  const { tier, ring } = own ?? mine
  const mood = useCare()?.mood
  return <Medal tier={tier} ring={ring} photo={photo ?? ''} mood={mood} label={`Tu espíritu${mood ? `, ${MOOD[mood]}` : ''}, ${frameName(tier)}`} className="avatar" />
}

const daysText = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`
/** Qué marco se lleva y por qué */
function useFrameText() {
  const { tier, won, place, month } = useMyFrame()
  const why = won !== 'bronce' ? ` por acabar en el puesto ${place} del ranking de ${monthWord(month)}` : ''
  return `${tier === won ? `Llevas el ${frameName(tier)}${why}` : `Tienes el ${frameName(won)}${why}, pero ahora llevas el básico`}.${won !== 'bronce' ? ` Solo puedes usarlo en ${monthWord(addMonths(month, 1))}.` : ''} Si acabas este mes en uno de los tres primeros puestos, ganas uno nuevo.`
}

/** Tu foto con un marco, para enseñarlo al ganarlo. Una leyenda lleva el suyo, así que con ella se ve el gato. */
export function FramedPhoto({ tier }: { tier: Tier }) {
  const photo = useStore((s) => s.photo)
  return <Medal tier={tier} ring={FRAMES.find((f) => f.tier === tier)!.ring} photo={photo?.startsWith('leyenda/') ? '' : photo ?? ''} label={frameName(tier)} className="" loop />
}

/** Nombre de una foto: un espíritu de una semana o uno exclusivo */
export function photoName(id: string) {
  const b = badgeInfo(id)
  return b ? `${b.es}, ${b.label}` : (id.startsWith('nivel/') ? LEVEL_AVATARS : ALL_SHOP_AVATARS).find((a) => id.endsWith(`/${a.id}`))?.es ?? 'Espíritu'
}

/** Cambiar el nombre y el espíritu que acompaña: el gato o cualquiera de los conseguidos. Cambia al tocarlo y el nombre, al cerrar. */
export function ProfileModal({ onClose }: { onClose: () => void }) {
  const done = useDone()
  const weeks = useWeekBadges()
  const text = useFrameText()
  const frame = useMyFrame()
  const pearls = useStore((s) => s.pearls)
  const photo = useStore((s) => s.photo) || ''
  const gifts = useStore((s) => s.gifts)
  const name = useStore((s) => s.name) || DEFAULT_NAME
  const [draft, setDraft] = useState(name)
  const care = useCare()
  const close = () => {
    if (draft.trim() !== name) void redeem(draft).then((gift) => gift || setName(draft))
    onClose()
  }
  useEscape(close)
  const option = (id: string, label: string) => {
    const legend = id.startsWith('leyenda/') && badgeInfo(id)
    return <button key={id} className="photo-opt is-resting" aria-pressed={photo === id} aria-label={label} onClick={() => setPhoto(id)}>
      {legend ? <Medal tier={legend.tier} ring={legend.ring} photo={id} label="" className="" /> : <Face photo={id} mood={photo === id ? care?.mood : undefined} />}
    </button>
  }
  const won = [
    { title: 'Invocados', ids: weeks.map((b) => b.id).reverse() },
    { title: 'Leyendas', ids: [...yearLegends(done).reverse(), ...giftLegends(gifts)] },
    { title: 'Del camino de niveles', ids: levelAvatars(pearls).map((id) => `nivel/${id}`) },
    { title: 'De la tienda', ids: boughtAvatars(pearls) },
  ]
  // La foto puesta sigue disponible aunque sea de un badge que ya no se gana. Se fija al abrir, para poder volver a ella.
  const [first] = useState(photo)
  const kept = first && !won.some((g) => g.ids.includes(first)) ? [{ title: 'El que llevabas', ids: [first] }] : []
  const groups = [...kept, ...won].filter((g) => g.ids.length)
  return (
    <div className="modal" onClick={close}>
      <div className="modal-card photo-modal" role="dialog" aria-modal="true" aria-label="Tu nombre y tu espíritu" onClick={(e) => e.stopPropagation()}>
        <Avatar />
        <form className="name-form" onSubmit={(e) => { e.preventDefault(); close() }}>
          <label htmlFor="profile-name">Tu nombre</label>
          <input id="profile-name" value={draft} maxLength={NAME_MAX} placeholder={DEFAULT_NAME} autoComplete="off" enterKeyHint="done"
            onKeyDown={(e) => e.key === 'Escape' && e.nativeEvent.isComposing && e.stopPropagation()} onChange={(e) => setDraft(e.target.value)} />
        </form>
        <div className="photo-list">
          <h3>Tu marco</h3>
          <p className="muted photo-frame">{text}{photo.startsWith('leyenda/') && ' Ahora no lo ves porque te acompaña una leyenda, que lleva su propio marco.'}</p>
          {frame.won !== 'bronce' && !photo.startsWith('leyenda/') && (
            <div className="photo-grid frame-opts">
              {[frame.won, 'bronce' as const].map((t) => (
                <button key={t} className="photo-opt" aria-pressed={frame.tier === t} aria-label={frameName(t)} onClick={() => setPlainFrame(frame.month, t === 'bronce')}><FramedPhoto tier={t} /></button>
              ))}
            </div>
          )}
          <h3>Tu espíritu</h3>
          <p className="muted photo-frame">Solo cuidas del que te acompaña. Los demás descansan y no pasan hambre.</p>
          <div className="photo-grid">{option('', 'Gato')}</div>
          {groups.map((g) => (
            <section key={g.title}>
              <h3>{g.title}</h3>
              <div className="photo-grid">{g.ids.map((id) => option(id, photoName(id)))}</div>
            </section>
          ))}
          {!groups.length && <p className="muted">Junta las piezas místicas de la semana e invoca a otro espíritu.</p>}
        </div>
        <button className="btn primary wide" autoFocus onClick={close}>Listo</button>
      </div>
    </div>
  )
}

/** Destellos de cada material: los que no están aquí no brillan */
const GLOW: Partial<Record<Tier, number>> = { oro: 3, diamante: 6, platino: 5, leyenda: 6 }
/** Destellos: x, y y tamaño, en % del badge */
const SPARKS = [[13, 30, 12], [86, 24, 14], [50, 9, 11], [18, 80, 13], [82, 74, 11], [60, 38, 9]]

/** Con photo es la foto de alguien, con la cara centrada; con img, el dibujo entero. */
function Medal({ tier, ring, img, photo, mood, label, className, loop = false }: { tier: Tier; ring?: string; img?: string; photo?: string; mood?: Mood; label: string; className: string; loop?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const glows = !!GLOW[tier]
  useEffect(() => { if (glows) return watchGlow(ref.current!, loop) }, [glows, loop])
  return (
    <span ref={ref} className={`medal medal-${tier} ${ring ? '' : 'medal-bare'} ${className}`} role="img" aria-label={label}>
      {photo !== undefined ? <Face photo={photo} tier={tier} mood={mood} /> : <img className="medal-art" src={img} alt="" draggable={false} />}
      {ring && <img className="medal-ring" src={ring} alt="" draggable={false} />}
      {GLOW[tier] && <>
        <span className="medal-holo holo-tint" />
        <span className="medal-holo holo-shine" />
        <span className="medal-sheen" />
        {SPARKS.slice(0, GLOW[tier]).map(([x, y, s], i) => <span key={i} className="medal-spark" style={{ left: `${x}%`, top: `${y}%`, width: `${s}%`, animationDelay: `${i * 0.2}s` }} />)}
      </>}
    </span>
  )
}

/** Para los badges de la semana: inclina en 3D lo que lleva dentro siguiendo el dedo o el ratón; al soltar vuelve a su sitio. */
function Tilt({ children }: { children: ReactNode }) {
  return (
    <div className="tilt" {...tiltEvents}>
      <div className="tilt-in">{children}<span className="tilt-glare" /></div>
    </div>
  )
}

/** El de leyenda flota, con ascuas que suben. */
function Float({ children }: { children: ReactNode }) {
  return (
    <div className="float">
      <span className="float-shadow" />
      <div className="float-in">{children}</div>
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} className="ember" style={{ left: `${8 + ((i * 37) % 84)}%`, animationDelay: `${i * -0.45}s`, animationDuration: `${3.4 + (i % 4) * 0.6}s`, '--dx': `${((i * 29) % 40) - 20}px` } as CSSProperties} />
      ))}
    </div>
  )
}

/** Badge en grande: el de la semana se inclina con el dedo, y el de leyenda flota y es 1,5 veces más grande. */
export function BigBadge({ id }: { id: string }) {
  return badgeInfo(id)?.tier === 'leyenda' ? <Float><Badge id={id} loop /></Float> : <Tilt><Badge id={id} loop /></Tilt>
}

export function BadgeCaption({ id }: { id: string }) {
  const b = badgeInfo(id)
  return b ? (
    <>
      <div className="badge-jp"><Ja text={b.jp} /></div>
      <p className="badge-es"><b>{b.es}</b> · {b.label}</p>
      {spiritOf(id) && <p className="badge-es"><KindTag kind={spiritOf(id)!.kind} /></p>}
    </>
  ) : null
}

/** Ventana que se cierra con Escape y al ir atrás */
function useEscape(onClose: () => void) {
  useBack(true, onClose)
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
}

/** Un espíritu invocado (note dice cuándo), la piedra de la semana o una leyenda por ganar */
interface Item { id: string; note: string; /** Piezas que se tienen */ count?: number; locked?: boolean }

const Lock = () => <Icon name="lock" size={40} />

/** Badge redondo que abre su detalle. */
function Slot({ item: { id, locked }, onOpen, className = '' }: { item: Item; onOpen: (id: string) => void; className?: string }) {
  return locked
    ? <button className={`badge-box ${className}`} onClick={() => onOpen(id)} aria-label="Leyenda de este año, sin conseguir"><Lock /></button>
    : <button className={`badge-box won ${className}`} onClick={() => onOpen(id)}><Badge id={id} /></button>
}

/** Detalle de los badges de la pantalla: se pasa de uno a otro deslizando, con las flechas de abajo o con las del teclado. */
function Carousel({ items, start, onClose }: { items: Item[]; start: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(() => Math.max(0, items.findIndex((i) => i.id === start)))
  const first = useRef(at)
  const close = () => { replayGlow(); onClose() }
  useEscape(close)
  useLayoutEffect(() => { ref.current!.scrollLeft = first.current * ref.current!.clientWidth }, [])
  const go = (step: number) => {
    const el = ref.current!, to = Math.round(el.scrollLeft / el.clientWidth) + step
    el.scrollTo({ left: to * el.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (step) { e.preventDefault(); go(step) }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  return (
    <div className="modal carousel" role="dialog" aria-modal="true" aria-label="Detalle del espíritu">
      <div ref={ref} className="carousel-track" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {items.map((item, i) => (
          <div key={item.id} className="carousel-slide" inert={i !== at} onClick={close}>
            {Math.abs(i - at) < 2 && <BadgeCard item={item} onClose={close} />}
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <div className="carousel-nav">
          <button onClick={() => go(-1)} disabled={at === 0} aria-label="Espíritu anterior">‹</button>
          <span aria-live="polite">{at + 1} / {items.length}</span>
          <button onClick={() => go(1)} disabled={at === items.length - 1} aria-label="Espíritu siguiente">›</button>
        </div>
      )}
    </div>
  )
}

/** Lo único que se sabe del espíritu hasta que sale de la piedra */
const Clue = ({ week }: { week: string }) => <SpiritScroll week={week} title="Pista">{weekTheme(week).clue}</SpiritScroll>
/** Pergamino del espíritu de esa semana: blanco y dorado si es kami; beige, gastado y con el marco rojo si es yokai */
const SpiritScroll = ({ week, title, children }: { week: string; title: string; children: ReactNode }) => (
  <div className={`scroll clue scroll-${weekTheme(week).kind}`}>
    <i className="scroll-mid" aria-hidden /><i className="scroll-top" aria-hidden /><i className="scroll-foot" aria-hidden />
    <div className="scroll-text"><b>{title}</b><p>{children}</p></div>
  </div>
)

function BadgeCard({ item: { id, note, count, locked }, onClose }: { item: Item; onClose: () => void }) {
  return (
    <div className={`modal-card badge-modal badge-modal-${badgeInfo(id)?.tier}`} onClick={(e) => e.stopPropagation()}>
      {count !== undefined ? (
        <>
          <Stone week={id.split('/')[0]} count={count} className="puzzle-big" />
          <p className="badge-es"><b>{count} de {PIECES} piezas místicas</b></p>
          <Clue week={id.split('/')[0]} />
        </>
      ) : locked ? (
        <>
          <span className="badge-box badge-empty"><Lock /></span>
          <p className="badge-es"><b>Leyenda de {id.split('/')[1]}</b></p>
        </>
      ) : (
        <>
          <BigBadge id={id} />
          <BadgeCaption id={id} />
        </>
      )}
      <p className="muted">{note}</p>
      <button className="btn primary wide" onClick={onClose}>Cerrar</button>
    </div>
  )
}

const missing = (count: number) => {
  const left = PIECES - count
  return left === 1 ? '¡Solo te falta una pieza mística! La consigues en tu próximo día de estudio de esta semana.' : `Te faltan ${left} piezas místicas. Cada día que estudias esta semana consigues una.`
}

/** Piedra de la semana o, si ya está completa, su espíritu */
function useThisWeek(): Item {
  const week = weekOf()
  const count = usePieces(week)
  const won = useWeekBadges().find((b) => b.week === week)
  return won ? { id: won.id, note: `Invocado el ${dayName(won.day)}` } : { id: weekBadge(week), count, note: missing(count) }
}

/** La piedra, con cada pieza en su sitio. Al completarla sale el espíritu. */
function WeekPuzzle({ onMore }: { onMore?: () => void }) {
  const item = useThisWeek()
  const [open, setOpen] = useState(false)
  const week = item.id.split('/')[0]
  return (
    <section className="card-section badge-section puzzle-card">
      <h2>{item.count === undefined ? 'El espíritu de la semana' : 'Invoca a tu espíritu'}</h2>
      {item.count !== undefined && <p className="muted stone-lead">Desbloquea las piezas místicas para invocar a tu espíritu.</p>}
      <div className="puzzle-row">
        <button className="puzzle-btn" onClick={() => setOpen(true)}>{item.count === undefined ? <><Badge id={item.id} /><span className="stamp stamp-ok"><span>Obtenido</span></span></> : <Stone week={week} count={item.count} />}</button>
        <div>
          <SpiritScroll week={week} title={item.count === undefined ? weekTheme(week).es : '¿Quién duerme en la piedra?'}>{item.count === undefined ? 'Ya es tuyo. El lunes aparece otra piedra.' : item.note}</SpiritScroll>
        </div>
      </div>
      {onMore && <button className="btn badge-more" onClick={onMore}>Ver espíritus</button>}
      {open && <Carousel items={[item]} start={item.id} onClose={() => setOpen(false)} />}
    </section>
  )
}
export const BadgesModule = ({ onMore }: { onMore: () => void }) => <WeekPuzzle onMore={onMore} />

/** Los marcos de la foto y el puesto que da cada uno */
function Frames() {
  const text = useFrameText()
  const mine = useMyFrame().tier
  const photo = useStore((s) => s.photo)
  return (
    <section className="card-section badge-section">
      <h2>Marcos del ranking</h2>
      <p className="muted">{text}{photo?.startsWith('leyenda/') && ' Ahora no lo ves porque te acompaña una leyenda, que lleva su propio marco.'}</p>
      <div className="frame-grid">
        {FRAMES.map((f) => (
          <div key={f.tier} className={`frame ${f.tier === mine ? 'on' : 'off'}`}>
            <FramedPhoto tier={f.tier} />
            <b>{f.place ? f.tier : 'básico'}</b>
            <small>{f.place ? `puesto ${f.place}` : 'para todos'}</small>
          </div>
        ))}
      </div>
    </section>
  )
}

export function BadgesView({ onBack }: { onBack: () => void }) {
  const done = useDone()
  const gifts = useStore((s) => s.gifts)
  const [open, setOpen] = useState<string | null>(null)
  const year = studyDay().slice(0, 4)
  const weeks: Item[] = useWeekBadges().map((b) => ({ id: b.id, note: `Invocado el ${dayName(b.day)}` })).reverse()
  const legends: Item[] = [
    ...yearLegends(done).reverse().map((id) => ({ id, note: `${yearStreak(done, id.split('/')[1]).n} días seguidos en ${id.split('/')[1]}` })),
    { id: `leyenda/${year}`, locked: true, note: `Se gana con una racha de ${LEGEND_MIN} días seguidos o más dentro del año, y se entrega cuando termina. Tu mejor racha de ${year} es de ${daysText(yearStreak(done, year).n)}. Su marco llevará ${zodiacOf(year).pair}, porque es el ${zodiacOf(year).es}.` },
    ...giftLegends(gifts).map((id) => ({ id, note: 'Un regalo para ti' })),
  ]
  return (
    <div className="page">
      <Header title="Espíritus" jp="せいれい" onBack={onBack} />
      <WeekPuzzle />
      <section className="card-section badge-section">
        <h2>Espíritus invocados{weeks.length > 0 && <span className="badge-count">{weeks.length}</span>}</h2>
        {weeks.length
          ? <div className="badge-grid">{weeks.map((i) => <Slot key={i.id} item={i} onOpen={setOpen} />)}</div>
          : <p className="muted">Aquí irán los espíritus que invoques.</p>}
      </section>
      <Frames />
      <section className="card-section badge-section">
        <h2>Leyendas</h2>
        <p className="muted">Una por cada año con una racha de {LEGEND_MIN} días o más. Se entrega al terminar el año.</p>
        <div className="badge-special">{legends.map((i) => <Slot key={i.id} item={i} onOpen={setOpen} className="is-legend" />)}</div>
      </section>
      {open && <Carousel items={[...weeks, ...legends]} start={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

/* ---------- modales que se abren solas ---------- */
export const Confetti = () => (
  <div className="confetti" aria-hidden>
    {Array.from({ length: 36 }, (_, i) => <i key={i} className={`c${i % 5}`} style={{ left: `${(i * 61) % 100}%`, animationDelay: `${((i * 7) % 36) * -0.12}s`, animationDuration: `${3 + (i % 5) * 0.5}s` }} />)}
  </div>
)

/** Al completar la piedra de la semana: se ilumina y aparece el espíritu */
function Party({ id, onClose }: { id: string; onClose: () => void }) {
  useEscape(onClose)
  const [out, setOut] = useState(false)
  const photo = useStore((s) => s.photo)
  const week = id.split('/')[0], t = weekTheme(week)
  useEffect(() => { if (out) playPrize('badge') }, [out])
  const late = out ? 'invoke-in invoke-late' : 'invoke-wait'
  return (
    <div className="modal party party-diamante">
      <div className="modal-card party-card badge-modal-diamante" role="dialog" aria-modal="true" aria-label="La piedra despierta">
        <div className="party-body">
          {out ? <p className="party-jp invoke-in" lang="ja"><Ja text="はじめまして！" /></p> : <p className="party-jp" lang="ja"><Ja text="ピカーッ…" /></p>}
          <h2>{out ? '¡Has invocado a un espíritu!' : 'La piedra despierta…'}</h2>
          <StoneAwake week={week} onOpen={() => setOut(true)}>{t.art ? <img src={bodyImg(t.art)} alt={t.es} draggable={false} /> : <Badge id={id} />}</StoneAwake>
          <div className={late} aria-hidden={!out}>
            <BadgeCaption id={id} />
            <p className="party-text">{t.promo}</p>
          </div>
        </div>
        {photo !== id && <button className={`btn wide ${late}`} onClick={() => { setPhoto(id); onClose() }}>Que me acompañe</button>}
        <button className={`btn primary wide ${late}`} onClick={onClose}>¡Qué bien!</button>
      </div>
    </div>
  )
}

/** Al activar el regalo de las leyendas */
function GiftParty({ onClose }: { onClose: () => void }) {
  useEscape(onClose)
  useEffect(() => playPrize('leyenda'), [])
  return (
    <div className="modal party party-leyenda">
      <Confetti />
      <div className="modal-card party-card badge-modal-leyenda" role="dialog" aria-modal="true" aria-label="¡Las 12 leyendas son tuyas!">
        <div className="party-body">
          <p className="party-jp" lang="ja"><Ja text="おめでとう！" /></p>
          <h2>¡Las 12 leyendas son tuyas!</h2>
          <div className="gift-grid medal-pop">{giftLegends([LEGENDS_GIFT]).map((id) => <Badge key={id} id={id} />)}</div>
          <p className="party-text">Un regalo solo para ti: la llama legendaria con los 12 animales del zodiaco japonés. Las tienes en «Ver espíritus», en Perfil, y cualquiera puede acompañarte. Las leyendas no pasan hambre.</p>
          <p className="party-text">La leyenda de este año te la puedes ganar tú estudiando.</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={onClose}>¡Qué pasada!</button>
      </div>
    </div>
  )
}

/** Presentación de la piedra de la semana, con una pista de quién hay dentro */
function WeekPromo({ week, onClose, onStart }: { week: string; onClose: () => void; onStart: () => void }) {
  useEscape(onClose)
  const n = usePieces(week)
  return (
    <div className="modal party">
      <div className="modal-card party-card" role="dialog" aria-modal="true" aria-label="La piedra de la semana">
        <div className="party-body">
          <p className="badge-new">La piedra de la semana</p>
          <h2>¿Quién duerme en la piedra?</h2>
          <WholeStone week={week} className="puzzle-big" />
          <Clue week={week} />
          <p className="party-text">Cada día que estudies consigues una pieza mística. <b>Con {PIECES} invocas a tu espíritu.</b>{n > 0 && n < PIECES && <> ¡Ya tienes {n}!</>}</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={onStart}>¡Empezar a estudiar!</button>
        <button className="link promo-later" onClick={onClose}>Ahora no</button>
      </div>
    </div>
  )
}

/** Sincronizando: se espera a lo que venga de los otros dispositivos, pero no más de 8 segundos. */
function useSyncing(wait: boolean) {
  const gist = useSync().busy, account = useAccount()
  // Con cuenta, también mientras aún se está entrando en ella al abrir la app
  const busy = !!gist || account.busy || (!!account.uid && !account.signedIn && navigator.onLine)
  const [late, setLate] = useState(false)
  useEffect(() => {
    if (!wait) return
    const t = setTimeout(() => setLate(true), 8000)
    return () => { clearTimeout(t); setLate(false) }
  }, [wait])
  return busy && !late
}

/** Aviso del rōmaji pendiente: guardado, porque entrar con Google al acabar la prueba de nivel recarga la página */
const ROMAJI_HINT = 'nihongo-aviso-romaji'

/**
 * Al empezar un mes cierra el ranking del anterior. Enseña el puesto y, a los tres primeros, su marco y su omamori (pendingResult); después los premios de los niveles, la felicitación del badge de la semana recién ganado, después el omamori del test, al empezar el año el resumen del anterior y, una vez por semana, la presentación del tema.
 * Antes que nada, el resultado de un duelo o el aviso de que lo han aceptado; lo último, si un rival te reta y, tras varios tests flojos, ánimos y qué tal la dificultad (Daijobu).
 * Cada ventana ocupa toda la pantalla y, al aceptarla, sale la siguiente. paused: durante un test y su resultado. Suma el protector de racha gratis de cada mes y gasta los que hagan falta.
 */
export function BadgeNews({ paused, place, onStart, onTopic, onShop, onStreak, onAccount, onSettings, onKanji, start }: { paused: boolean; /** Sección a la vista: al cambiar se cierra el globo de las perlas */ place: string; onStart: () => void; /** Abre un tema */ onTopic: (id: string) => void; onShop: () => void; onStreak: () => void; onAccount: () => void; onSettings: () => void; onKanji: () => void; start: StartQuiz }) {
  const weeks = useWeekBadges()
  const omamori = useOmamori()
  /** Con una compra abierta se espera: la última pieza también se puede comprar */
  const buying = !!useCart()
  const seen = useStore((s) => s.seen)
  const today = useToday()
  const [open, setOpen] = useState<string | null>(null)
  const gifts = useStore((s) => s.gifts)
  const promo = `semana/${weekOf(today)}`
  const gift = `regalo/${LEGENDS_GIFT}`
  const studied = useStore((s) => s.days)
  const year = lastYear(today)
  const wrapped = `wrapped/${year}`
  const showWrapped = !paused && !seen.includes(wrapped) && hasWrapped(studied, year)
  // A quien estrena la app se le da la bienvenida; la piedra de la semana se le presenta desde el segundo día
  const newcomer = useStore((s) => isNewcomer(s) && !s.seen.includes('bienvenida'))
  const arriving = useSyncing(newcomer && !paused)
  const settled = studied.some((d) => d < today)
  const now = useNow()
  // Pone los duelos al día antes de cerrar el mes: sus puntos cuentan para el ranking
  const [checked, setChecked] = useState(0)
  // Antes de pintar, como al abrir la siguiente: entre una vista y otra no se debe ver la app de detrás
  useLayoutEffect(() => { if (!paused) { refreshDuels(now); setChecked(now) } }, [paused, now])
  const news = useStore(duelNews)
  const challenge = useStore((s) => (challengeNow(s, now) ? 'duelo/reto' : null))
  const weak = useStore((s) => (weakTests(s, now) ? 'daijobu' : null))
  const ended = useStore((s) => monthsToClose(s, today.slice(0, 7)).join())
  const [tried, setTried] = useState('')
  const closing = !paused && !!ended && tried !== ended
  // Con los tests de los otros dispositivos ya contados
  const syncing = useSyncing(showWrapped || closing)
  useEffect(() => {
    if (!closing || syncing) return
    refreshDuels()
    const done = () => setTried(ended)
    const t = setTimeout(done, 8000)
    void closeMonths().catch(() => {}).finally(() => { clearTimeout(t); done() })
    return () => clearTimeout(t)
  }, [closing, syncing, ended])
  // Si no se pudo ver a los demás (sin conexión), se vuelve a intentar al recuperar la red o volver a la app
  useEffect(() => {
    if (!ended || tried !== ended) return
    const retry = () => { if (navigator.onLine !== false && document.visibilityState === 'visible') setTried('') }
    window.addEventListener('online', retry); document.addEventListener('visibilitychange', retry)
    return () => { window.removeEventListener('online', retry); document.removeEventListener('visibilitychange', retry) }
  }, [ended, tried])
  const friend = useStore((s) => newFriends(s).length > 0)
  const result = useStore((s) => pendingResult(s, today.slice(0, 7)))
  // A quien ya tenía cuenta, o había pedido no salir, se le avisa de que sale en el ranking, con lo de sus otros dispositivos ya cargado
  const account = useAccount()
  const unaware = useStore((s) => !inRanking(s)) && !!account.lastSync && account.signedIn && !paused
  const entering = useSyncing(unaware)
  // Los de antes de la semana pasada no se celebran: vienen de otro dispositivo o de una copia de seguridad.
  // El omamori del Test JLPT, la pieza del día y los premios de nivel van los primeros: la pieza puede completar la piedra.
  const next = closing || checked !== now || (newcomer && arriving) ? null : (newcomer ? 'bienvenida' : heldWelcome() ? 'invitado' : null)
    ?? news
    ?? (omamori?.month ? 'omamori' : null)
    ?? result
    ?? (omamori?.jlpt || omamori?.level || omamori?.piece ? 'omamori' : null)
    ?? weeks.find((b) => b.week >= addDays(weekOf(today), -7) && !seen.includes(b.id))?.id
    ?? (gifts.includes(LEGENDS_GIFT) && !seen.includes(gift) ? gift : null)
    ?? (friend ? 'amigo' : null)
    ?? (omamori ? 'omamori' : null)
    ?? (showWrapped ? (syncing ? null : wrapped) : null)
    ?? (!showWrapped && unaware && !entering ? RANKING_NOTICE : null)
    ?? (!showWrapped && settled && !seen.includes(promo) ? promo : null)
    ?? (showWrapped ? null : challenge)
    ?? (showWrapped ? null : weak) // la última: su aviso de gracias no puede quedar tapado por otra ventana
  // Lo abierto no se cierra solo, aunque una sincronización diga que ya se vio en otro dispositivo.
  useLayoutEffect(() => {
    if (open || buying || paused || !next) return
    // El del ranking se sortea ahora: al darse, la ventana del omamori pasa a ser la siguiente
    if (next.startsWith('omamori/')) giveMonthOmamori(next.split('/')[1])
    else setOpen(next)
  }, [open, buying, paused, next])
  // Los protectores se gastan solos, con los días de los otros dispositivos ya contados. El aviso espera a que no quede ninguna ventana.
  const days = useStore((s) => s.days), pearls = useStore((s) => s.pearls)
  const [shield, setShield] = useState<ReturnType<typeof protectStreak>>(null)
  const loading = useSyncing(!paused)
  useEffect(() => { if (!paused && !loading && !buying) { giveMonthProtector(); startCare(); const r = protectStreak(); if (r) setShield(r) } }, [paused, loading, buying, today, days, pearls])
  /** Al acabar la bienvenida: si el rōmaji se ha quedado activado, para decir dónde se cambia cuando no quede ninguna ventana */
  const [romajiHint, setHint] = useState<boolean | null>(() => { const v = localStorage.getItem(ROMAJI_HINT); return v ? v === '1' : null })
  const setRomajiHint = (v: boolean | null) => { setHint(v); try { if (v === null) localStorage.removeItem(ROMAJI_HINT); else localStorage.setItem(ROMAJI_HINT, v ? '1' : '0') } catch { /* solo se pierde si se recarga */ } }
  /** Al acabar la bienvenida, un globo dice dónde están las perlas cuando no quede ninguna ventana. Los avisos esperan a que se cierre. */
  const [tip, setTip] = useState(pearlTipWaits)
  const calm = !open && !buying && !paused && !next
  const hinting = romajiHint !== null && calm && !tip
  useEffect(() => {
    if (!hinting) return
    const t = setTimeout(() => {
      showSnack({ text: romajiHint ? <><b>Verás el japonés también en rōmaji.</b> Puedes quitarlo en los ajustes de Perfil.</> : <><b>¿Quieres ver el japonés también en rōmaji?</b> Actívalo en los ajustes de Perfil.</>, action: 'Ir a ajustes', whole: true, ms: 12000, onAction: onSettings })
      setRomajiHint(null)
    }, 700)
    return () => clearTimeout(t)
  }, [hinting])
  const quiet = !!shield && calm && !tip
  useEffect(() => {
    if (!quiet || !shield) return
    const one = shield.used === 1
    const t = setTimeout(() => {
      showSnack({ text: <><b>{one ? 'Un protector ha salvado tu racha.' : `${shield.used} protectores han salvado tu racha.`}</b> Sigues con {shield.streak} días.</>, action: 'Ver', whole: true, ms: 10000, onAction: onStreak })
      setShield(null)
    }, 700)
    return () => clearTimeout(t)
  }, [quiet, shield])
  if (!open) return tip ? <PearlTip calm={calm} loading={loading} place={place} onDone={() => setTip(false)} /> : null
  if (open === 'omamori') return <OmamoriModal onClose={() => setOpen(null)} onShop={() => { setOpen(null); onShop() }} onTopic={onTopic} />
  if (open === 'daijobu') return <Daijobu onClose={() => setOpen(null)} />
  if (open === 'invitado') return <WelcomePearls onClose={() => setOpen(null)} />
  if (open === 'amigo') return <FriendModal onClose={() => setOpen(null)} />
  const close = () => { markSeen(open); setOpen(null) }
  if (open === 'bienvenida') return <Welcome start={start} onClose={close} onLevel={(zero) => { levelWelcome(zero); setTip(askPearlTip()); setShowRomaji(zero); setRomajiHint(zero) }} onAccount={onAccount} onKanji={onKanji} />
  if (open === RANKING_NOTICE) return <RankingNotice onClose={close} />
  const [kind, week] = open.split('/')
  if (kind === 'puesto') return <MonthResult key={open} month={week} onClose={close} />
  if (kind === 'marco') return <FrameWon key={open} month={week} onClose={close} />
  if (kind === 'duelo') return <DuelModal key={open} news={open} onClose={() => { if (week !== 'reto') markSeen(open); setOpen(null) }} start={start} />
  if (kind === 'wrapped') return <Wrapped year={week} onClose={close} />
  if (kind === 'regalo') return <GiftParty onClose={close} />
  return kind === 'semana'
    ? <WeekPromo week={week} onClose={close} onStart={() => { close(); onStart() }} />
    : <Party key={open} id={open} onClose={close} />
}
