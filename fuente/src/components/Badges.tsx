import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { photoImg } from '../lib/appIcon'
import { Ja } from '../lib/furigana'
import {
  addDays, badgeInfo, dayName, FRAMES, frameFor, giftLegends, LEGEND_MIN, nextFrame, PIECES, weekBadge, weekName, weekOf, weekTheme, yearDays, yearLegends, zodiacOf, type Tier,
} from '../lib/badges'
import { LEGENDS_GIFT } from '../lib/gifts'
import { replayGlow, watchGlow } from '../lib/glow'
import { boughtAvatars, useCart, useDone, useOmamori, usePieces, useWeekBadges } from '../lib/pearls'
import { SHOP_AVATARS } from '../data/shop'
import { useSync } from '../lib/sync'
import { hasWrapped, lastYear } from '../lib/year'
import { OmamoriModal } from './Omamori'
import { Wrapped } from './Wrapped'
import { Puzzle } from './Puzzle'
import { markSeen, setPhoto, streakDays, studyDay, useStore } from '../lib/store'
import { Header, Icon } from './ui'

/** Dibujo de un badge; la leyenda, con su marco. El id dice qué badge es: ver lib/badges.ts. Con loop, el brillo se repite. */
export function Badge({ id, className = '', loop }: { id: string; className?: string; loop?: boolean }) {
  const b = badgeInfo(id)
  return b ? <Medal tier={b.tier} ring={b.ring} img={b.img} label={`${b.es}, ${b.label}`} className={className} loop={loop} /> : null
}

function useStreak() {
  const { days, saved } = useDone()
  return streakDays(days, saved)
}

/** Imagen de perfil: el pájaro, un badge o un avatar, con el marco que toca por la racha. Una leyenda lleva siempre el suyo. */
export function Avatar() {
  const photo = useStore((s) => s.photo)
  const own = photo?.startsWith('leyenda/') ? badgeInfo(photo) : undefined
  const { tier, ring } = own ?? frameFor(useStreak())
  return <Medal tier={tier} ring={ring} img={photoImg(photo)} label={`Imagen de perfil, marco de ${tier}`} className="avatar" />
}

const daysText = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`
function frameText(streak: number) {
  const next = nextFrame(streak)
  return `Marco de ${frameFor(streak).tier}: llevas ${daysText(streak)} de racha.${next ? ` A los ${next.from} pasa a ${next.tier}.` : ' ¡Es el mejor que hay!'}`
}

/** Nombre de una foto: un badge o un avatar exclusivo de la tienda */
export function photoName(id: string) {
  const b = badgeInfo(id)
  return b ? `${b.es}, ${b.label}` : SHOP_AVATARS.find((a) => id === `tienda/${a.id}`)?.es ?? 'Avatar'
}

/** Elegir la foto: el pájaro o el dibujo de cualquier badge ganado. */
export function PhotoModal({ onClose }: { onClose: () => void }) {
  const days = useStore((s) => s.days)
  const weeks = useWeekBadges()
  const streak = useStreak()
  const pearls = useStore((s) => s.pearls)
  const photo = useStore((s) => s.photo) || ''
  const gifts = useStore((s) => s.gifts)
  useEscape(onClose)
  const option = (id: string, label: string) => (
    <button key={id} className="photo-opt" aria-pressed={photo === id} aria-label={label} onClick={() => setPhoto(id)}>
      {id.startsWith('leyenda/') ? <Badge id={id} /> : <img src={photoImg(id)} alt="" loading="lazy" draggable={false} />}
    </button>
  )
  const won = [
    { title: 'Badges', ids: weeks.map((b) => b.id).reverse() },
    { title: 'Leyendas', ids: [...yearLegends(days).reverse(), ...giftLegends(gifts)] },
    { title: 'De la tienda', ids: boughtAvatars(pearls) },
  ]
  // La foto puesta sigue disponible aunque sea de un badge que ya no se gana. Se fija al abrir, para poder volver a ella.
  const [first] = useState(photo)
  const kept = first && !won.some((g) => g.ids.includes(first)) ? [{ title: 'La que llevabas', ids: [first] }] : []
  const groups = [...kept, ...won].filter((g) => g.ids.length)
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-card photo-modal" role="dialog" aria-modal="true" aria-label="Foto de perfil" onClick={(e) => e.stopPropagation()}>
        <Avatar />
        <p className="muted photo-frame">{frameText(streak)}</p>
        <div className="photo-list">
          <div className="photo-grid">{option('', 'Pajarito')}</div>
          {groups.map((g) => (
            <section key={g.title}>
              <h3>{g.title}</h3>
              <div className="photo-grid">{g.ids.map((id) => option(id, photoName(id)))}</div>
            </section>
          ))}
          {!groups.length && <p className="muted">Completa el puzzle de la semana y podrás poner su badge aquí de foto.</p>}
        </div>
        <button className="btn primary wide" autoFocus onClick={onClose}>Listo</button>
      </div>
    </div>
  )
}

/** Destellos de cada material: los que no están aquí no brillan */
const GLOW: Partial<Record<Tier, number>> = { oro: 3, diamante: 6, platino: 5, leyenda: 6 }
/** Destellos: x, y y tamaño, en % del badge */
const SPARKS = [[13, 30, 12], [86, 24, 14], [50, 9, 11], [18, 80, 13], [82, 74, 11], [60, 38, 9]]

function Medal({ tier, ring, img, label, className, loop = false }: { tier: Tier; ring?: string; img: string; label: string; className: string; loop?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const glows = !!GLOW[tier]
  useEffect(() => { if (glows) return watchGlow(ref.current!, loop) }, [glows, loop])
  return (
    <span ref={ref} className={`medal medal-${tier} ${ring ? '' : 'medal-bare'} ${className}`} role="img" aria-label={label}>
      <img className="medal-art" src={img} alt="" draggable={false} />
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
  const ref = useRef<HTMLDivElement>(null)
  const set = (x: number, y: number) => {
    ref.current?.style.setProperty('--tx', x.toFixed(3))
    ref.current?.style.setProperty('--ty', y.toFixed(3))
  }
  const move = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    const lim = (v: number) => Math.max(-1, Math.min(1, v))
    ref.current!.classList.add('tilting')
    set(lim((e.clientX - r.left) / r.width * 2 - 1), lim((e.clientY - r.top) / r.height * 2 - 1))
  }
  const end = () => { ref.current?.classList.remove('tilting'); set(0, 0) }
  return (
    <div ref={ref} className="tilt" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }} onPointerMove={move}
      onPointerUp={(e) => e.pointerType !== 'mouse' && end()} onPointerCancel={end} onPointerLeave={end}>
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
    </>
  ) : null
}

function useEscape(onClose: () => void) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
}

/** Un badge ganado (note dice cuándo), el puzzle de la semana o una leyenda por ganar */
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
    <div className="modal carousel" role="dialog" aria-modal="true" aria-label="Detalle del badge">
      <div ref={ref} className="carousel-track" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {items.map((item, i) => (
          <div key={item.id} className="carousel-slide" inert={i !== at} onClick={close}>
            {Math.abs(i - at) < 2 && <BadgeCard item={item} onClose={close} />}
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <div className="carousel-nav">
          <button onClick={() => go(-1)} disabled={at === 0} aria-label="Badge anterior">‹</button>
          <span aria-live="polite">{at + 1} / {items.length}</span>
          <button onClick={() => go(1)} disabled={at === items.length - 1} aria-label="Badge siguiente">›</button>
        </div>
      )}
    </div>
  )
}

function BadgeCard({ item: { id, note, count, locked }, onClose }: { item: Item; onClose: () => void }) {
  return (
    <div className={`modal-card badge-modal badge-modal-${badgeInfo(id)?.tier}`} onClick={(e) => e.stopPropagation()}>
      {count !== undefined ? (
        <>
          <Puzzle week={id.split('/')[0]} count={count} className="puzzle-big" />
          <p className="badge-es"><b>{count} de {PIECES} piezas</b></p>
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
  return left === 1 ? '¡Solo te falta una pieza! La consigues en tu próximo día de estudio de esta semana.' : `Te faltan ${left} piezas. Cada día que estudias esta semana consigues una.`
}

/** Puzzle de la semana o, si ya está completo, su badge */
function useThisWeek(): Item {
  const week = weekOf()
  const count = usePieces(week)
  const won = useWeekBadges().find((b) => b.week === week)
  return won ? { id: won.id, note: `Puzzle completado el ${dayName(won.day)}` } : { id: weekBadge(week), count, note: missing(count) }
}

/** Puzzle montado, con cada pieza en su sitio. Al completarlo se convierte en el badge. */
function WeekPuzzle({ onMore }: { onMore?: () => void }) {
  const item = useThisWeek()
  const [open, setOpen] = useState(false)
  const week = item.id.split('/')[0]
  const n = item.count ?? PIECES
  return (
    <section className="card-section badge-section">
      <h2>Puzzle de la semana<span className="badge-count">{n}/{PIECES}</span></h2>
      <div className="puzzle-row">
        <button className="puzzle-btn" onClick={() => setOpen(true)}>{item.count === undefined ? <Badge id={item.id} /> : <Puzzle week={week} count={n} />}</button>
        <div>
          <p className="puzzle-title">{item.count === undefined ? '¡Puzzle completo!' : weekTheme(week).es}</p>
          <p className="muted">{item.count === undefined ? 'El badge ya es tuyo. El lunes empieza otro puzzle y, mientras tanto, tus omamori traen 50 perlas.' : `${item.note} Al completarlo ganas el badge.`}</p>
        </div>
      </div>
      {onMore && <button className="btn badge-more" onClick={onMore}>Ver mis badges</button>}
      {open && <Carousel items={[item]} start={item.id} onClose={() => setOpen(false)} />}
    </section>
  )
}
export const BadgesModule = ({ onMore }: { onMore: () => void }) => <WeekPuzzle onMore={onMore} />

/** Los marcos de la foto, con los que ya se alcanzan por la racha */
function Frames() {
  const streak = useStreak()
  const photo = useStore((s) => s.photo)
  const mine = frameFor(streak).tier
  return (
    <section className="card-section badge-section">
      <h2>Marcos de racha</h2>
      <p className="muted">{frameText(streak)} Si pierdes la racha, vuelves a empezar en madera.{photo?.startsWith('leyenda/') && ' Ahora no lo ves porque tu foto es una leyenda, que lleva su propio marco.'}</p>
      <div className="frame-grid">
        {FRAMES.map((f, i) => (
          <div key={f.tier} className={`frame ${f.from > streak ? 'off' : ''} ${f.tier === mine ? 'on' : ''}`}>
            <Medal tier={f.tier} ring={f.ring} img={photoImg(photo?.startsWith('leyenda/') ? '' : photo)} label={`Marco de ${f.tier}`} className="" />
            <b>{f.tier}</b>
            <small>{FRAMES[i + 1] ? `${f.from} a ${FRAMES[i + 1].from - 1} días` : `desde ${f.from} días`}</small>
          </div>
        ))}
      </div>
    </section>
  )
}

export function BadgesView({ onBack }: { onBack: () => void }) {
  const days = useStore((s) => s.days)
  const gifts = useStore((s) => s.gifts)
  const [open, setOpen] = useState<string | null>(null)
  const year = studyDay().slice(0, 4)
  const weeks: Item[] = useWeekBadges().map((b) => ({ id: b.id, note: `Puzzle completado el ${dayName(b.day)}` })).reverse()
  const legends: Item[] = [
    ...yearLegends(days).reverse().map((id) => ({ id, note: `${yearDays(days, id.split('/')[1])} días de estudio en ${id.split('/')[1]}` })),
    { id: `leyenda/${year}`, locked: true, note: `Se gana estudiando ${LEGEND_MIN} días o más en el año, y se entrega cuando termina. En ${year} llevas ${yearDays(days, year)}. Su marco llevará ${zodiacOf(year).pair}, porque es el ${zodiacOf(year).es}.` },
    ...giftLegends(gifts).map((id) => ({ id, note: 'Un regalo para ti' })),
  ]
  return (
    <div className="page">
      <Header title="Badges" jp="バッジ" onBack={onBack} />
      <WeekPuzzle />
      <section className="card-section badge-section">
        <h2>Badges de semana{weeks.length > 0 && <span className="badge-count">{weeks.length}</span>}</h2>
        {weeks.length
          ? <div className="badge-grid">{weeks.map((i) => <Slot key={i.id} item={i} onOpen={setOpen} />)}</div>
          : <p className="muted">Aquí irán los badges de los puzzles que completes.</p>}
      </section>
      <Frames />
      <section className="card-section badge-section">
        <h2>Leyendas</h2>
        <p className="muted">Una por cada año con {LEGEND_MIN} días de estudio o más. Se entrega al terminar el año.</p>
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

/** Al completar el puzzle de la semana */
function Party({ id, onClose }: { id: string; onClose: () => void }) {
  useEscape(onClose)
  return (
    <div className="modal party party-diamante">
      <Confetti />
      <div className="modal-card party-card badge-modal-diamante" role="dialog" aria-modal="true" aria-label="¡Puzzle completo!">
        <div className="party-body">
          <p className="party-jp" lang="ja">おめでとう！</p>
          <h2>¡Puzzle completo!</h2>
          <div className="medal-pop"><BigBadge id={id} /></div>
          <BadgeCaption id={id} />
          <p className="party-text">¡Has encajado las {PIECES} piezas y el badge de la semana es todo tuyo! Eso no es suerte: es constancia, y se nota. Muévelo con el dedo y mira cómo brilla. También puedes ponerlo de foto de perfil.</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={onClose}>¡Qué bien!</button>
      </div>
    </div>
  )
}

/** Al activar el regalo de las leyendas */
function GiftParty({ onClose }: { onClose: () => void }) {
  useEscape(onClose)
  return (
    <div className="modal party party-leyenda">
      <Confetti />
      <div className="modal-card party-card badge-modal-leyenda" role="dialog" aria-modal="true" aria-label="¡Las 12 leyendas son tuyas!">
        <div className="party-body">
          <p className="party-jp" lang="ja">おめでとう！</p>
          <h2>¡Las 12 leyendas son tuyas!</h2>
          <div className="gift-grid medal-pop">{giftLegends([LEGENDS_GIFT]).map((id) => <Badge key={id} id={id} />)}</div>
          <p className="party-text">Un regalo solo para ti: la llama legendaria con los 12 animales del zodiaco japonés. Las tienes en «Ver más», dentro de tus badges, y puedes poner cualquiera como foto de perfil.</p>
          <p className="party-text">La leyenda de este año te la puedes ganar tú estudiando.</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={onClose}>¡Qué pasada!</button>
      </div>
    </div>
  )
}

/** Presentación del tema de la semana */
function WeekPromo({ week, onClose, onStart }: { week: string; onClose: () => void; onStart: () => void }) {
  useEscape(onClose)
  const n = usePieces(week)
  const t = weekTheme(week)
  return (
    <div className="modal">
      <div className="modal-card party-card" role="dialog" aria-modal="true" aria-label={`Puzzle de la semana: ${t.es}`}>
        <div className="party-body">
          <p className="badge-new">Puzzle de la semana</p>
          <h2><span className="promo-jp"><Ja text={t.jp} /></span>{t.es}</h2>
          <Badge id={weekBadge(week)} className="medal-promo" />
          <p className="party-text">{t.promo}</p>
          <p className="party-text">Cada día que estudies consigues una pieza de esta ilustración. <b>Con {PIECES} completas el puzzle</b> y te llevas el badge.{n > 0 && n < PIECES && <> ¡Ya tienes {n}!</>}</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={onStart}>¡Empezar a estudiar!</button>
        <button className="link promo-later" onClick={onClose}>Ahora no</button>
      </div>
    </div>
  )
}

/** Día de estudio actual; se actualiza al volver a la app y si cambia con ella abierta. */
export function useToday() {
  const [today, setToday] = useState(() => studyDay())
  useEffect(() => {
    const f = () => setToday(studyDay())
    const t = setInterval(f, 60000)
    document.addEventListener('visibilitychange', f)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', f) }
  }, [])
  return today
}

/** Sincronizando: el resumen del año espera a los días de los otros dispositivos, pero no más de 8 segundos. */
function useSyncing(wait: boolean) {
  const busy = !!useSync().busy
  const [late, setLate] = useState(false)
  useEffect(() => {
    if (!wait) return
    const t = setTimeout(() => setLate(true), 8000)
    return () => { clearTimeout(t); setLate(false) }
  }, [wait])
  return busy && !late
}

/**
 * Abre la felicitación del badge de la semana recién ganado, después el omamori del test, al empezar el año el resumen del anterior y, una vez por semana, la presentación del tema.
 * when: «no» durante un test, «premios» en su pantalla final y «todo» en el resto de la app.
 */
export function BadgeNews({ when, onStart, onShop }: { when: 'no' | 'premios' | 'todo'; onStart: () => void; onShop: () => void }) {
  const weeks = useWeekBadges()
  const omamori = useOmamori()
  /** Con una compra abierta se espera: la última pieza del puzzle también se puede comprar */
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
  const showWrapped = when === 'todo' && !seen.includes(wrapped) && hasWrapped(studied, year)
  const syncing = useSyncing(showWrapped)
  // Los de antes de la semana pasada no se celebran: vienen de otro dispositivo o de una copia de seguridad.
  const next = weeks.find((b) => b.week >= addDays(weekOf(today), -7) && !seen.includes(b.id))?.id
    ?? (gifts.includes(LEGENDS_GIFT) && !seen.includes(gift) ? gift : null)
    ?? (omamori ? 'omamori' : null)
    ?? (showWrapped ? (syncing ? null : wrapped) : null)
    ?? (when === 'todo' && !showWrapped && !seen.includes(promo) ? promo : null)
  // Lo abierto no se cierra solo, aunque una sincronización diga que ya se vio en otro dispositivo.
  useEffect(() => { if (!open && !buying && when !== 'no' && next) setOpen(next) }, [open, buying, when, next])
  if (!open) return null
  if (open === 'omamori') return <OmamoriModal onClose={() => setOpen(null)} onShop={() => { setOpen(null); onShop() }} />
  const close = () => { markSeen(open); setOpen(null) }
  const [kind, week] = open.split('/')
  if (kind === 'wrapped') return <Wrapped year={week} onClose={close} />
  if (kind === 'regalo') return <GiftParty onClose={close} />
  return kind === 'semana'
    ? <WeekPromo week={week} onClose={close} onStart={() => { close(); onStart() }} />
    : <Party key={open} id={open} onClose={close} />
}
