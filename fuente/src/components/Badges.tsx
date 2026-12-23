import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { photoImg } from '../lib/appIcon'
import { Ja } from '../lib/furigana'
import {
  addDays, awards, badgeInfo, badgeWeeks, bestBadge, dayName, daysInMonth, DIAMOND, giftLegends, LEGEND_DAYS, legacyBadges, monthDays, monthName, monthOf,
  weekCount, weekDays, weekName, weekOf, weekTheme, zodiacOf, type Tier,
} from '../lib/badges'
import { LEGENDS_GIFT } from '../lib/gifts'
import { replayGlow, watchGlow } from '../lib/glow'
import { boughtAvatars, useDone, useOmamori, type Done } from '../lib/pearls'
import { SHOP_AVATARS } from '../data/shop'
import { useSync } from '../lib/sync'
import { hasWrapped, lastYear } from '../lib/year'
import { OmamoriModal } from './Omamori'
import { Wrapped } from './Wrapped'
import { markSeen, setPhoto, streakDays, studyDay, useStore } from '../lib/store'
import { Header, Icon } from './ui'

/** Dibujo con su marco. El id dice qué badge es: ver lib/badges.ts. Con loop, el brillo se repite. */
export function Badge({ id, className = '', loop }: { id: string; className?: string; loop?: boolean }) {
  const b = badgeInfo(id)
  return b ? <Medal tier={b.tier} ring={b.ring} img={b.img} label={`${b.es}, ${b.label}, ${b.tier}`} className={className} loop={loop} /> : null
}

/** Imagen de perfil: el pájaro o un badge ganado, con el marco del mejor badge del mes. Una leyenda lleva siempre su propio marco. */
export function Avatar() {
  const { days, saved } = useDone()
  const photo = useStore((s) => s.photo)
  const { tier, ring } = badgeInfo(photo?.startsWith('leyenda/') ? photo : bestBadge(days, saved))!
  return <Medal tier={tier} ring={ring} img={photoImg(photo)} label={`Imagen de perfil, marco de ${tier}`} className="avatar" />
}

/** Nombre de una foto: un badge o un avatar exclusivo de la tienda */
export function photoName(id: string) {
  const b = badgeInfo(id)
  return b ? `${b.es}, ${b.label}` : SHOP_AVATARS.find((a) => id === `tienda/${a.id}`)?.es ?? 'Avatar'
}

/** Elegir la foto: el pájaro o el dibujo de cualquier badge ganado. */
export function PhotoModal({ onClose }: { onClose: () => void }) {
  const studied = useStore((s) => s.days)
  const { days, saved } = useDone()
  const pearls = useStore((s) => s.pearls)
  const photo = useStore((s) => s.photo) || ''
  const gifts = useStore((s) => s.gifts)
  useEscape(onClose)
  const option = (id: string, label: string) => (
    <button key={id} className="photo-opt" aria-pressed={photo === id} aria-label={label} onClick={() => setPhoto(id)}>
      {id.startsWith('leyenda/') ? <Badge id={id} /> : <img src={photoImg(id)} alt="" loading="lazy" draggable={false} />}
    </button>
  )
  const groups = [
    { title: 'Especiales', ids: awards(days, saved).filter((a) => a.tier !== 'diamante').map((a) => a.id).reverse().concat(giftLegends(gifts)) },
    ...badgeWeeks(days).map((w) => ({ title: weekName(w), ids: Array.from({ length: weekCount(days, w) }, (_, i) => `${w}/${i + 1}`) })),
    { title: 'Primeros badges', ids: legacyBadges(studied).map((b) => b.id) },
    { title: 'De la tienda', ids: boughtAvatars(pearls) },
  ].filter((g) => g.ids.length)
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-card photo-modal" role="dialog" aria-modal="true" aria-label="Foto de perfil" onClick={(e) => e.stopPropagation()}>
        <Avatar />
        <div className="photo-list">
          <div className="photo-grid">{option('', 'Pajarito')}</div>
          {groups.map((g) => (
            <section key={g.title}>
              <h3>{g.title}</h3>
              <div className="photo-grid">{g.ids.map((id) => option(id, photoName(id)))}</div>
            </section>
          ))}
          {!groups.length && <p className="muted">Cada día que estudias ganas un badge, y podrás ponerlo aquí de foto.</p>}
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

function Medal({ tier, ring, img, label, className, loop = false }: { tier: Tier; ring: string; img: string; label: string; className: string; loop?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const glows = !!GLOW[tier]
  useEffect(() => { if (glows) return watchGlow(ref.current!, loop) }, [glows, loop])
  return (
    <span ref={ref} className={`medal medal-${tier} ${className}`} role="img" aria-label={label}>
      <img className="medal-art" src={img} alt="" draggable={false} />
      <img className="medal-ring" src={ring} alt="" draggable={false} />
      {GLOW[tier] && <>
        <span className="medal-holo holo-tint" />
        <span className="medal-holo holo-shine" />
        <span className="medal-sheen" />
        {SPARKS.slice(0, GLOW[tier]).map(([x, y, s], i) => <span key={i} className="medal-spark" style={{ left: `${x}%`, top: `${y}%`, width: `${s}%`, animationDelay: `${i * 0.2}s` }} />)}
      </>}
    </span>
  )
}

/** Solo para el diamante: inclina en 3D lo que lleva dentro siguiendo el dedo o el ratón; al soltar vuelve a su sitio. */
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

/** Badge en grande: el diamante se inclina con el dedo, el de leyenda flota y es 1,5 veces más grande, y los demás están quietos. */
export function BigBadge({ id }: { id: string }) {
  const tier = badgeInfo(id)?.tier
  if (tier === 'diamante') return <Tilt><Badge id={id} loop /></Tilt>
  if (tier === 'leyenda') return <Float><Badge id={id} loop /></Float>
  return <Badge id={id} className="medal-big" loop />
}

export function BadgeCaption({ id, onMore }: { id: string; onMore?: () => void }) {
  const b = badgeInfo(id)
  return b ? (
    <>
      <div className="badge-jp"><Ja text={b.jp} /></div>
      <p className="badge-es"><b>{b.es}</b> · {b.label} · {b.tier}{onMore && <> <button className="link badge-link" onClick={onMore}>Ver más</button></>}</p>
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

/** Un hueco: day es cuándo se ganó; gift, si es un regalo. Sin ninguno de los dos, mark y hint dicen lo que falta. */
interface Item { id: string; day?: string; gift?: boolean; /** Comprado con perlas: el día que cubre no se estudió */ bought?: boolean; mark?: ReactNode; hint?: string }

/** Hueco redondo: el badge si está ganado, o lo que falta si no. Al tocarlo se abre su detalle. */
function Slot({ item: { id, day, gift, mark }, onOpen, className = '' }: { item: Item; onOpen: (id: string) => void; className?: string }) {
  return day || gift
    ? <button className={`badge-box won ${className}`} onClick={() => onOpen(id)}><Badge id={id} /></button>
    : <button className={`badge-box ${className}`} onClick={() => onOpen(id)} aria-label={`Badge de ${badgeInfo(id)?.tier}, sin conseguir`}>{mark}</button>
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

function BadgeCard({ item: { id, day, gift, bought, mark, hint }, onClose }: { item: Item; onClose: () => void }) {
  const tier = badgeInfo(id)?.tier
  return (
    <div className={`modal-card badge-modal badge-modal-${tier}`} onClick={(e) => e.stopPropagation()}>
      {day || gift ? (
        <>
          <BigBadge id={id} />
          <BadgeCaption id={id} />
          <p className="muted">{day ? (bought ? `Comprado con perlas: cubre el ${dayName(day)}` : `Conseguido el ${dayName(day)}`) : 'Un regalo para ti'}</p>
        </>
      ) : (
        <>
          <span className="badge-box badge-empty">{mark}</span>
          <p className="badge-es"><b>Badge de {tier}</b></p>
          <p className="muted">{hint}</p>
        </>
      )}
      <button className="btn primary wide" onClick={onClose}>Cerrar</button>
    </div>
  )
}

/** ¿Se ha saltado ya algún día entre el primero y ayer? */
function missed(days: string[], first: string, today = studyDay()) {
  for (let d = first; d < today; d = addDays(d, 1)) if (!days.includes(d)) return true
  return false
}

function weekItems(days: string[], week: string, studied: string[]): Item[] {
  const earned = weekDays(days, week)
  const now = week === weekOf()
  const hint = (n: number) => {
    if (n === DIAMOND) {
      return !now ? 'Se gana estudiando los 7 días de la semana.'
        : missed(days, week) ? 'Se gana estudiando los 7 días de la semana. Esta ya no puede ser perfecta, pero el lunes empieza otra.'
        : `Se gana estudiando los 7 días de la semana. Llevas ${earned.length}: ¡no falles ni uno!`
    }
    const left = n - earned.length
    return !now ? 'Este se quedó sin conseguir.' : left === 1 ? 'Es el siguiente: lo ganas en tu próximo día de estudio de la semana.' : `Te faltan ${left} días de estudio esta semana para ganarlo.`
  }
  return Array.from({ length: DIAMOND }, (_, i) => i + 1)
    .map((n) => ({ id: `${week}/${n}`, day: n === DIAMOND ? (earned.length === 7 ? earned[6] : undefined) : earned[n - 1], mark: n, hint: hint(n) }))
    .map((i) => ({ ...i, bought: !!i.day && !i.id.endsWith(`/${DIAMOND}`) && !studied.includes(i.day) }))
}

function WeekSection({ week, items, onOpen, onMore }: { week: string; items: Item[]; onOpen: (id: string) => void; onMore?: () => void }) {
  const n = weekCount(useDone().days, week)
  const { es } = weekTheme(week)
  return (
    <section className="card-section badge-section">
      <h2>{onMore ? 'Badges de la semana' : weekName(week)}<span className="badge-count">{n}/{DIAMOND}</span></h2>
      <p className="muted">{es}{onMore && '. Cada día que estudias ganas uno y, con los 7 días, el de diamante.'}</p>
      <div className="badge-grid">{items.map((i) => <Slot key={i.id} item={i} onOpen={onOpen} />)}</div>
      {onMore && <button className="btn badge-more" onClick={onMore}>Ver más</button>}
    </section>
  )
}

export function BadgesModule({ onMore }: { onMore: () => void }) {
  const studied = useStore((s) => s.days)
  const { days } = useDone()
  const [open, setOpen] = useState<string | null>(null)
  const week = weekOf()
  const items = weekItems(days, week, studied)
  return (
    <>
      <WeekSection week={week} items={items} onOpen={setOpen} onMore={onMore} />
      {open && <Carousel items={items} start={open} onClose={() => setOpen(null)} />}
    </>
  )
}

/** Leyenda y platinos: los ganados y los que están en juego. */
function specialItems({ days, saved }: Done, gifts: string[]): Item[] {
  const won = awards(days, saved)
  const plats = won.filter((a) => a.tier === 'platino').reverse()
  const month = monthOf()
  const lock = <Icon name="lock" size={40} />
  // La próxima leyenda, si no se falla ningún día
  const run = streakDays(days, saved) % LEGEND_DAYS
  const today = studyDay()
  const goal = addDays(days.includes(today) ? today : addDays(today, -1), LEGEND_DAYS - run)
  return [
    ...won.filter((a) => a.tier === 'leyenda').reverse().map(({ id, day }) => ({ id, day })),
    { id: `leyenda/${goal}`, mark: lock, hint: `Se gana cada ${LEGEND_DAYS} días seguidos de estudio. Llevas ${run}. Si no fallas, la completas en ${goal.slice(0, 4)}, ${zodiacOf(goal).es}, y su marco llevará ${zodiacOf(goal).pair}.` },
    ...giftLegends(gifts).map((id) => ({ id, gift: true })),
    ...(plats.some((a) => a.id.endsWith(month)) ? [] : [{
      id: `platino/${month}`, mark: lock, hint: missed(days, month + '-01')
        ? `Se gana estudiando todos los días del mes. En ${monthName(month)} ya no puede ser, pero el día 1 empieza otro.`
        : `Se gana estudiando todos los días del mes. Llevas ${monthDays(days, month).length} de ${daysInMonth(month)}: ¡no falles ni uno!`,
    }]),
    ...plats.map(({ id, day }) => ({ id, day })),
  ]
}

export function BadgesView({ onBack }: { onBack: () => void }) {
  const studied = useStore((s) => s.days)
  const done = useDone()
  const { days } = done
  const gifts = useStore((s) => s.gifts)
  const [open, setOpen] = useState<string | null>(null)
  const special = specialItems(done, gifts)
  const weeks = badgeWeeks(days).map((week) => ({ week, items: weekItems(days, week, studied) }))
  const legacy: Item[] = legacyBadges(studied).map(({ id, day }) => ({ id, day }))
  return (
    <div className="page">
      <Header title="Badges" jp="バッジ" onBack={onBack} />
      <section className="card-section badge-section">
        <h2>Especiales</h2>
        <p className="muted">Platino por cada mes sin fallar un día y leyenda por cada 365 días seguidos.</p>
        <div className="badge-special">{special.map((i) => <Slot key={i.id} item={i} onOpen={setOpen} className={i.id.startsWith('leyenda/') ? 'is-legend' : ''} />)}</div>
      </section>
      {weeks.map((w) => <WeekSection key={w.week} {...w} onOpen={setOpen} />)}
      {legacy.length > 0 && (
        <section className="card-section badge-section">
          <h2>Primeros badges</h2>
          <p className="muted">Los que ganaste antes de que fueran por semanas.</p>
          <div className="badge-grid">{legacy.map((i) => <Slot key={i.id} item={i} onOpen={setOpen} />)}</div>
        </section>
      )}
      {open && <Carousel items={[...special, ...weeks.flatMap((w) => w.items), ...legacy]} start={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

/* ---------- modales que se abren solas ---------- */
const PARTY: Partial<Record<Tier, { title: string; text?: string; /** Si algún día se cubrió con un badge comprado */ bought?: string; cta: string }>> = {
  diamante: {
    title: '¡Semana perfecta!',
    text: '¡Siete de siete! Has estudiado todos y cada uno de los días de la semana, también los que daba pereza. Eso no es suerte: es constancia, y se nota. ¡El diamante es todo tuyo! Muévelo con el dedo y mira cómo brilla.',
    bought: '¡Siete de siete! Entre lo que has estudiado y las perlas que has ganado estudiando, no queda ni un hueco en la semana. ¡El diamante es todo tuyo! Muévelo con el dedo y mira cómo brilla.',
    cta: '¡A por otra semana!',
  },
  platino: {
    title: '¡Mes perfecto!',
    text: '¡Increíble! Un mes entero sin fallar ni un solo día. Has convertido el japonés en parte de tu vida, y eso lo consigue muy poca gente. Este platino reúne a los protagonistas de las semanas del mes: ¡han venido a celebrarlo contigo!',
    bought: '¡Increíble! Un mes entero sin un solo hueco, entre lo que has estudiado y las perlas que has ganado estudiando. Este platino reúne a los protagonistas de las semanas del mes: ¡han venido a celebrarlo contigo!',
    cta: '¡A por otro mes!',
  },
  leyenda: {
    title: '¡Eres leyenda!',
    cta: '¡Que siga ardiendo!',
  },
}

/** La leyenda cuenta los días que llevas y explica el animal de su marco. */
function LegendText({ id }: { id: string }) {
  const { days, saved } = useDone()
  const run = awards(days, saved).find((a) => a.id === id)?.run ?? LEGEND_DAYS
  const day = id.split('/')[1], z = zodiacOf(day), years = run / LEGEND_DAYS
  return (
    <>
      <p className="party-text">Tu marco lleva <b>{z.pair}</b> porque {day.slice(0, 4)} es el <b>{z.es}</b>: <Ja text={z.jp} /></p>
      <p className="party-text">¡{run} días seguidos! {years > 1 ? `Ya van ${years} años enteros` : 'Un año entero'}, con sus días buenos, sus días malos y sus días imposibles, y en todos has estado aquí. Esta llama la has encendido tú, día a día, y ya no hay quien la apague. No existe un badge más grande que este. ¡Qué orgullo de trabajo!</p>
    </>
  )
}

export const Confetti = () => (
  <div className="confetti" aria-hidden>
    {Array.from({ length: 36 }, (_, i) => <i key={i} className={`c${i % 5}`} style={{ left: `${(i * 61) % 100}%`, animationDelay: `${((i * 7) % 36) * -0.12}s`, animationDuration: `${3 + (i % 5) * 0.5}s` }} />)}
  </div>
)

function Party({ id, onClose }: { id: string; onClose: () => void }) {
  useEscape(onClose)
  const { tier } = badgeInfo(id)!
  const p = PARTY[tier]!
  const studied = useStore((s) => s.days)
  const [group, x] = id.split('/')
  const all = tier === 'diamante' ? weekDays(studied, group).length === 7 : monthDays(studied, x).length === daysInMonth(x)
  return (
    <div className={`modal party party-${tier}`}>
      <Confetti />
      <div className={`modal-card party-card badge-modal-${tier}`} role="dialog" aria-modal="true" aria-label={p.title}>
        <div className="party-body">
          <p className="party-jp" lang="ja">おめでとう！</p>
          <h2>{p.title}</h2>
          <div className="medal-pop"><BigBadge id={id} /></div>
          <BadgeCaption id={id} />
          {tier === 'leyenda' ? <LegendText id={id} /> : <p className="party-text">{all ? p.text : p.bought}</p>}
        </div>
        <button className="btn primary wide" autoFocus onClick={onClose}>{p.cta}</button>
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
          <p className="party-text">Tu racha sigue contando igual: la próxima leyenda te la ganas tú.</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={onClose}>¡Qué pasada!</button>
      </div>
    </div>
  )
}

/** Presentación del tema de la semana */
function WeekPromo({ week, onClose, onStart }: { week: string; onClose: () => void; onStart: () => void }) {
  useEscape(onClose)
  const n = weekDays(useDone().days, week).length
  const t = weekTheme(week)
  return (
    <div className="modal">
      <div className="modal-card party-card" role="dialog" aria-modal="true" aria-label={`Badges de la semana: ${t.es}`}>
        <div className="party-body">
          <p className="badge-new">Badges de la semana</p>
          <h2><span className="promo-jp"><Ja text={t.jp} /></span>{t.es}</h2>
          <Badge id={`${week}/${DIAMOND}`} className="medal-promo" />
          <p className="party-text">{t.promo}</p>
          <div className="promo-row">{Array.from({ length: DIAMOND }, (_, i) => <Badge key={i} id={`${week}/${i + 1}`} />)}</div>
          <p className="party-text">Cada día que estudies ganas uno: <b>2 de madera, 2 de bronce, 2 de plata y 1 de oro</b>. Si estudias los 7 días, te llevas también el de <b>diamante</b>.{n > 0 && <> ¡Ya llevas {n}!</>}</p>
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
 * Abre la felicitación de cada badge especial recién ganado, después el omamori del test, al empezar el año el resumen del anterior y, una vez por semana, la presentación del tema.
 * when: «no» durante un test, «premios» en su pantalla final y «todo» en el resto de la app.
 */
export function BadgeNews({ when, onStart, onShop }: { when: 'no' | 'premios' | 'todo'; onStart: () => void; onShop: () => void }) {
  const { days, saved } = useDone()
  const omamori = useOmamori()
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
  // Los de hace más de una semana no se celebran: vienen de otro dispositivo o de una copia de seguridad.
  const next = awards(days, saved).find((a) => a.day > addDays(today, -7) && !seen.includes(a.id))?.id
    ?? (gifts.includes(LEGENDS_GIFT) && !seen.includes(gift) ? gift : null)
    ?? (omamori ? 'omamori' : null)
    ?? (showWrapped ? (syncing ? null : wrapped) : null)
    ?? (when === 'todo' && !showWrapped && !seen.includes(promo) ? promo : null)
  // Lo abierto no se cierra solo, aunque una sincronización diga que ya se vio en otro dispositivo.
  useEffect(() => { if (!open && when !== 'no' && next) setOpen(next) }, [open, when, next])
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
