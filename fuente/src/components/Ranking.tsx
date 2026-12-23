import { useMemo } from 'react'
import { photoImg } from '../lib/appIcon'
import { badgeInfo, frameFor, monthName } from '../lib/badges'
import { entryOf, ME, standings, type Entry, type Placed } from '../lib/ranking'
import { useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { Header, Icon } from './ui'
import './ranking.css'

const days = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`

/** Entrada a Rankings, en Perfil */
export function RankingBanner({ onOpen }: { onOpen: () => void }) {
  const month = monthName(useToday().slice(0, 7))
  return (
    <button className="ranking-banner" onClick={onOpen}>
      <Icon name="trofeo" size={64} />
      <span className="ranking-banner-text"><b>Rankings</b><span>Compara tu nivel y tu racha de {month}</span></span>
      <span aria-hidden>›</span>
    </button>
  )
}

function useMyEntry(): Entry {
  const month = useToday().slice(0, 7)
  const s = useStore((x) => x)
  return useMemo(() => entryOf(s, month), [s, month])
}

export function RankingView({ onBack }: { onBack: () => void }) {
  const month = useToday().slice(0, 7)
  const me = useMyEntry()
  return (
    <div className="page">
      <Header title="Rankings" jp="ランキング" onBack={onBack} />
      <section className="card-section">
        <h2 className="ranking-month">{monthName(month)}</h2>
        <p className="muted">Se ordena por el nivel del mes y, si hay empate, por la mejor racha del mes. El día 1 de cada mes todos empiezan de cero.</p>
        <RankList rows={standings(me)} />
      </section>
    </div>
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
  // Como en Perfil: una leyenda lleva su propio marco; el resto, el del nivel
  const { ring } = (e.photo.startsWith('leyenda/') && badgeInfo(e.photo)) || frameFor(e.level)
  const me = e.id === ME
  return (
    <li className={`rank-row ${e.place <= 3 ? `top-${e.place}` : ''} ${me ? 'me' : ''}`} aria-current={me || undefined}>
      <span className="rank-place"><span className="sr-only">Puesto </span>{e.place}</span>
      <span className="medal rank-photo" aria-hidden>
        <img className="medal-art" src={photoImg(e.photo)} alt="" loading="lazy" draggable={false} onError={(ev) => { ev.currentTarget.onerror = null; ev.currentTarget.src = photoImg() }} />
        <img className="medal-ring" src={ring} alt="" loading="lazy" draggable={false} />
      </span>
      <span className="rank-main"><b><bdi>{e.name}</bdi>{me && <em>Tú</em>}</b><small>Racha: {days(e.streak)}</small></span>
      <span className="rank-level">Nv. {e.level}</span>
    </li>
  )
}
