import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Clouds } from './Clouds'
import { Face } from './Face'
import { useBack } from '../lib/back'
import { Ja, RomajiOn } from '../lib/furigana'
import { romajiName } from '../lib/romaji'
import {
  addDays, addMonths, badgeInfo, dayName, frameFor, frameName, FRAMES, LEGEND_MIN, monthWord, nextLegends, PIECES, weekBadge, weekName, weekOf, weekTheme, yearLegends, yearStreak, zodiacOf, type Tier,
} from '../lib/badges'
import { prizeBack } from '../lib/pattern'
import { isGiftCode } from '../lib/gifts'
import { replayGlow, watchGlow } from '../lib/glow'
import { boughtAvatars, giveMonthProtector, levelAvatars, protectStreak, useCart, useDone, useOmamori, usePieces, useWeekBadges } from '../lib/pearls'
import { BADGE_WEEKS } from '../data/badges'
import { ALL_SHOP_AVATARS, LEVEL_AVATARS } from '../data/shop'
import { useAccount } from '../lib/account'
import { useSync } from '../lib/sync'
import { useNow, useToday } from '../lib/today'
import { DuelModal } from './Duels'
import { Daijobu } from './Daijobu'
import { weakTests } from '../lib/opinion'
import { askPearlTip, PearlTip, pearlTipWaits } from './Pearls'
import { RankingNotice } from './Ranking'
import { hasWrapped, lastYear, wrappedWeek } from '../lib/year'
import { fits, fitsAfterTest, PRIZE, shown, stay, visit } from '../lib/windows'
import { claimMissions } from '../lib/missions'
import { challengeNow, duelNews, refreshDuels } from '../lib/duels'
import { closeMonths } from '../lib/account'
import { heldWelcome, levelWelcome, newFriends } from '../lib/invite'
import { giveMonthOmamori, monthsToClose, pendingResult, resultOf, useMyFrame } from '../lib/ranking'
import { FrameWon, MonthResult } from './MonthResult'
import { FriendModal, WelcomePearls } from './Invite'
import { Welcome } from './Welcome'
import { isNewcomer } from '../lib/placement'
import { OmamoriModal } from './Omamori'
import { Wrapped } from './Wrapped'
import { NewYear } from './NewYear'
import { playPrize } from '../lib/sounds'
import './shop.css'
import { Stone, StoneAwake, WholeStone } from './Stone'
import { KindTag, SpiritButtons } from './Spirit'
import { bodyImg, MOODS, type Mood } from '../data/spirits'
import { spiritStory } from '../data/spiritStories'
import { spiritOf, startCare, useMood } from '../lib/spirits'
import { tiltEvents } from './tilt'
import { DEFAULT_NAME, markSeen, NAME_MAX, inRanking, RANKING_NOTICE, setName, setPhoto, setShowRomaji, studyDay, useStore } from '../lib/store'
import type { StartQuiz } from '../App'
import { showSnack } from './Snackbar'
import { Sheet } from './Sheet'
import { Header, Icon } from './ui'

/** Dibujo de un badge; la leyenda, con su marco. El id dice qué badge es: ver lib/badges.ts. Con loop, el brillo se repite; con mood, un espíritu sale con esa cara. */
export function Badge({ id, className = '', loop, mood }: { id: string; className?: string; loop?: boolean; mood?: Mood }) {
  const b = badgeInfo(id)
  return b ? <Medal tier={b.tier} ring={b.ring} img={b.img} photo={b.art && id} mood={mood} clouds={b.art || b.tier === 'leyenda' ? id : undefined} label={`${b.es}, ${b.label}`} className={className} loop={loop} /> : null
}


/** Imagen de perfil: el espíritu que acompaña, de cerca, con la cara de cómo está y con el marco ganado en el ranking del mes pasado. Una leyenda lleva siempre el suyo. */
export function Avatar({ of }: { /** Otro que se tiene, para verlo como si acompañara */ of?: string }) {
  const worn = useStore((s) => s.photo), photo = of ?? worn
  const own = photo?.startsWith('leyenda/') ? badgeInfo(photo) : undefined
  const mine = useMyFrame()
  const { tier, ring } = own ?? mine
  const shared = useMood(), mood = spiritOf(photo) ? shared : undefined
  return <Medal tier={tier} ring={ring} photo={photo ?? ''} mood={mood} cloudsUp={14} label={`${of === undefined ? 'Tu espíritu' : photoName(of)}${mood ? `, ${MOODS[mood]}` : ''}, ${frameName(tier)}`} className="avatar" />
}

const daysText = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`
/** Tu foto con un marco, para enseñarlo al ganarlo. Una leyenda lleva el suyo, así que con ella se ve el gato. */
export function FramedPhoto({ tier }: { tier: Tier }) {
  const photo = useStore((s) => s.photo)
  return <Medal tier={tier} ring={FRAMES.find((f) => f.tier === tier)!.ring} photo={photo?.startsWith('leyenda/') ? '' : photo ?? ''} label={frameName(tier)} className="" loop />
}

const avatarOf = (id: string) => (id.startsWith('nivel/') ? LEVEL_AVATARS : ALL_SHOP_AVATARS).find((a) => id.endsWith(`/${a.id}`))
/** El nombre en japonés, con furigana */
const nameJp = (id: string) => (id ? badgeInfo(id)?.jp ?? avatarOf(id)?.jp : '招{まね}き 猫{ねこ}')
/** Nombre de una foto: un espíritu de una semana o uno exclusivo */
export function photoName(id: string) {
  if (!id) return 'Gato'
  const b = badgeInfo(id)
  return b ? `${b.es}, ${b.label}` : avatarOf(id)?.es ?? 'Espíritu'
}

/** Cambiar el nombre y el espíritu que acompaña: el gato y todos los conseguidos, seguidos y con el ánimo que comparten. Cambia al tocarlo y el nombre, al cerrar. */
export function ProfileModal({ onClose }: { onClose: () => void }) {
  const done = useDone()
  const weeks = useWeekBadges()
  const pearls = useStore((s) => s.pearls)
  const photo = useStore((s) => s.photo) || ''
  const name = useStore((s) => s.name) || DEFAULT_NAME
  const [draft, setDraft] = useState(name)
  const mood = useMood()
  const close = () => {
    if (draft.trim() !== name) void isGiftCode(draft).then((gift) => gift || setName(draft))
    onClose()
  }
  // El que se llevaba al abrir sigue disponible aunque ya no se gane, para poder volver a él
  const [first] = useState(photo)
  const ids = [...new Set(['', first, ...weeks.map((b) => b.id).reverse(), ...yearLegends(done).reverse(), ...levelAvatars(pearls).map((id) => `nivel/${id}`), ...boughtAvatars(pearls)])]
  return (
    <Sheet title="Tu perfil" onClose={close}>
      <div className="photo-sheet">
        <Avatar />
        <form className="name-form" onSubmit={(e) => { e.preventDefault(); close() }}>
          <label htmlFor="profile-name">Tu nombre</label>
          <input id="profile-name" value={draft} maxLength={NAME_MAX} placeholder={DEFAULT_NAME} autoComplete="off" enterKeyHint="done"
            onKeyDown={(e) => e.key === 'Escape' && e.nativeEvent.isComposing && e.stopPropagation()} onChange={(e) => setDraft(e.target.value)} />
        </form>
        <h3>Tus espíritus</h3>
        <div className="photo-grid">
          {ids.map((id) => {
            const legend = id.startsWith('leyenda/') && badgeInfo(id)
            return <button key={id} className="photo-opt is-resting" aria-pressed={photo === id} aria-label={id ? photoName(id) : 'Gato'} onClick={() => setPhoto(id)}>
              {legend ? <Medal tier={legend.tier} ring={legend.ring} photo={id} label="" className="" /> : <Face photo={id} mood={mood} />}
              {!legend && <Clouds photo={id} />}
            </button>
          })}
        </div>
        <div className="photo-done"><button className="btn primary wide" onClick={close}>Listo</button></div>
      </div>
    </Sheet>
  )
}

/** Destellos de cada material: los que no están aquí no brillan */
const GLOW: Partial<Record<Tier, number>> = { oro: 3, diamante: 6, platino: 5, leyenda: 6 }
/** Destellos: x, y y tamaño, en % del badge */
const SPARKS = [[13, 30, 12], [86, 24, 14], [50, 9, 11], [18, 80, 13], [82, 74, 11], [60, 38, 9]]

/** Lo que mide el círculo de un espíritu sin marco (.medal-bare .face): lleva solo un borde de tinta */
const BARE = .94

/** Con photo es la foto de alguien, con la cara centrada; con img, el dibujo entero. */
function Medal({ tier, ring, img, photo, mood, clouds = photo, cloudsUp, label, className, loop = false }: { tier: Tier; ring?: string; img?: string; photo?: string; mood?: Mood; /** De quién son las nubes, si no es una foto */ clouds?: string | null; cloudsUp?: number; label: string; className: string; loop?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const glows = !!GLOW[tier]
  useEffect(() => { if (glows) return watchGlow(ref.current!, loop) }, [glows, loop])
  return (
    <span ref={ref} className={`medal medal-${tier} ${ring ? '' : 'medal-bare'} ${className}`} role="img" aria-label={label}>
      {photo !== undefined ? <Face photo={photo} tier={tier} mood={mood} hole={ring ? undefined : BARE} />
        : <img className="medal-art" src={img} alt="" draggable={false} />}
      {ring && <img className="medal-ring" src={ring} alt="" draggable={false} />}
      {GLOW[tier] && <>
        <span className="medal-holo holo-tint" />
        <span className="medal-holo holo-shine" />
        <span className="medal-sheen" />
        {SPARKS.slice(0, GLOW[tier]).map(([x, y, s], i) => <span key={i} className="medal-spark" style={{ left: `${x}%`, top: `${y}%`, width: `${s}%`, animationDelay: `${i * 0.2}s` }} />)}
      </>}
      {clouds != null && <Clouds photo={clouds} up={cloudsUp} />}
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
export function BigBadge({ id, mood }: { id: string; mood?: Mood }) {
  if (!badgeInfo(id)) return <Tilt><span className="spirit-big"><Face photo={id} mood={mood} /><Clouds photo={id} /></span></Tilt>
  return badgeInfo(id)?.tier === 'leyenda' ? <Float><Badge id={id} loop /></Float> : <Tilt><Badge id={id} mood={mood} loop /></Tilt>
}

export function BadgeCaption({ id }: { id: string }) {
  const b = badgeInfo(id), jp = nameJp(id)
  return b ? (
    <>
      <div className="badge-jp"><Ja text={b.jp} /></div>
      <p className="badge-es"><b>{b.es}</b> · {b.label}</p>
      {spiritOf(id) && <p className="badge-es"><KindTag kind={spiritOf(id)!.kind} /></p>}
    </>
  ) : (
    <>
      {jp && <div className="badge-jp"><Ja text={jp} /></div>}
      <p className="badge-es"><b>{photoName(id)}</b></p>
      <p className="badge-es"><KindTag kind={spiritOf(id)!.kind} /></p>
    </>
  )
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

/** Un espíritu que se tiene (note dice de dónde ha salido) o la piedra de la semana */
interface Item { id: string; note: string; /** Piezas que se tienen */ count?: number }

/** Pergamino tumbado (makimono) de la piedra: beige, gastado y con el marco rojo, igual para kamis y yokais */
const SpiritScroll = ({ title, children }: { title?: string; children: ReactNode }) => (
  <div className="makimono">{title && <b>{title}</b>}<p>{children}</p></div>
)

/** Detalle de lo que hay en el módulo de Perfil */
function BadgeDetail({ item: { id, note, count }, onClose }: { item: Item; onClose: () => void }) {
  const mood = useMood()
  const close = () => { replayGlow(); onClose() }
  useEscape(close)
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Detalle del espíritu" onClick={close}>
      <div className={`modal-card badge-modal badge-modal-${badgeInfo(id)?.tier}`} onClick={(e) => e.stopPropagation()}>
        {count !== undefined ? (
          <>
            <Stone week={id.split('/')[0]} count={count} className="puzzle-big" />
            <p className="badge-es"><b>{count} de {PIECES} piezas místicas</b></p>
          </>
        ) : (
          <>
            <BigBadge id={id} mood={mood} />
            <BadgeCaption id={id} />
          </>
        )}
        <p className="muted">{note}</p>
        <button className="btn primary wide" onClick={close}>Cerrar</button>
      </div>
    </div>
  )
}

const missing = (count: number) => {
  const left = PIECES - count
  return left === 1 ? '¡Solo te falta una pieza mística!' : `Te faltan ${left} piezas místicas.`
}

/** Piedra de la semana o, si ya está completa, su espíritu */
function useThisWeek(): Item {
  const week = weekOf()
  const count = usePieces(week)
  const won = useWeekBadges().find((b) => b.week === week)
  return won ? { id: won.id, note: `Invocado el ${dayName(won.day)}` } : { id: weekBadge(week), count, note: 'Cada día de estudio de esta semana te da una.' }
}

/** En Perfil: la piedra, con cada pieza en su sitio. Al completarla sale el espíritu. */
export function BadgesModule({ onMore }: { onMore: () => void }) {
  const item = useThisWeek(), mood = useMood()
  const [open, setOpen] = useState(false)
  const week = item.id.split('/')[0]
  return (
    <section className="card-section badge-section puzzle-card">
      <h2>{item.count === undefined ? 'El espíritu de la semana' : 'Invoca a tu espíritu'}</h2>
      {item.count !== undefined && <p className="muted stone-lead">Desbloquea las piezas místicas para invocar a tu espíritu.</p>}
      <div className="puzzle-row">
        <button className="puzzle-btn" onClick={() => setOpen(true)}>{item.count === undefined ? <><Badge id={item.id} mood={mood} /><span className="stamp stamp-ok"><span>Obtenido</span></span></> : <Stone week={week} count={item.count} />}</button>
        <div>
          <SpiritScroll title={item.count === undefined ? weekTheme(week).es : '¿Quién duerme en la piedra?'}>{item.count === undefined ? 'Ya es tuyo. El lunes aparece otra piedra.' : missing(item.count)}</SpiritScroll>
        </div>
      </div>
      <button className="btn badge-more" onClick={onMore}>Ver espíritus</button>
      {open && <BadgeDetail item={item} onClose={() => setOpen(false)} />}
    </section>
  )
}

/** Los espíritus que se tienen, el gato el primero, y los que se pueden conseguir, del más fácil al más difícil. Los de las piedras de esta semana y las siguientes son una sorpresa: ni salen ni cuentan hasta que se invocan o pasa su semana. */
function useSpirits() {
  const done = useDone(), weeks = useWeekBadges(), pearls = useStore((s) => s.pearls), week = weekOf(useToday())
  return useMemo(() => {
    const own: Item[] = [
      { id: '', note: 'Te acompaña desde el primer día.' },
      ...weeks.map((b) => ({ id: b.id, note: `Invocado el ${dayName(b.day)}` })).reverse(),
      ...yearLegends(done).reverse().map((id) => ({ id, note: `${yearStreak(done, id.split('/')[1]).n} días seguidos en ${id.split('/')[1]}` })),
      ...levelAvatars(pearls).map((id) => ({ id: `nivel/${id}`, note: 'Del camino de niveles.' })),
      ...boughtAvatars(pearls).map((id) => ({ id, note: 'De la tienda.' })),
    ]
    const mine = new Set(own.map((i) => i.id))
    const rest = [...BADGE_WEEKS.filter((w) => w.id < week).map((w) => weekBadge(w.id)), ...ALL_SHOP_AVATARS.map((a) => `tienda/${a.id}`), ...LEVEL_AVATARS.map((a) => `nivel/${a.id}`), ...nextLegends()]
    return { own: own.filter((i, n) => own.findIndex((x) => x.id === i.id) === n), left: rest.filter((id) => !mine.has(id)) }
  }, [done, weeks, pearls, week])
}

/** Un espíritu en un círculo; las leyendas, con su marco */
function SpiritFace({ id, mood }: { id: string; mood?: Mood }) {
  const legend = id.startsWith('leyenda/') && badgeInfo(id)
  return legend ? <Medal tier={legend.tier} ring={legend.ring} photo={id} clouds={null} label="" className="" /> : <Face photo={id} mood={mood} />
}

/** El espíritu elegido abajo, en un pergamino: cómo es, su historia y, si no es quien acompaña, el botón para pedírselo */
function SpiritSheet({ id, note }: { id: string; note?: string }) {
  const on = useStore((s) => s.photo || '') === id
  const jp = nameJp(id)
  const [who, story] = spiritStory(id, spiritOf(id)?.art) ?? []
  return (
    <div className="makimono spirit-sheet">
      <Avatar key={id} of={id} />
      <h2 aria-live="polite" aria-label={photoName(id)}>
        {jp ? <RomajiOn.Provider value={false}><small><Ja text={jp} /></small>{romajiName(jp)}</RomajiOn.Provider> : photoName(id)}
      </h2>
      {who && <p>{who}</p>}
      {on ? <p className="spirit-on"><span className="tag">Te acompaña</span></p> : <button className="btn primary" onClick={() => setPhoto(id)}>Pedir que me acompañe</button>}
      {story && <><b>Su historia</b><p>{story}</p></>}
      {note && <p className="spirit-from">{note}</p>}
    </div>
  )
}

export function BadgesView({ onBack }: { onBack: () => void }) {
  const photo = useStore((s) => s.photo) || ''
  const [id, setId] = useState(photo)
  const top = useRef<HTMLDivElement>(null)
  const { own, left } = useSpirits(), mood = useMood()
  /** Abajo se elige y arriba se lee, así que se sube a verlo */
  const pick = (to: string) => {
    setId(to)
    top.current!.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  return (
    <div className="page">
      <Header title="Espíritus" jp="せいれい" onBack={onBack} />
      <div ref={top} className="spirit-top"><SpiritSheet id={id} note={own.find((i) => i.id === id)?.note} /></div>
      <section className="card-section badge-section">
        <h2>Tus espíritus <span className="badge-count">{own.length} de {own.length + left.length}</span></h2>
        <p className="muted">Se consiguen con la piedra de cada semana, en la tienda y subiendo de nivel. Las leyendas, con una racha de {LEGEND_MIN} días o más en el año: se entregan cuando termina.</p>
        <div className="spirit-grid">
          {own.map((i) => <button key={i.id} className="spirit-slot" onClick={() => pick(i.id)} aria-pressed={i.id === id} aria-label={photoName(i.id)}><SpiritFace id={i.id} mood={mood} /><Clouds photo={i.id} /></button>)}
          {left.map((id) => <button key={id} className="spirit-slot is-locked" disabled aria-label={`${photoName(id)}, por desbloquear`}><SpiritFace id={id} /></button>)}
        </div>
      </section>
    </div>
  )
}

/* ---------- modales que se abren solas ---------- */
export const Confetti = () => (
  <div className="confetti" aria-hidden>
    {Array.from({ length: 36 }, (_, i) => <i key={i} className={`c${i % 5}`} style={{ left: `${(i * 61) % 100}%`, animationDelay: `${((i * 7) % 36) * -0.12}s`, animationDuration: `${3 + (i % 5) * 0.5}s` }} />)}
  </div>
)

/** La piedra completa de la semana, si su última pieza se ha visto en otro sitio o no se llegó a ver */
function Party({ id, onClose }: { id: string; onClose: () => void }) {
  useEscape(onClose)
  return <Summon id={id} onClose={onClose} />
}

/** Al completar la piedra de la semana: se ilumina y aparece el espíritu. last: antes llega su última pieza, todo seguido y en la misma ventana. Cerrarla con Escape o atrás es cosa de quien la abre. */
export function Summon({ id, last, onClose }: { id: string; last?: boolean; onClose: () => void }) {
  const [out, setOut] = useState(false)
  const week = id.split('/')[0], t = weekTheme(week)
  const late = out ? 'invoke-in invoke-late' : 'invoke-wait'
  return (
    <div className="modal party party-diamante prize-back" style={prizeBack(out ? 'espiritu' : 'piedra')}>
      <div className="modal-card party-card badge-modal-diamante" role="dialog" aria-modal="true" aria-label="La piedra despierta">
        <div className="party-body">
          {out ? <p className="party-jp invoke-in" lang="ja"><Ja text={`${t.jp}、はじめまして！`} /></p> : <p className="party-jp" lang="ja"><Ja text="ピカーッ…" /></p>}
          <h2>{out ? <>¡Has invocado {t.es.startsWith('El ') ? 'al' : 'a'} <span className="invoke-name">{t.es.replace(/^El /, '').replace(/^La /, 'la ')}!</span></> : 'La piedra despierta…'}</h2>
          <StoneAwake week={week} last={last} onOpen={() => setOut(true)}>{t.art ? <img src={bodyImg(t.art)} alt={t.es} draggable={false} /> : <Badge id={id} />}</StoneAwake>
          <div className={late} aria-hidden={!out}>
            <KindTag kind={t.kind} />
            <p className="party-text">{t.promo}</p>
          </div>
        </div>
        <SpiritButtons photo={id} onDone={onClose} className={late} />
      </div>
    </div>
  )
}

/** Presentación de la piedra de la semana */
function WeekPromo({ week, onClose, onStart }: { week: string; onClose: () => void; onStart: () => void }) {
  useEscape(onClose)
  return (
    <div className="modal party prize-back" style={prizeBack('piedra')}>
      <div className="modal-card party-card" role="dialog" aria-modal="true" aria-label="La piedra de la semana">
        <div className="party-body">
          <p className="badge-new">La piedra de la semana</p>
          <h2>¿Quién duerme en la piedra?</h2>
          <WholeStone week={week} after={500} className="puzzle-big" />
          <SpiritScroll>Cada día de estudio te dará una pieza mística. Cuando tengas las {PIECES} piezas, desbloquearás a tu nuevo acompañante. <b>¿Quién será?</b></SpiritScroll>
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

/** Hasta cuándo es reciente el test de un duelo que se acaba de hacer */
const PLAYED_MS = 10 * 60_000

/** Aviso del rōmaji pendiente: guardado, porque entrar con Google al acabar la prueba de nivel recarga la página */
const ROMAJI_HINT = 'nihongo-aviso-romaji'

/**
 * Las ventanas que se abren solas. Cada una ocupa toda la pantalla y, al aceptarla, sale la siguiente, por este orden:
 * 1. Lo que acaba de pasar, siempre y sin tope: bienvenida, perlas de la invitación, resultado del duelo recién jugado, omamoris y pieza del día. «Feliz año» va delante de ellos, pero cuenta como noticia.
 * 2. Noticias, como mucho dos cada vez que se abre la app (lib/windows.ts); las demás, la próxima. Antes las que caducan: duelos, resumen del año, resultado del ranking (con su marco y su omamori, seguidos),
 *    espíritu invocado que no se llegó a ver, perlas de un amigo, aviso del ranking, piedra de la semana y reto de un rival. Desde que se empieza un test, ninguna más.
 * 3. Tras varios tests flojos, ánimos y qué tal la dificultad (Daijobu).
 * Una ventana nueva va en una de las tres, nunca por su cuenta.
 * Además, al empezar un mes cierra el ranking del anterior, suma el protector de racha gratis y gasta los que hagan falta. paused: durante un test y su resultado.
 */
export function BadgeNews({ paused, place, onStart, onTopic, onShop, onStreak, onAccount, onSettings, onKanji, start }: { paused: boolean; /** Sección a la vista: al cambiar se cierra el globo de las perlas */ place: string; onStart: () => void; /** Abre un tema */ onTopic: (id: string) => void; onShop: () => void; onStreak: () => void; onAccount: () => void; onSettings: () => void; onKanji: () => void; start: StartQuiz }) {
  const weeks = useWeekBadges()
  const omamori = useOmamori()
  /** Con una compra abierta se espera: la última pieza también se puede comprar */
  const buying = !!useCart()
  const seen = useStore((s) => s.seen)
  const today = useToday()
  const [open, setOpen] = useState<string | null>(null)
  const promo = `semana/${weekOf(today)}`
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
  // Al salir de un test se vuelve a mirar antes de elegir ventana: si acaba un duelo, su resultado va antes que su omamori
  useLayoutEffect(() => { if (paused) setChecked(0); else { refreshDuels(now); claimMissions(); setChecked(now) } }, [paused, now])
  const news = useStore((s) => duelNews(s, now))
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
    claimMissions()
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
  /** «Feliz año»: la primera semana de enero. Quien estrena la app la ve la segunda vez que entra */
  const newYear = `anio/${today.slice(0, 4)}`
  const spirit = weeks.find((b) => b.week >= addDays(weekOf(today), -7) && !seen.includes(b.id))?.id
  /** El resultado de un duelo que se acaba de jugar no es una noticia: se espera al salir del test */
  const played = useStore((s) => { const mine = news?.startsWith('duelo/final/') && s.duels[news.slice('duelo/final/'.length)]?.mine; return !!mine && now - mine.at < PLAYED_MS })
  /** El puesto, el marco y el omamori del mes cuentan como una sola noticia. Con premio son tres ventanas: necesita la visita para ella */
  const month = result && `puesto/${result.split('/')[1]}`
  const won = useStore((s) => !!month && !!frameFor(resultOf(s.pearls, month.split('/')[1])).place)
  useLayoutEffect(stay, [now])
  const been = visit()
  // Los de antes de la semana pasada no se celebran: vienen de otro dispositivo o de una copia de seguridad.
  // Los omamoris y demás regalos van antes que la pieza del día, que cierra la cola (inOrder, en pearls.ts) y puede completar la piedra: por eso el espíritu espera a todos.
  const greet = wrappedWeek(today) && !seen.includes(newYear) && fits(been, newYear)
  const prize = newcomer ? 'bienvenida' : heldWelcome() ? 'invitado' : greet ? newYear : played ? news : omamori ? 'omamori' : null
  const wanted: (string | false | null | undefined)[] = [
    news,
    showWrapped && wrapped,
    result,
    spirit,
    friend && 'amigo',
    unaware && !entering && RANKING_NOTICE,
    settled && !seen.includes(promo) && promo,
    challenge,
  ]
  const first = wanted.find((id): id is string => !!id && (id === result ? fits(been, month!, won) : fits(been, id)))
  const next = closing || checked !== now || (newcomer && arriving) ? null
    : prize
    ?? (first === wrapped && syncing ? null : first)
    ?? (first ? null : fitsAfterTest(been) ? weak : null) // la última: su aviso de gracias no puede quedar tapado por otra ventana
  // Lo abierto no se cierra solo, aunque una sincronización diga que ya se vio en otro dispositivo.
  useLayoutEffect(() => {
    if (open || buying || paused || !next) return
    // Lo que se apunta: los premios no quitan sitio a lo que sale tras un test
    if (next === result) shown(month!, won)
    else if (next === 'omamori') { if (!omamori?.month) shown(`${PRIZE}${Date.now()}`) }
    else shown(next, next === 'bienvenida')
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
  if (kind === 'anio') return <NewYear year={week} onClose={close} />
  if (kind === 'wrapped') return <Wrapped year={week} onClose={close} />
  return kind === 'semana'
    ? <WeekPromo week={week} onClose={close} onStart={() => { close(); onStart() }} />
    : <Party key={open} id={open} onClose={close} />
}
