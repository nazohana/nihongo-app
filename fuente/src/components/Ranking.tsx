import { useMemo } from 'react'
import { photoImg } from '../lib/appIcon'
import { addMonths, badgeInfo, dayName, frameFor, monthName, monthWord } from '../lib/badges'
import { entryOf, ME, PRIZES, standings, type Entry, type Placed } from '../lib/ranking'
import { useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { lastDay } from '../lib/year'
import { FramedPhoto } from './Badges'
import { PEARL } from './Pearls'
import { Header } from './ui'
import './ranking.css'

const days = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`

function useMyEntry(): Entry {
  const month = useToday().slice(0, 7)
  const s = useStore((x) => x)
  return useMemo(() => entryOf(s, month), [s, month])
}

export function RankingView() {
  const month = useToday().slice(0, 7)
  const me = useMyEntry()
  return (
    <div className="page">
      <Header title="Ranking" jp="ランキング" />
      <Prizes month={month} />
      <section className="card-section">
        <h2 className="ranking-month">{monthName(month)}</h2>
        <p className="muted">Gana quien consiga más experiencia este mes. Si hay empate, cuenta la mejor racha y después el nivel.</p>
        <RankList rows={standings(me)} />
      </section>
    </div>
  )
}

/** Qué se gana en cada puesto */
function Prizes({ month }: { month: string }) {
  return (
    <section className="prizes" aria-labelledby="prizes-title">
      <h2 id="prizes-title">Premios del mes</h2>
      <p>El ranking acaba el {dayName(lastDay(month))}. Según tu puesto, recibes un omamori especial con perlas y un marco que tu foto lleva todo {monthWord(addMonths(month, 1))}.</p>
      <ol>
        {PRIZES.map((f) => (
          <li key={f.tier}>
            <span className="prize-place">{f.place}.º</span>
            <FramedPhoto tier={f.tier} />
            <b>{f.tier}</b>
            <span className="prize-pearls" aria-label={`${f.pearls} perlas`}><img src={PEARL} alt="" />{f.pearls}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function RankList({ rows }: { rows: Placed[] }) {
  return (
    <>
      <ol className="ranking-list">{rows.map((r) => <RankRow key={r.id} e={r} />)}</ol>
      {rows.some((r) => r.bot) && <p className="muted">Te acompañan personajes de anime, que cambian cada mes.</p>}
    </>
  )
}

function RankRow({ e }: { e: Placed }) {
  // El marco que ganaría si el mes acabara ahora. Una leyenda lleva siempre el suyo.
  const prize = frameFor(e.xp ? e.place : undefined)
  const { ring } = (e.photo.startsWith('leyenda/') && badgeInfo(e.photo)) || prize
  const me = e.id === ME
  return (
    <li className={`rank-row ${e.place <= 3 ? `top-${e.place}` : ''} ${me ? 'me' : ''}`} aria-current={me || undefined}>
      <span className="rank-place"><span className="sr-only">Puesto </span>{e.place}</span>
      <span className="medal rank-photo" aria-hidden>
        <img className="medal-art" src={photoImg(e.photo)} alt="" loading="lazy" draggable={false} onError={(ev) => { ev.currentTarget.onerror = null; ev.currentTarget.src = photoImg() }} />
        <img className="medal-ring" src={ring} alt="" loading="lazy" draggable={false} />
      </span>
      <span className="rank-main"><b><bdi>{e.name}</bdi>{me && <em>Tú</em>}</b><small>Racha: {days(e.streak)} · Nv. {e.level}</small></span>
      <span className="rank-xp">{e.xp.toLocaleString('es-ES')} XP{prize.place && <small>{prize.tier}</small>}</span>
    </li>
  )
}
