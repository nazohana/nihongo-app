import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { accountDb, accountsEnabled, useAccount } from '../lib/account'
import { Clouds } from './Clouds'
import { Face } from './Face'
import { addMonths, badgeInfo, dayName, frameFor, frameName, monthWord, type Tier } from '../lib/badges'
import { entryOf, ME, PRIZES, standings, useMyFrame, type Entry, type Placed, type Row } from '../lib/ranking'
import { loadPeople } from '../lib/rankingCloud'
import { Name } from './Name'
import { patternOf } from '../lib/pattern'
import { clipName, DEFAULT_NAME, joinRanking, useStore } from '../lib/store'
import { syncNow } from '../lib/sync'
import { useToday } from '../lib/today'
import { lastDay } from '../lib/year'
import { FramedPhoto } from './Badges'
import { Deadline } from './Deadline'
import { COLOR } from './Omamori'
import { OmamoriArt } from './LevelPath'
import type { StartQuiz } from '../App'
import { duelAsks, liveDuel, whyNot } from '../lib/duels'
import { DuelSheet } from './Duels'
import { Sheet } from './Sheet'
import { Header, Xp, XpIcon } from './ui'
import './ranking.css'

const frameTitle = (tier: Tier) => frameName(tier).replace('m', 'M')
const days = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`

function useMyEntry(): Entry {
  const month = useToday().slice(0, 7)
  const s = useStore((x) => x)
  return useMemo(() => entryOf(s, month), [s, month])
}

/** Sube al llegar desde la misión del duelo: un globo enseña dónde se reta */
const Dare = createContext(0)
const DARE_MS = 6000

/** Como el de «Añade tu nombre» de Perfil, sobre el «Retar» de un rival. Se va solo o al tocar en cualquier sitio. */
function DareTip({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    ref.current!.closest('.rank-row')!.scrollIntoView({ block: 'center' })
    const t = setTimeout(onDone, DARE_MS)
    document.addEventListener('pointerdown', onDone)
    return () => { clearTimeout(t); document.removeEventListener('pointerdown', onDone) }
  }, [])
  return <span className="name-tip rank-tip" role="status" ref={ref}>Reta a otros jugadores aquí</span>
}

export function RankingView({ onAccount, onProfile, start, dare }: { onAccount: () => void; onProfile: () => void; start: StartQuiz; dare: number }) {
  const a = useAccount()
  const month = useToday().slice(0, 7)
  const me = useMyEntry()
  const duels = useStore((s) => s.duels)
  const [info, setInfo] = useState(false)
  const [rival, setRival] = useState<Placed | null>(null)
  const closeRival = useCallback(() => setRival(null), [])
  const close = useCallback(() => setInfo(false), [])
  return (
    <Dare.Provider value={dare}>
    <div className="page">
      <Header title="Ranking" jp="ランキング" />
      <PrizeBanner month={month} onMore={() => setInfo(true)} />
      <section className="card-section">
        <h2 className="ranking-title">Sube en el ranking y gana premios</h2>
        <Deadline last={lastDay(month)} />
        {a.uid && a.signedIn ? <Online uid={a.uid} me={me} onPick={setRival} /> : (
          <>
            <RankList rows={standings(me, duels)} onPick={setRival} />
            {accountsEnabled && (
              <div className="ranking-join">
                <h3>{a.uid ? 'Tu sesión ha caducado' : 'Compite con otras personas'}</h3>
                <p>{a.uid ? 'Vuelve a entrar en tu cuenta para ver a los demás.' : 'Crea una cuenta gratis para verlas en el ranking. Tu progreso de este dispositivo pasa a ella.'}</p>
                <button className="btn primary" onClick={onAccount}>{a.uid ? 'Volver a entrar' : 'Crear cuenta o entrar'}</button>
              </div>
            )}
          </>
        )}
      </section>
      {info && <PrizeSheet month={month} onClose={close} />}
      {rival && <DuelSheet rival={rival} onClose={closeRival} onProfile={onProfile} start={start} />}
    </div>
    </Dare.Provider>
  )
}

const online = () => navigator.onLine !== false
const onNetwork = (l: () => void) => {
  window.addEventListener('online', l); window.addEventListener('offline', l)
  return () => { window.removeEventListener('online', l); window.removeEventListener('offline', l) }
}

/** Con cuenta: las demás personas y yo. */
function Online({ uid, me, onPick }: { uid: string; me: Entry; onPick: (r: Placed) => void }) {
  const { rankingFailed } = useAccount()
  const duels = useStore((s) => s.duels)
  const net = useSyncExternalStore(onNetwork, online)
  const [people, setPeople] = useState<Row[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)

  useEffect(() => { void syncNow() }, [me.month]) // pone al día mi entrada
  useEffect(() => {
    const db = accountDb()
    if (!net || !db) return
    let on = true
    setFailed(false)
    loadPeople(db, uid, me).then((p) => on && setPeople(p), () => on && setFailed(true))
    return () => { on = false }
  }, [net, uid, me.month, me.score, tries])

  const rows = people?.filter((r) => r.month === me.month) ?? []
  const all = standings(me, duels, rows)
  const retry = () => { setTries((n) => n + 1); void syncNow() }
  return (
    <>
      {!net && <p className="ranking-note" role="status">{people ? 'Sin conexión: puede que esta lista no esté al día.' : 'Sin conexión: de momento no ves a las demás personas. Lo que estudies ahora contará cuando vuelva.'}</p>}
      {net && (failed || rankingFailed) && (
        <div className="ranking-note" role="status">
          <p>{failed ? 'No se ha podido cargar a los demás.' : 'No se ha podido actualizar tu entrada en el ranking.'} Tu progreso está a salvo.</p>
          <button className="btn" onClick={retry}>Reintentar</button>
        </div>
      )}
      {net && !people && !failed ? <RankSkeleton />
        : <RankList rows={all} onPick={onPick} />}
    </>
  )
}

/** Aviso, una sola vez, a quien ya tenía cuenta o había pedido no salir. Hasta que lo ve no se publica nada suyo. */
export function RankingNotice({ onClose }: { onClose: () => void }) {
  const name = useStore((s) => s.name) || DEFAULT_NAME
  const close = () => { joinRanking(); onClose() }
  return (
    <Sheet title="Ahora sales en el ranking" onClose={close}>
      <p className="notice-text">En el ranking salen todas las personas con cuenta. Las demás verán tu nombre (<b><bdi>{clipName(name)}</bdi></b>), tu foto, tu nivel, tu experiencia y tu mejor racha del mes. Nunca tu correo.</p>
      <p className="notice-text">Puedes cambiar tu nombre y tu foto cuando quieras en Perfil.</p>
      <button className="btn primary wide" onClick={close}>Entendido</button>
    </Sheet>
  )
}

/** Lo que se gana este mes: asoma un cuarto del marco de platino y, delante, el omamori dorado */
function PrizeBanner({ month, onMore }: { month: string; onMore: () => void }) {
  return (
    <section className="prize-banner" style={patternOf('t05')} aria-labelledby="prize-title">
      <div className="prize-text">
        <p>Premios de {monthWord(month)}</p>
        <h2 id="prize-title">Gana un marco y un omamori</h2>
        <button className="btn primary" onClick={onMore}>Más información</button>
      </div>
      <img className="prize-ring big" src="./badges/platino-cuarto.webp" alt="" draggable={false} />
      <span className="banner-omamori">
        <img src="./shop/omamori-oro.webp" alt="" draggable={false} />
        <img src="./shop/lazo-oro.webp" alt="" draggable={false} />
      </span>
    </section>
  )
}

const PLACES = ['primer', 'segundo', 'tercer']

/** Todos los premios, explicados */
function PrizeSheet({ month, onClose }: { month: string; onClose: () => void }) {
  const next = monthWord(addMonths(month, 1))
  return (
    <Sheet title={`Premios de ${monthWord(month)}`} onClose={onClose}>
      <p className="prize-intro">Tienes hasta el {dayName(lastDay(month))}. Si acabas en uno de los tres primeros puestos, al empezar {next} recibes un marco para tu foto, un omamori y experiencia.</p>
      <ol className="prize-list">
        {PRIZES.map((f, i) => (
          <li key={f.tier}>
            <FramedPhoto tier={f.tier} />
            <div>
              <b><span>{f.place}.º</span> {frameTitle(f.tier)}</b>
              <p>Acaba {monthWord(month)} en el {PLACES[i]} puesto y tu foto lo llevará todo {next}.</p>
              <span className="prize-extra"><OmamoriArt className="prize-omamori" color={f.omamori} />Un omamori {COLOR[f.omamori]}</span>
              <span className="prize-extra"><span className="prize-xp"><XpIcon /></span>{f.xp} puntos de experiencia</span>
            </div>
          </li>
        ))}
        <li className="basic">
          <FramedPhoto tier="bronce" />
          <div>
            <b>{frameTitle('bronce')}</b>
            <p>Es el que llevas si no ganas ninguno de los otros. Los que ganas se ponen solos y te duran un mes: después vuelves a este, a no ser que ganes otro.</p>
          </div>
        </li>
      </ol>
      <h3>Cómo se gana</h3>
      <p>Cada acierto en un test te suma experiencia, y en los duelos ganas o pierdes puntos. Si empatas con alguien, cuenta la mejor racha del mes y después el nivel. El día 1 vuelves a empezar de cero: la experiencia de los premios sube tu nivel, pero no cuenta para el ranking.</p>
    </Sheet>
  )
}

/** La lista mientras se carga: sus filas en gris, de una en una (skeleton.css) */
const RankSkeleton = () => (
  <ol className="ranking-list" role="status" aria-label="Cargando el ranking">
    {Array.from({ length: 6 }, (_, i) => (
      <li key={i} className="rank-row" data-sk="" style={{ '--sk': i } as CSSProperties} aria-hidden>
        <span className="rank-place" />
        <span className="medal rank-photo" />
        <span className="rank-main"><b>{'Nombre'.padEnd(8 + (i * 5) % 7, 'n')}</b><small>Racha: 9 días · Nv. 8</small></span>
        <span className="rank-xp"><b>2.990 XP</b></span>
      </li>
    ))}
  </ol>
)

function RankList({ rows, onPick }: { rows: Placed[]; onPick: (r: Placed) => void }) {
  const dare = useContext(Dare), duels = useStore((s) => s.duels)
  const [seen, setSeen] = useState(0)
  // El rival más cercano al que se puede retar; el primero no, que el globo taparía el título
  const mine = rows.findIndex((r) => r.id === ME), far = (r: Placed) => Math.abs(rows.indexOf(r) - mine)
  // Con un reto suyo por contestar también sale: al tocar a un rival se dice cómo
  const live = liveDuel(duels), asked = !!live && duelAsks(live)
  const target = dare > seen ? rows.slice(1).filter((r) => r.bot && (asked || !whyNot(duels, r))).sort((a, b) => far(a) - far(b))[0]?.id : undefined
  return (
    <ol className="ranking-list">{rows.map((r) => <RankRow key={r.id} e={r} onPick={onPick} tip={r.id === target && <DareTip key={dare} onDone={() => setSeen(dare)} />} />)}</ol>
  )
}

function RankRow({ e, onPick, tip }: { e: Placed; onPick: (r: Placed) => void; tip: ReactNode }) {
  const me = e.id === ME
  /** Los duelos entre personas aún no existen (lib/duels.ts) */
  const duel = !!e.bot
  // El mío es el que gané el mes pasado; los rivales son nuevos cada mes, así que llevan el básico. Una leyenda lleva siempre el suyo.
  const mine = useMyFrame()
  const { tier, ring } = (e.photo.startsWith('leyenda/') && badgeInfo(e.photo)) || (me ? mine : frameFor())
  return (
    <li className={`rank-row ${e.place <= 3 ? `top-${e.place}` : ''} ${me ? 'me' : ''}`} aria-current={me || undefined}>
      <span className="rank-place"><span className="sr-only">Puesto </span>{e.place}</span>
      <span className="medal rank-photo" aria-hidden>
        <Face photo={e.photo} tier={tier} />
        <img className="medal-ring" src={ring} alt="" loading="lazy" draggable={false} />
        <Clouds photo={e.photo} />
      </span>
      <span className="rank-main"><b><Name>{e.name}</Name>{me && <em>Tú</em>}</b><small>Racha: {days(e.streak)} · Nv. {e.level}</small></span>
      <span className="rank-xp"><Xp n={e.xp} />{duel && <small aria-hidden>Retar ›</small>}{tip}</span>
      {duel && <button className="rank-hit" onClick={() => onPick(e)} aria-label={`Retar a ${e.name} a un duelo`} />}
    </li>
  )
}
