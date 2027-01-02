import { useEffect, useRef, useState } from 'react'
import { useBack } from '../lib/back'
import { Chev, Icon, LevelNum, Xp } from '../components/ui'
import { Under } from '../lib/furigana'
import { Fit } from '../components/Name'
import { clipName, DEFAULT_NAME, level, MARU, markSeen, NAME_TIP, nameTipWaits, useStore } from '../lib/store'
import { Avatar, BadgesModule, BadgesView, ProfileModal } from '../components/Badges'
import { HungryBubble, SpiritCard } from '../components/Spirit'
import { DuelBanner } from '../components/Duels'
import { LevelBar } from '../components/XpBar'
import { StudyCalendar } from '../components/StudyCalendar'
import { FriendsSection, FriendsView } from '../components/Friends'
import { InviteSection } from '../components/Invite'
import { Terms } from '../components/Terms'
import { FOOD_PLACE, SAVER_PLACE, ShopBanner, ShopView } from '../components/Shop'
import type { StartQuiz } from '../App'
import { PARTS, ProfilePart, type PartId } from './ProfileParts'
import { ReviewBanner, ReviewView } from './Review'
import { WrappedBanner } from '../components/Wrapped'
import { MINE } from '../lib/updates'
import { useBoost, useTotalXp } from '../lib/today'
import { ZONES } from '../data/route'
import { discovered } from '../lib/route'
import { AccountSection } from '../components/Account'
import { accountsEnabled } from '../lib/account'
import { useView } from '../lib/usage'

const fmtTime = (s: number) => (s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`)

export function ProfileTab({ start, badges, setBadges, friends, setFriends, onRanking, shop, setShop, review, setReview, openPath, calendar, setCalendar, part, setPart }: { start: StartQuiz; badges: boolean; setBadges: (v: boolean) => void; friends: boolean; setFriends: (v: boolean) => void; onRanking: () => void; shop: boolean | string; setShop: (v: boolean | string) => void; review: boolean; setReview: (v: boolean) => void; openPath: () => void; calendar: boolean; setCalendar: (v: boolean) => void; part: PartId | null; setPart: (v: PartId | null) => void }) {
  const s = useStore((x) => x)
  const acc = s.answered ? Math.round(((s.answered - s.errors) / s.answered) * 100) : 0
  const [terms, setTerms] = useState(false)
  /** Al volver de un apartado se ve la lista desde la que se abrió, no el principio de Perfil */
  const toList = useRef(false)
  const closePart = () => { toList.current = true; setPart(null) }
  useEffect(() => {
    if (part || !toList.current) return
    toList.current = false
    document.querySelector('.profile-parts')?.scrollIntoView({ block: 'center' })
  }, [part])

  useView(review, 'Perfil', 'Repaso')
  useView(badges, 'Perfil', 'Badges')
  useView(friends, 'Perfil', 'Amigos')
  useView(calendar, 'Perfil', 'Calendario')
  useView(!!shop, 'Perfil', 'Tienda')
  useView(!!part, 'Perfil', PARTS.find((p) => p.id === part)?.title ?? '')
  useView(terms, 'Perfil', 'Términos')
  useBack(review, () => setReview(false))
  useBack(badges, () => setBadges(false))
  useBack(friends, () => setFriends(false))
  useBack(calendar, () => setCalendar(false))
  useBack(!!shop, () => setShop(false))
  useBack(!!part, closePart)

  if (shop) return <ShopView start={start} at={typeof shop === 'string' ? shop : undefined} onBack={() => setShop(false)} />
  if (calendar) return <StudyCalendar start={start} onShop={() => setShop(SAVER_PLACE)} onBack={() => setCalendar(false)} />
  if (friends) return <FriendsView onBack={() => setFriends(false)} />
  if (badges) return <BadgesView onBack={() => setBadges(false)} />

  if (review) return <ReviewView start={start} onBack={() => setReview(false)} />
  if (part) return <ProfilePart id={part} onBack={closePart} />

  const feed = () => setShop(FOOD_PLACE)
  return (
    <div className="page profile">
      <ProfileCard onFeed={feed} />
      <SpiritCard onFeed={feed} />
      <LevelCard onOpen={openPath} />
      {accountsEnabled && <AccountSection top onOpen={() => setPart('cuenta')} />}
      <DuelBanner start={start} />
      <ReviewBanner onOpen={() => setReview(true)} />
      <WrappedBanner />

      <section className="card-section study-card">
        <img src="./perfil/estudio.webp" alt="" draggable={false} />
        <div className="study-body">
          <h2>Sigue con tu estudio</h2>
          <div className="study-kpis on-dark">
            <Kpi v={s.days.length} l="Días de estudio" i="temas" />
            <Kpi v={`${discovered(s)}/${ZONES.length}`} l="Lugares descubiertos" i="ruta" />
            <Kpi v={`${acc}%`} l="Aciertos" i="xp" />
          </div>
          {s.tests.length > 0 && (
            <>
              <h3>Últimos tests</h3>
              <div className="list">
                {s.tests.slice(-3).reverse().map((t, i) => (
                  <div key={i} className="list-item static">
                    <span className="li-main"><span className="li-title">{t.scopeTitle.replace('Test Real JLPT', 'Test JLPT') /* nombre anterior, en los tests ya guardados */}</span><span className="li-sub">{new Date(t.at).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })} · {fmtTime(t.seconds)}</span></span>
                    <span className={`pct ${t.correct / t.total >= 0.8 ? 'good' : ''}`}>{t.correct}/{t.total}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <BadgesModule onMore={() => setBadges(true)} />

      <ShopBanner onOpen={() => setShop(true)} />

      <FriendsSection onAll={() => setFriends(true)} onRanking={onRanking} />
      <InviteSection />

      <nav className="list profile-parts" aria-label="Más de tu perfil">
        {PARTS.map((p) => (
          <button key={p.id} className="list-item" onClick={() => setPart(p.id)}>
            <Icon name={p.icon} size={36} /><span className="li-main"><span className="li-title">{p.title}</span></span><Chev />
          </button>
        ))}
      </nav>

      <div className="terms-link">
        <button className="link" onClick={() => setTerms(true)}>Términos y condiciones legales</button>
      </div>
      <p className="app-version">Versión {MINE}</p>
      {terms && <Terms onClose={() => setTerms(false)} />}
    </div>
  )
}

const NAME_TIP_MS = 3000
/** La primera vez que se entra en Perfil señala dónde se pone el nombre. Espera a que el botón esté a la vista, sin ventanas encima. */
function NameTip() {
  const waits = useStore(nameTipWaits)
  const [on, setOn] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!waits || on) return
    const t = setInterval(() => {
      const r = ref.current!.parentElement!.getBoundingClientRect()
      if (!r.height || r.top < 0 || r.bottom > innerHeight || document.querySelector('.modal, .quiz, .level-path')) return
      setOn(true)
      markSeen(NAME_TIP)
    }, 500)
    return () => clearInterval(t)
  }, [waits, on])
  useEffect(() => {
    if (!on) return
    const t = setTimeout(() => setOn(false), NAME_TIP_MS)
    return () => clearTimeout(t)
  }, [on])
  return <div ref={ref} role="status">{on && <p className="name-tip">Añade tu nombre</p>}</div>
}

function ProfileCard({ onFeed }: { onFeed: () => void }) {
  const name = clipName(useStore((s) => s.name) || DEFAULT_NAME)
  // Al volver de la tienda, los badges, etc., la pantalla empieza por arriba
  useEffect(() => { document.querySelector('.content:not([hidden])')?.scrollTo(0, 0) }, [])
  const [edit, setEdit] = useState(false)
  return (
    <section className="profile-card">
      <div className="avatar-wrap">
        <button className="avatar-btn" onClick={() => setEdit(true)} aria-label="Cambiar tu nombre y tu espíritu">
          <Avatar />
          <span className="avatar-edit" aria-hidden><svg viewBox="0 0 24 24"><path d="M4 20l1.2-4.6L16.4 4.2a1.7 1.7 0 0 1 2.4 0l1 1a1.7 1.7 0 0 1 0 2.4L8.6 18.8 4 20z" /></svg></span>
        </button>
        <HungryBubble onFeed={onFeed} />
        <NameTip />
      </div>
      {edit && <ProfileModal onClose={() => setEdit(false)} />}
      <div className="profile-main">
        <Fit as="h1" className="profile-hello">Hola {name === DEFAULT_NAME ? <Under romaji="Nekomaru">{name}</Under> : name.endsWith(MARU) ? <>{name.slice(0, -MARU.length)} <Under romaji="maru">{MARU.trim()}</Under></> : name}</Fit>
      </div>
    </section>
  )
}

/** Progreso hacia el siguiente nivel; abre el camino de premios. */
function LevelCard({ onOpen }: { onOpen: () => void }) {
  const boost = useBoost()
  const lv = level(useTotalXp())
  return (
    <button className="level-card" onClick={onOpen}>
      <span className="lv-main">
        <b className="level-card-title">Sube de nivel</b>
        {boost && <span>Hoy tienes {boost === 3 ? 'el triple' : 'el doble'} de experiencia.</span>}
        <span className="level-join"><span className="lv-num"><LevelNum n={lv.lv} /></span><LevelBar lv={lv.lv} progress={lv.progress} /></span>
        <small className="muted"><Xp n={lv.toNext} /> para el nivel {lv.lv + 1} · Ver premios</small>
      </span>
      <Chev />
    </button>
  )
}

const Kpi = ({ v, l, i }: { v: string | number; l: string; i: string }) => <div><Icon name={i} size={52} /><b>{v}</b><small>{l}</small></div>
