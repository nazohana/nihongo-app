import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useAccount } from '../lib/account'
import { frameFor, monthName, monthWord } from '../lib/badges'
import { bodyImg, SPIRIT_ARTS } from '../data/spirits'
import { answer, GESTURES, invite, markFloated, personNow, refresh, seeGreetings, sendGesture, sinceOf, testsOf, unfriend, useFriends, type Friend, type Gesture, type Greeting, type LastTest, type Person } from '../lib/friends'
import { seeded } from '../lib/random'
import { thisMonth } from '../lib/store'
import { useView } from '../lib/usage'
import { Clouds } from './Clouds'
import { Face } from './Face'
import { Name } from './Name'
import { Sheet } from './Sheet'
import { showSnack } from './Snackbar'
import { Badge, Chev, Header, Icon, Xp } from './ui'
import './friends.css'

const days = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`
const NO_NET = 'No se ha podido. Comprueba tu conexión y vuelve a probar.'
/** Hace algo en la nube y avisa si falla */
const run = async (job: Promise<boolean>, ok?: ReactNode) => { const done = await job; if (!done) showSnack({ text: NO_NET }); else if (ok) showSnack({ text: ok }); return done }

/** La foto de otra persona, con el marco básico, como en el ranking */
export function PersonPhoto({ photo, children }: { photo: string; children?: ReactNode }) {
  const { tier, ring } = frameFor()
  return (
    <span className="medal person-photo" aria-hidden>
      <Face photo={photo} tier={tier} />
      <img className="medal-ring" src={ring} alt="" loading="lazy" draggable={false} />
      <Clouds photo={photo} />
      {children}
    </span>
  )
}

/* ---------- gestos ---------- */
const gestureImg = (kind: Gesture, n = 1) => `./amigos/${kind}-${n}.webp`
const LABEL: Record<Gesture, string> = { corazon: 'Un corazón', aplauso: 'Un aplauso', risa: 'Unas risas' }
const SENT: Record<Gesture, string> = { corazon: 'un corazón', aplauso: 'un aplauso', risa: 'unas risas' }
/** «unas risas», «un corazón y un aplauso» */
const gesturesText = (list: Greeting[]) => new Intl.ListFormat('es').format(GESTURES.filter((k) => list.some((g) => g.kind === k)).map((k) => SENT[k]))

const FLOATERS = 20, FLOAT_MS = 7500
/** Los gestos suben flotando por toda la pantalla, unos más grandes que otros. Con `n` a 0 no hay nada; al subir, empieza otra vez */
function Floating({ kinds, n }: { kinds: Gesture[]; n: number }) {
  const [gone, setGone] = useState(0)
  useEffect(() => {
    if (!n) return
    const t = setTimeout(() => setGone(n), FLOAT_MS)
    return () => clearTimeout(t)
  }, [n])
  const list = useMemo(() => {
    const rnd = seeded(`gestos/${n}/${Date.now()}`)
    return Array.from({ length: FLOATERS }, (_, i) => ({
      src: gestureImg(kinds[i % kinds.length], rnd() < .5 ? 1 : 2),
      style: {
        // Repartidos a lo ancho, sin orden
        left: `${((i * 7) % FLOATERS + rnd()) / FLOATERS * 92 + 1}%`, '--size': `${Math.round(30 + rnd() ** 1.6 * 74)}px`,
        '--sway': `${Math.round((rnd() - .5) * 90)}px`, '--turn': `${Math.round((rnd() - .5) * 50)}deg`,
        animationDuration: `${(3 + rnd() * 2).toFixed(2)}s`, animationDelay: `${(rnd() * 2.2).toFixed(2)}s`,
      } as CSSProperties,
    }))
  }, [n])
  if (!n || gone === n || matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  return createPortal(<div className="floaters" aria-hidden>{list.map((f, i) => <img key={`${n}/${i}`} src={f.src} style={f.style} alt="" draggable={false} />)}</div>, document.body)
}

/** Lo que han mandado mis amigos sale flotando una vez, en cuanto se ve esto en pantalla */
function useFloating() {
  const ref = useRef<HTMLElement>(null)
  const { fresh } = useFriends()
  const [show, setShow] = useState<{ kinds: Gesture[]; n: number }>({ kinds: [], n: 0 })
  useEffect(() => {
    if (!fresh.length) return
    const t = setInterval(() => {
      const r = ref.current!.getBoundingClientRect()
      // Con una ventana encima se espera a que se cierre
      if (!r.height || r.top > innerHeight - 160 || r.bottom < 80 || document.querySelector('.modal, .quiz, .level-path')) return
      setShow((s) => ({ kinds: GESTURES.filter((k) => fresh.some((g) => g.kind === k)), n: s.n + 1 }))
      markFloated(fresh)
    }, 400)
    return () => clearInterval(t)
  }, [fresh.map((g) => `${g.from}${g.kind}${g.at}`).join()])
  return { ref, floating: <Floating {...show} /> }
}

/* ---------- ficha ---------- */
const Kpi = ({ v, l, i }: { v: ReactNode; l: string; i: string }) => <div><Icon name={i} size={52} /><b>{v}</b><small>{l}</small></div>

/** La ficha de alguien: la abre el ranking y, si es mi amigo, también Perfil. `duel`: un rival, al que se reta */
export function PersonSheet({ person, place, duel, onClose }: { person: Person; /** Su puesto en mi ranking */ place?: number; duel?: () => void; onClose: () => void }) {
  const { on, bond, from } = useFriends()
  const is = duel ? undefined : bond(person.uid), friend = is === 'amigo'
  const [since, setSince] = useState<string>()
  const [got] = useState(() => (friend ? from(person.uid) : []))
  const [float, setFloat] = useState<{ kinds: Gesture[]; n: number }>(() => ({ kinds: GESTURES.filter((k) => got.some((g) => g.kind === k)), n: got.length ? 1 : 0 }))
  useView(true, duel || !friend ? 'Ranking' : 'Perfil', friend ? 'Ficha de un amigo' : 'Ficha de un jugador')
  useEffect(() => {
    if (duel) return
    let live = true
    if (!friend) void refresh().catch(() => {}) // puede haber contestado, o haberme invitado, hace un momento
    void sinceOf(person.uid).then((m) => { if (live) setSince(m) }, () => {})
    if (got.length) { markFloated(got); seeGreetings(person.uid) }
    return () => { live = false }
  }, [])
  const month = monthWord(thisMonth())
  return (
    <Sheet title={person.name} className="person-sheet" onClose={onClose}>
      <PersonPhoto photo={person.photo} />
      <p className="person-since">
        {since && <span>En Nekongo desde {monthName(since)}</span>}
        {place && <span>{place}.º en el ranking de {month}</span>}
      </p>
      {got.length > 0 && <p className="person-got" role="status">{GESTURES.filter((k) => got.some((g) => g.kind === k)).map((k) => <img key={k} src={gestureImg(k)} alt="" draggable={false} />)}<span><b>{person.name}</b> te ha enviado {gesturesText(got)}</span></p>}
      <div className="study-kpis person-kpis">
        <Kpi v={person.xp.toLocaleString('es-ES', { useGrouping: true })} l={`Experiencia en ${month}`} i="experiencia" />
        <Kpi v={days(person.streak)} l={`Mejor racha de ${month}`} i="racha" />
        <Kpi v={person.level} l="Nivel" i="xp" />
      </div>
      {duel ? <button className="btn primary wide" onClick={duel}>Retar a un duelo</button>
        : friend ? <FriendPart person={person} onSend={(k) => setFloat((f) => ({ kinds: [k], n: f.n + 1 }))} onClose={onClose} />
        : on && <BondButton person={person} is={is} />}
      <Floating {...float} />
    </Sheet>
  )
}

function BondButton({ person, is }: { person: Person; is?: string }) {
  const [busy, setBusy] = useState(false)
  const press = (job: () => Promise<boolean>) => { setBusy(true); void job().finally(() => setBusy(false)) }
  if (is === 'enviada') return <><button className="btn primary wide" disabled>Invitación enviada</button><p className="muted person-note">Cuando {person.name} la acepte, saldrá en tus amigos, en Perfil.</p></>
  if (is === 'recibida') return <><p className="person-note"><b>{person.name}</b> quiere ser tu amigo.</p><Answers uid={person.uid} name={person.name} /></>
  return <button className="btn primary wide" disabled={busy} onClick={() => press(() => run(invite(person)))}>Invitar a ser amigos</button>
}

/** Aceptar o rechazar una invitación */
function Answers({ uid, name, onDone }: { uid: string; name: string; onDone?: () => void }) {
  const [busy, setBusy] = useState(false)
  const reply = (yes: boolean) => {
    setBusy(true)
    void run(answer(uid, yes), yes && <>¡<b>{name}</b> y tú ya sois amigos!</>).then((ok) => { setBusy(false); if (ok) onDone?.() })
  }
  return (
    <div className="friend-answers">
      <button className="btn outline" disabled={busy} onClick={() => reply(false)}>Rechazar</button>
      <button className="btn primary" disabled={busy} onClick={() => reply(true)}>Aceptar</button>
    </div>
  )
}

/** Lo que solo se ve de un amigo: mandarle un gesto, sus últimos tests y dejar de serlo */
function FriendPart({ person, onSend, onClose }: { person: Person; onSend: (k: Gesture) => void; onClose: () => void }) {
  const [tests, setTests] = useState<LastTest[] | null>()
  const [sent, setSent] = useState<Gesture[]>([]), [busy, setBusy] = useState(false), [sure, setSure] = useState(false)
  useEffect(() => {
    let live = true
    void testsOf(person.uid).then((t) => { if (live) setTests(t) }, () => { if (live) setTests(null) })
    return () => { live = false }
  }, [])
  const send = async (k: Gesture) => {
    setBusy(true)
    if (await run(sendGesture(person.uid, k))) { setSent((s) => [...s, k]); onSend(k) }
    setBusy(false)
  }
  return (
    <>
      <h3>Envíale ánimos</h3>
      <div className="gesture-row">
        {GESTURES.map((k) => (
          <button key={k} className="gesture-btn" disabled={busy || sent.includes(k)} onClick={() => void send(k)}><img src={gestureImg(k)} alt="" draggable={false} /><span>{sent.includes(k) ? 'Enviado' : LABEL[k]}</span></button>
        ))}
      </div>
      {sent.length > 0 && <p className="muted person-note" role="status">{person.name} lo verá cuando abra la app.</p>}
      <h3>Sus últimos tests</h3>
      {tests?.length ? (
        <div className="list">
          {tests.map((t) => (
            <div key={t.at} className="list-item static">
              <span className="li-main"><span className="li-title">{t.title}</span><span className="li-sub">{new Date(t.at).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}</span></span>
              <span className={`pct ${t.correct / t.total >= 0.8 ? 'good' : ''}`}>{t.correct}/{t.total}</span>
            </div>
          ))}
        </div>
      ) : <p className="muted">{tests === undefined ? 'Cargando…' : tests === null ? 'No se han podido cargar. Comprueba tu conexión.' : 'Saldrán aquí cuando vuelva a abrir la app.'}</p>}
      <div className="unfriend">
        {sure ? <>
          <p>¿Dejar de ser amigos? {person.name} tampoco te verá a ti.</p>
          <div className="friend-answers">
            <button className="btn outline" onClick={() => setSure(false)}>Cancelar</button>
            <button className="btn danger" disabled={busy} onClick={() => { setBusy(true); void run(unfriend(person.uid)).then((ok) => { setBusy(false); if (ok) onClose() }) }}>Dejar de ser amigos</button>
          </div>
        </> : <button className="link" onClick={() => setSure(true)}>Dejar de ser amigos</button>}
      </div>
    </>
  )
}

/* ---------- invitación recibida ---------- */
/** El gato entrega la carta a otro espíritu, que cambia con quien invita */
function LetterArt({ seed }: { seed: string }) {
  const others = SPIRIT_ARTS.filter((a) => a !== 'neko'), who = others[Math.floor(seeded(`carta/${seed}`)() * others.length)]
  return <div className="letter-art" aria-hidden><img src="./amigos/carta.webp" alt="" draggable={false} /><img src={bodyImg(who)} alt="" draggable={false} /></div>
}

/** Sale sola la primera vez (BadgeNews). Cerrarla no contesta: la invitación espera en Perfil */
export function FriendRequestSheet({ uid, onClose }: { uid: string; onClose: () => void }) {
  const [person] = useState(() => personNow(uid))
  const later = () => { onClose(); showSnack({ text: 'La invitación te espera en Perfil.' }) }
  return (
    <Sheet title="Te han enviado una carta" className="letter-sheet" onClose={later}>
      <LetterArt seed={uid} />
      <div className="letter-who"><PersonPhoto photo={person.photo} /><p><b><bdi>{person.name}</bdi></b> quiere ser tu amigo</p></div>
      <p className="letter-what">Si aceptas, veréis cómo os va a los dos y vuestros últimos tests, y podréis enviaros ánimos.</p>
      <Answers uid={uid} name={person.name} onDone={onClose} />
    </Sheet>
  )
}

/* ---------- Perfil ---------- */
const Requests = ({ list }: { list: Friend[] }) => <>{list.map((r) => (
  <div key={r.uid} className="friend-request">
    <PersonPhoto photo={r.photo} />
    <div><p><b><bdi>{r.name}</bdi></b> quiere ser tu amigo</p><Answers uid={r.uid} name={r.name} /></div>
  </div>
))}</>

/** Burbujas que caben en el carrusel; los demás, en su página */
const BUBBLES = 10
/** Módulo de Perfil */
export function FriendsSection({ onAll, onRanking }: { onAll: () => void; onRanking: () => void }) {
  const { uid, signedIn } = useAccount()
  const { on, friends, requests, from } = useFriends()
  const { ref, floating } = useFloating()
  const [open, setOpen] = useState<Person | null>(null)
  useEffect(() => { void refresh().catch(() => {}) }, [])
  // Con cuenta, hasta que se cargan la primera vez no se sabe si hay alguno
  if (uid && !on) return null
  const none = !friends.length
  return (
    <section ref={ref} className="card-section friends-card">
      <h2>Amigos</h2>
      <Requests list={requests} />
      {none ? (!requests.length && <>
        <LetterArt seed="nadie" />
        <p className="friends-empty">Añade amigos para ver cómo evolucionan.</p>
        {uid && signedIn ? <><button className="btn primary wide" onClick={onRanking}>Buscar en el ranking</button><p className="muted friends-tip">Toca a alguien del ranking para invitarle. Quien cree su cuenta con tu enlace también recibe tu invitación.</p></>
          : <button className="btn primary wide" onClick={() => document.getElementById('cuenta')?.scrollIntoView()}>Crear cuenta o entrar</button>}
      </>) : <>
        <div className="friend-bubbles">
          {friends.slice(0, BUBBLES).map((f) => {
            const got = from(f.uid)
            return (
              <button key={f.uid} className="friend-bubble" onClick={() => setOpen(f)} aria-label={got.length ? `${f.name}. Te ha enviado ${gesturesText(got)}` : f.name}>
                <PersonPhoto photo={f.photo}>{got.length > 0 && <Badge />}</PersonPhoto>
                <span>{f.name}</span>
              </button>
            )
          })}
        </div>
        <button className="btn outline wide" onClick={onAll}>Ver todos tus amigos</button>
      </>}
      {open && <PersonSheet person={open} onClose={() => setOpen(null)} />}
      {floating}
    </section>
  )
}

/** Todos mis amigos */
export function FriendsView({ onBack }: { onBack: () => void }) {
  const { friends, requests, from } = useFriends()
  const { ref, floating } = useFloating()
  const [open, setOpen] = useState<Person | null>(null)
  return (
    <div className="page detail">
      <Header title="Amigos" jp="友達{ともだち}" pinned onBack={onBack} />
      <section ref={ref} className="friends-all">
        <Requests list={requests} />
        {!friends.length && <p className="friends-empty">Añade amigos para ver cómo evolucionan.</p>}
        <div className="list">
          {friends.map((f) => {
            const got = from(f.uid)
            return (
              <button key={f.uid} className="list-item friend-row" onClick={() => setOpen(f)}>
                <PersonPhoto photo={f.photo}>{got.length > 0 && <Badge />}</PersonPhoto>
                <span className="li-main"><span className="li-title"><Name>{f.name}</Name></span><span className="li-sub">{got.length ? `Te ha enviado ${gesturesText(got)}` : `Racha: ${days(f.streak)} · Nv. ${f.level}`}</span></span>
                <span className="friend-xp"><Xp n={f.xp} /></span>
                <Chev />
              </button>
            )
          })}
        </div>
      </section>
      {open && <PersonSheet person={open} onClose={() => setOpen(null)} />}
      {floating}
    </div>
  )
}
