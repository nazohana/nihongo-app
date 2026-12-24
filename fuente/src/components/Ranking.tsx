import { useCallback, useMemo, useState } from 'react'
import { photoImg } from '../lib/appIcon'
import { addMonths, badgeInfo, dayName, frameFor, frameName, monthName, monthWord, type Tier } from '../lib/badges'
import { entryOf, ME, PRIZES, standings, useMyFrame, type Entry, type Placed } from '../lib/ranking'
import { useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { lastDay } from '../lib/year'
import { FramedPhoto } from './Badges'
import { PEARL } from './Pearls'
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

export function RankingView() {
  const month = useToday().slice(0, 7)
  const me = useMyEntry()
  const [info, setInfo] = useState(false)
  const close = useCallback(() => setInfo(false), [])
  return (
    <div className="page">
      <Header title="Ranking" jp="ランキング" />
      <PrizeBanner month={month} onMore={() => setInfo(true)} />
      <section className="card-section">
        <h2 className="ranking-month">{monthName(month)}</h2>
        <p className="muted">Gana quien consiga más experiencia este mes. Si hay empate, cuenta la mejor racha y después el nivel.</p>
        <RankList rows={standings(me)} />
      </section>
      {info && <PrizeSheet month={month} onClose={close} />}
    </div>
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

const WINNER = ['Quien más experiencia gane en el mes.', 'Para el segundo puesto.', 'Para el tercer puesto.']

/** Todos los premios, explicados */
function PrizeSheet({ month, onClose }: { month: string; onClose: () => void }) {
  const next = monthWord(addMonths(month, 1))
  return (
    <Sheet title={`Premios de ${monthWord(month)}`} onClose={onClose}>
      <p className="prize-intro">El ranking acaba el {dayName(lastDay(month))}. Los tres primeros reciben un omamori especial con su marco y sus perlas.</p>
      <ol className="prize-list">
        {PRIZES.map((f, i) => (
          <li key={f.tier}>
            <FramedPhoto tier={f.tier} />
            <div>
              <b><span>{f.place}.º</span> {frameTitle(f.tier)}</b>
              <p>{WINNER[i]} Tu foto lo lleva todo {next}.</p>
              <span className="prize-pearls"><img src={PEARL} alt="" />{f.pearls} perlas</span>
            </div>
          </li>
        ))}
        <li className="basic">
          <FramedPhoto tier="bronce" />
          <div>
            <b>{frameTitle('bronce')}</b>
            <p>El que llevan todos los demás. Un marco ganado dura un mes: después vuelve este, si no ganas otro.</p>
          </div>
        </li>
      </ol>
      <h3>Cómo se gana</h3>
      <p>Cada acierto en un test suma experiencia. Si hay empate, cuenta la mejor racha del mes y después el nivel. El día 1 todos empiezan de cero.</p>
    </Sheet>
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
      <span className="rank-xp">{e.xp.toLocaleString('es-ES')} XP</span>
    </li>
  )
}
