import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { accountDb, accountsEnabled, useAccount } from '../lib/account'
import { Clouds } from './Clouds'
import { Face } from './Face'
import { addMonths, dayName, frameFor, frameName, monthWord, type Frame, type Tier } from '../lib/badges'
import { entryOf, ME, PRIZES, standings, useMyFrame, type Entry, type Placed, type Row } from '../lib/ranking'
import { loadPeople } from '../lib/rankingCloud'
import { Name } from './Name'
import { patternOf } from '../lib/pattern'
import { useStore } from '../lib/store'
import { syncNow } from '../lib/sync'
import { useToday } from '../lib/today'
import { lastDay } from '../lib/year'
import { FramedPhoto } from './Badges'
import { Deadline } from './Deadline'
import { COLOR } from './Omamori'
import { OmamoriArt } from './LevelPath'
import type { StartQuiz } from '../App'
import { whyNot } from '../lib/duels'
import { DuelSheet } from './Duels'
import { PersonSheet } from './Friends'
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
  /** De quién se ve la ficha */
  const [person, setPerson] = useState<Placed | null>(null)
  const closePerson = useCallback(() => setPerson(null), [])
  const picks: Picks = { open: setPerson, dare: setRival }
  const close = useCallback(() => setInfo(false), [])
  return (
    <Dare.Provider value={dare}>
    <div className="page">
      <Header title="Ranking" jp="ランキング" />
      <PrizeBanner month={month} onMore={() => setInfo(true)} />
      <section className="card-section">
        <h2 className="ranking-title">Sube en el ranking y gana premios</h2>
        <Deadline last={lastDay(month)} />
        {a.uid && a.signedIn ? <Online uid={a.uid} me={me} picks={picks} /> : (
          <>
            <RankList rows={standings(me, duels)} picks={picks} />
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
      {person && <PersonSheet person={{ ...person, uid: person.id.replace(/_[01]$/, '') }} place={person.place} duel={person.bot ? () => { setPerson(null); setRival(person) } : undefined} onClose={closePerson} />}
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
function Online({ uid, me, picks }: { uid: string; me: Entry; picks: Picks }) {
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
        : <RankList rows={all} picks={picks} />}
    </>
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
            <p>Es el que llevas si no ganas ninguno de los otros. Los que ganas se ponen solos y te duran un mes: después vuelves a este, a no ser que ganes otro. Si llevas el marco de un año, lo que cambia es su metal. Puedes elegir cuál llevar tocando tu foto en Perfil.</p>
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

/** Lo que se puede hacer con los demás: abrir su ficha o, si es un rival, ir directo al reto */
interface Picks { open: (r: Placed) => void; dare: (r: Placed) => void }

function RankList({ rows, picks }: { rows: Placed[]; picks: Picks }) {
  const dare = useContext(Dare), duels = useStore((s) => s.duels)
  const [seen, setSeen] = useState(0)
  // El rival más cercano al que se puede retar; el primero no, que el globo taparía el título
  const mine = rows.findIndex((r) => r.id === ME), far = (r: Placed) => Math.abs(rows.indexOf(r) - mine)
  const target = dare > seen ? rows.slice(1).filter((r) => r.bot && !whyNot(duels, r)).sort((a, b) => far(a) - far(b))[0]?.id : undefined
  return (
    <ol className="ranking-list">{rows.map((r) => <RankRow key={r.id} e={r} picks={picks} tip={r.id === target && <DareTip key={dare} onDone={() => setSeen(dare)} />} />)}</ol>
  )
}

function RankRow({ e, picks, tip }: { e: Placed; picks: Picks; tip: ReactNode }) {
  const me = e.id === ME
  /** Los duelos entre personas aún no existen (lib/duels.ts) */
  const duel = !!e.bot
  // El mío es el que llevo puesto; los rivales son nuevos cada mes, así que llevan el básico
  const mine = useMyFrame()
  const { tier, ring, hole }: Frame = me ? mine : frameFor()
  return (
    <li className={`rank-row ${e.place <= 3 ? `top-${e.place}` : ''} ${me ? 'me' : ''}`} aria-current={me || undefined}>
      <span className="rank-place"><span className="sr-only">Puesto </span>{e.place}</span>
      <span className="medal rank-photo" aria-hidden>
        <Face photo={e.photo} tier={tier} hole={hole} />
        <img className="medal-ring" src={ring} alt="" loading="lazy" draggable={false} />
        <Clouds photo={e.photo} />
      </span>
      <span className="rank-main"><b><Name>{e.name}</Name>{me && <em>Tú</em>}</b><small>Racha: {days(e.streak)} · Nv. {e.level}</small></span>
      <span className="rank-xp"><Xp n={e.xp} />{!me && !duel && <small className="rank-see" aria-hidden>Ver ›</small>}{duel && <button className="rank-dare" onClick={() => picks.dare(e)} aria-label={`Retar a ${e.name} a un duelo`}>Retar ›</button>}{tip}</span>
      {!me && <button className="rank-hit" onClick={() => picks.open(e)} aria-label={`Ver la ficha de ${e.name}`} />}
    </li>
  )
}
