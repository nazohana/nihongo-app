import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { accountDb, accountsEnabled, useAccount } from '../lib/account'
import { photoImg } from '../lib/photo'
import { addMonths, badgeInfo, dayName, frameFor, frameName, monthWord, type Tier } from '../lib/badges'
import { entryOf, ME, PRIZES, standings, useMyFrame, type Entry, type Placed } from '../lib/ranking'
import { COUNT_MAX, loadPeople, TOP, type People } from '../lib/rankingCloud'
import { Name } from './Name'
import { clipName, DEFAULT_NAME, setRanking, useStore } from '../lib/store'
import { syncNow } from '../lib/sync'
import { useToday } from '../lib/today'
import { lastDay } from '../lib/year'
import { FramedPhoto } from './Badges'
import { Deadline } from './Deadline'
import { PEARL } from './Pearls'
import type { StartQuiz } from '../App'
import { DuelSheet } from './Duels'
import { Sheet } from './Sheet'
import { Header } from './ui'
import './ranking.css'

const frameTitle = (tier: Tier) => frameName(tier).replace('m', 'M')
const days = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`

function useMyEntry(): Entry {
  const month = useToday().slice(0, 7)
  const s = useStore((x) => x)
  return useMemo(() => entryOf(s, month), [s, month])
}

export function RankingView({ onAccount, start }: { onAccount: () => void; start: StartQuiz }) {
  const a = useAccount()
  const month = useToday().slice(0, 7)
  const me = useMyEntry()
  const duels = useStore((s) => s.duels)
  const [info, setInfo] = useState(false)
  const [rival, setRival] = useState<Placed | null>(null)
  const closeRival = useCallback(() => setRival(null), [])
  const close = useCallback(() => setInfo(false), [])
  return (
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
      {rival && <DuelSheet rival={rival} onClose={closeRival} start={start} />}
    </div>
  )
}

const online = () => navigator.onLine !== false
const onNetwork = (l: () => void) => {
  window.addEventListener('online', l); window.addEventListener('offline', l)
  return () => { window.removeEventListener('online', l); window.removeEventListener('offline', l) }
}

/** Con cuenta: las demás personas y yo. */
function Online({ uid, me, onPick }: { uid: string; me: Entry; onPick: (r: Placed) => void }) {
  const { ranking: published, rankingFailed } = useAccount()
  const out = useStore((s) => s.ranking === false)
  const duels = useStore((s) => s.duels)
  const net = useSyncExternalStore(onNetwork, online)
  const [people, setPeople] = useState<People | null>(null)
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
  }, [net, uid, me.score, tries])

  const rows = people?.rows.filter((r) => r.month === me.month) ?? []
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
      {net && !people && !failed ? <p className="ranking-note muted" role="status">Cargando…</p>
        : people?.myPlace ? (
          <>
            <RankList rows={all.filter((r) => r.id !== ME)} onPick={onPick} />
            <p className="muted ranking-gap">Se ven los {TOP} primeros. Tu puesto:</p>
            <ol className="ranking-list"><RankRow e={{ ...me, id: ME, place: people.myPlace }} onPick={onPick} /></ol>
          </>
        ) : <RankList rows={all} onPick={onPick} />}
      {out && <p className="muted" role="status">{published ? 'Tu entrada se borrará en cuanto vuelva la conexión.' : 'Has elegido no aparecer: tu puesto solo lo ves tú. Puedes cambiarlo en los ajustes de Perfil.'}</p>}
    </>
  )
}

/** Aviso, una sola vez, a quien ya tenía cuenta. Hasta que lo ve no se publica nada suyo. */
export function RankingNotice({ onClose }: { onClose: () => void }) {
  const name = useStore((s) => s.name) || DEFAULT_NAME
  return (
    <Sheet title="Ahora sales en el ranking" onClose={onClose}>
      <p className="notice-text">Las demás personas con cuenta verán tu nombre (<b><bdi>{clipName(name)}</bdi></b>), tu foto, tu nivel, tu experiencia y tu mejor racha del mes. Nunca tu correo.</p>
      <p className="notice-text">Puedes cambiarlo cuando quieras en los ajustes de Perfil.</p>
      <button className="btn primary wide" onClick={onClose}>Entendido</button>
      <button className="link notice-out" onClick={() => { setRanking(false); onClose() }}>No quiero aparecer</button>
    </Sheet>
  )
}

/** Los tres marcos que se ganan este mes: el primero asoma un cuarto; el segundo, la mitad, y el tercero se ve entero */
function PrizeBanner({ month, onMore }: { month: string; onMore: () => void }) {
  return (
    <section className="prize-banner" aria-labelledby="prize-title">
      <div className="prize-text">
        <p>Premios de {monthWord(month)}</p>
        <h2 id="prize-title">Gana un marco para tu foto</h2>
        <button className="btn primary" onClick={onMore}>Más información</button>
      </div>
      <img className="prize-ring big" src="./badges/platino-cuarto.webp" alt="" draggable={false} />
      <span className="prize-ring half"><img src="./badges/diamante-6.webp" alt="" draggable={false} /></span>
      <img className="prize-ring small" src="./badges/oro-6.webp" alt="" draggable={false} />
    </section>
  )
}

const PLACES = ['primer', 'segundo', 'tercer']

/** Todos los premios, explicados */
function PrizeSheet({ month, onClose }: { month: string; onClose: () => void }) {
  const next = monthWord(addMonths(month, 1))
  return (
    <Sheet title={`Premios de ${monthWord(month)}`} onClose={onClose}>
      <p className="prize-intro">Tienes hasta el {dayName(lastDay(month))}. Si acabas en uno de los tres primeros puestos, recibes un omamori especial con tu marco y tus perlas.</p>
      <ol className="prize-list">
        {PRIZES.map((f, i) => (
          <li key={f.tier}>
            <FramedPhoto tier={f.tier} />
            <div>
              <b><span>{f.place}.º</span> {frameTitle(f.tier)}</b>
              <p>Acaba {monthWord(month)} en el {PLACES[i]} puesto y lo llevarás en tu foto todo {next}.</p>
              <span className="prize-pearls"><img src={PEARL} alt="" />{f.pearls} perlas</span>
            </div>
          </li>
        ))}
        <li className="basic">
          <FramedPhoto tier="bronce" />
          <div>
            <b>{frameTitle('bronce')}</b>
            <p>Es el que llevas si no ganas ninguno de los otros. Los que ganas te duran un mes: después vuelves a este, a no ser que ganes otro.</p>
          </div>
        </li>
      </ol>
      <h3>Cómo se gana</h3>
      <p>Cada acierto en un test te suma experiencia, y en los duelos ganas o pierdes puntos. Si empatas con alguien, cuenta la mejor racha del mes y después el nivel. El día 1 vuelves a empezar de cero.</p>
    </Sheet>
  )
}

function RankList({ rows, onPick }: { rows: Placed[]; onPick: (r: Placed) => void }) {
  return (
    <ol className="ranking-list">{rows.map((r) => <RankRow key={r.id} e={r} onPick={onPick} />)}</ol>
  )
}

function RankRow({ e, onPick }: { e: Placed; onPick: (r: Placed) => void }) {
  const me = e.id === ME
  /** Los duelos entre personas aún no existen (lib/duels.ts) */
  const duel = !!e.bot
  // El mío es el que gané el mes pasado; los rivales son nuevos cada mes, así que llevan el básico. Una leyenda lleva siempre el suyo.
  const mine = useMyFrame()
  const { ring } = (e.photo.startsWith('leyenda/') && badgeInfo(e.photo)) || (me ? mine : frameFor())
  return (
    <li className={`rank-row ${e.place <= 3 ? `top-${e.place}` : ''} ${me ? 'me' : ''}`} aria-current={me || undefined}>
      <span className="rank-place"><span className="sr-only">Puesto </span>{e.place > COUNT_MAX ? `+${COUNT_MAX}` : e.place}</span>
      <span className="medal rank-photo" aria-hidden>
        <img className="medal-art" src={photoImg(e.photo)} alt="" loading="lazy" draggable={false} onError={(ev) => { ev.currentTarget.onerror = null; ev.currentTarget.src = photoImg() }} />
        <img className="medal-ring" src={ring} alt="" loading="lazy" draggable={false} />
      </span>
      <span className="rank-main"><b><Name>{e.name}</Name>{me && <em>Tú</em>}</b><small>Racha: {days(e.streak)} · Nv. {e.level}</small></span>
      <span className="rank-xp">{e.xp.toLocaleString('es-ES')} XP{duel && <small aria-hidden>Retar ›</small>}</span>
      {duel && <button className="rank-hit" onClick={() => onPick(e)} aria-label={`Retar a ${e.name} a un duelo`} />}
    </li>
  )
}
