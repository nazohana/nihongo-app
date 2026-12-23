import { useEffect, useMemo, useRef } from 'react'
import { photoImg } from '../lib/appIcon'
import { BADGE_WEEKS } from '../data/badges'
import { weekOf } from '../lib/badges'
import { claimLevel, levelPrizes, type LevelPrize, type PrizeKind } from '../lib/levels'
import { level, levelXp, useStore } from '../lib/store'
import { useToday, useYearXp } from '../lib/today'
import { photoName } from './Badges'
import { PEARL } from './Pearls'
import { Header } from './ui'
import './path.css'

export const PRIZE_NAME: Record<PrizeKind, string> = { pieza: 'una pieza del puzzle', omamori: 'un omamori', perlas: 'perlas', avatar: 'un avatar exclusivo' }

/** Premios de los niveles de este año, del 2 a `to` */
export function useLevelPrizes(to: number) {
  const pearls = useStore((s) => s.pearls)
  const year = useToday().slice(0, 4)
  return useMemo(() => levelPrizes(pearls, year, to), [pearls, year, to])
}

/** Dibujo de un premio; en pequeño, el omamori es más sencillo para que se distinga. */
export function PrizeArt({ prize: { kind, avatar }, small }: { prize: LevelPrize; small?: boolean }) {
  const today = useToday()
  const cls = `prize-art prize-${kind}`
  if (kind === 'avatar') return <img className={cls} src={photoImg(`nivel/${avatar}`)} alt="" draggable={false} />
  if (kind === 'perlas') return <img className={cls} src={PEARL} alt="" draggable={false} />
  if (kind === 'pieza') return (
    <svg className={cls} viewBox="0 0 48 48" aria-hidden>
      <path d="M5 15h11.5c1.6 0 2-1.4 1.2-2.7C14.9 7.5 17.5 3 22 3s7.1 4.5 4.3 9.300c-.8 1.3-.4 2.7 1.2 2.700H37v10.500c0 1.6 1.4 2 2.7 1.200C43 24.5 46 26.8 46 30.500s-3 6-6.3 3.800c-1.3-.8-2.7-.4-2.7 1.200V46H5V35.500c0-1.6 1.4-2 2.7-1.2 4 2.4 6.8-.3 6.8-3.800s-2.8-6.2-6.8-3.800C6.4 27.5 5 27.1 5 25.500Z" fill="#f0a93c" stroke="var(--ink)" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M9 19h13" stroke="#ffe3a3" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
  if (small) return (
    <svg className={cls} viewBox="0 0 28 40" aria-hidden>
      <path d="M14 11C8 4 11 1.5 14 1.5S20 4 14 11Z" fill="none" stroke="#46325a" strokeWidth="4" />
      <path d="M14 11C8 4 11 1.5 14 1.5S20 4 14 11Z" fill="none" stroke="#a877e0" strokeWidth="1.6" />
      <path d="M8 9.5h12l6 6.5v20.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V16Z" fill="#ffd04a" stroke="#4a3226" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M5 17.5 9.3 12.6" stroke="#fff6cf" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="14" cy="25.5" r="6.6" fill="#5b2f94" stroke="#4a3226" strokeWidth="1.8" />
      <path d="m14 20.8 1.4 3.3 3.3 1.4-3.3 1.4-1.4 3.3-1.4-3.3-3.3-1.4 3.3-1.4Z" fill="#ffe27a" />
    </svg>
  )
  const week = (BADGE_WEEKS.filter((w) => w.id <= weekOf(today)).pop() ?? BADGE_WEEKS[0]).id
  return (
    <span className={cls}>
      <img src={`./badges/${week}/omamori.webp`} alt="" draggable={false} />
      <img className="prize-lace" src="./shop/lazo.webp" alt="" draggable={false} />
    </span>
  )
}

function prizeText({ kind, pearls, avatar, got }: LevelPrize) {
  if (kind === 'avatar') return photoName(`nivel/${avatar}`)
  if (kind === 'pieza') return 'Pieza del puzzle'
  if (kind === 'perlas') return `${pearls} perlas`
  return got ? `Omamori: ${pearls} perlas` : 'Omamori'
}

/** Niveles que se enseñan por delante, como mínimo */
const AHEAD = 10

/** Camino de niveles: de abajo arriba, los premios ya recogidos y los próximos. Se abre en el nivel actual. */
export function LevelPathView({ onBack }: { onBack: () => void }) {
  const xp = useYearXp()
  const year = useToday().slice(0, 4)
  const { lv, progress, toNext } = level(xp)
  // Con 10 más hay siempre un avatar por delante, mientras queden
  const all = useLevelPrizes(lv + 2 * AHEAD)
  const next = all.find((p) => p.lv > lv && p.kind === 'avatar')
  const prizes = all.slice(0, Math.max(lv + AHEAD, next?.lv ?? 0) - 1).reverse()
  const here = useRef<HTMLLIElement>(null)
  useEffect(() => { here.current?.scrollIntoView({ block: 'center' }) }, [lv])
  return (
    <div className="page level-path">
      <Header title="Camino de niveles" jp="レベルの みち" onBack={onBack} />
      <div className="path-now">
        <span className="lv-num">{lv}</span>
        <div className="path-now-main">
          <div className="bar"><div style={{ width: `${progress * 100}%` }} /></div>
          <small>{toNext} XP para el nivel {lv + 1}</small>
        </div>
        {next && <div className="path-next"><img src={photoImg(`nivel/${next.avatar}`)} alt="" draggable={false} /><small>Avatar exclusivo<b>Nivel {next.lv}</b></small></div>}
      </div>
      <ol className="path" reversed>
        {prizes.map((p) => {
          const reached = p.lv <= lv
          const claim = reached && !p.got
          return (
            <li key={p.lv} ref={p.lv === lv ? here : undefined} value={p.lv} aria-current={p.lv === lv ? 'step' : undefined}
              className={`${p.lv % 2 ? 'left' : 'right'} ${p.got ? 'got' : claim ? 'claim' : ''} ${reached ? 'reached' : ''} ${p.lv === lv ? 'now' : ''}`}>
              <span className="path-line" aria-hidden><i style={{ height: `${p.lv < lv ? 100 : p.lv === lv ? progress * 100 : 0}%` }} /></span>
              <span className="path-node"><span className="sr-only">Nivel </span>{p.lv}</span>
              <div className="path-card">
                <PrizeArt prize={p} />
                <b>{prizeText(p)}</b>
                {p.got ? <span className="path-stamp">Recogido</span>
                  : claim ? <button className="btn primary small" onClick={() => claimLevel(p.lv)} aria-label={`Recoger el premio del nivel ${p.lv}`}>Recoger</button>
                  : <small>{(levelXp(p.lv) - xp).toLocaleString('es-ES', { useGrouping: true })} XP más</small>}
              </div>
            </li>
          )
        })}
        <li ref={lv === 1 ? here : undefined} value={1} className={`start reached ${lv === 1 ? 'now' : ''}`}>
          <span className="path-line" aria-hidden><i style={{ height: `${lv > 1 ? 100 : progress * 100}%` }} /></span>
          <span className="path-node"><span className="sr-only">Nivel </span>1</span>
          <small>Aquí empezaste {year}. El 1 de enero empieza un camino nuevo y conservas todo lo conseguido.</small>
        </li>
      </ol>
    </div>
  )
}
