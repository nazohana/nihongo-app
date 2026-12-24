import { useCallback, useMemo, useState } from 'react'
import { photoImg } from '../lib/photo'
import { addMonths, badgeInfo, dayName, frameFor, frameName, monthWord, type Tier } from '../lib/badges'
import { endOf, entryOf, ME, PRIZES, standings, useMyFrame, type Entry, type Placed } from '../lib/ranking'
import { useStore } from '../lib/store'
import { timeLeft, useNow, useToday } from '../lib/today'
import { lastDay } from '../lib/year'
import { FramedPhoto } from './Badges'
import { PEARL } from './Pearls'
import { DuelSheet } from './Duels'
import { Sheet } from './Sheet'
import { Header } from './ui'
import './ranking.css'

const frameTitle = (tier: Tier) => frameName(tier).replace('m', 'M')
const DAY = 24 * 60 * 60 * 1000
const days = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`

function useMyEntry(): Entry {
  const month = useToday().slice(0, 7)
  const s = useStore((x) => x)
  return useMemo(() => entryOf(s, month), [s, month])
}

export function RankingView() {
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
        <MonthEnd month={month} />
        <RankList rows={standings(me, duels)} onPick={setRival} />
      </section>
      {info && <PrizeSheet month={month} onClose={close} />}
      {rival && <DuelSheet rival={rival} onClose={closeRival} />}
    </div>
  )
}

/** Cuándo acaba el ranking del mes: en rojo si quedan menos de 3 días y, el último día, con las horas que faltan */
function MonthEnd({ month }: { month: string }) {
  const left = endOf(month).getTime() - useNow()
  return <p className={`muted ranking-end ${left < 3 * DAY ? 'soon' : ''}`}>{left < DAY ? timeLeft(left) : `Hasta el ${dayName(lastDay(month))}`}</p>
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
  // El mío es el que gané el mes pasado; los rivales son nuevos cada mes, así que llevan el básico. Una leyenda lleva siempre el suyo.
  const mine = useMyFrame()
  const { ring } = (e.photo.startsWith('leyenda/') && badgeInfo(e.photo)) || (me ? mine : frameFor())
  return (
    <li className={`rank-row ${e.place <= 3 ? `top-${e.place}` : ''} ${me ? 'me' : ''}`} aria-current={me || undefined}>
      <span className="rank-place"><span className="sr-only">Puesto </span>{e.place}</span>
      <span className="medal rank-photo" aria-hidden>
        <img className="medal-art" src={photoImg(e.photo)} alt="" loading="lazy" draggable={false} onError={(ev) => { ev.currentTarget.onerror = null; ev.currentTarget.src = photoImg() }} />
        <img className="medal-ring" src={ring} alt="" loading="lazy" draggable={false} />
      </span>
      <span className="rank-main"><b><bdi>{e.name}</bdi>{me && <em>Tú</em>}</b><small>Racha: {days(e.streak)} · Nv. {e.level}</small></span>
      <span className="rank-xp">{e.xp.toLocaleString('es-ES')} XP{!me && <small aria-hidden>Retar ›</small>}</span>
      {!me && <button className="rank-hit" onClick={() => onPick(e)} aria-label={`Retar a ${e.name} a un duelo`} />}
    </li>
  )
}
