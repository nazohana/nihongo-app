import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { useBack } from '../lib/back'
import { photoImg } from '../lib/photo'
import { BADGE_WEEKS } from '../data/badges'
import { ZODIAC_ART } from '../data/zodiaco'
import { weekOf, zodiacOf } from '../lib/badges'
import { claimLevel, levelPrizes, type LevelPrize, type PrizeKind } from '../lib/levels'
import { level, levelXp, useStore } from '../lib/store'
import { useBoost, useNow, useToday, useTotalXp } from '../lib/today'
import { Xp, XpIcon } from './ui'
import { photoName } from './Badges'
import { PEARL } from './Pearls'
import { TapNumber, hideWordTip } from './Words'
import './path.css'

/** Dibujo del examen JLPT, para los premios y la compra */
export const EXAM_ART = './covers/exam.webp'
export const PRIZE_NAME: Record<PrizeKind, string> = { pieza: 'una pieza del puzzle', omamori: 'un omamori', perlas: 'perlas', avatar: 'un avatar exclusivo', x2: 'X2 en experiencia', examen: 'un examen JLPT gratis' }

/** En el bocadillo de un nivel: la XP con la que se desbloquea, debajo de su símbolo */
const LevelXp = ({ lv }: { lv: number }) => <><XpIcon alt="Puntos de experiencia para desbloquearlo: " /><b>{levelXp(lv).toLocaleString('es-ES', { useGrouping: true })}</b></>

/** Con un X2 o un X3 activo, lo que le queda hasta las 24:00: en horas y, en la última, en minutos */
function BoostLeft() {
  const boost = useBoost(), now = new Date(useNow())
  if (!boost) return null
  const left = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()
  const hours = Math.ceil(left / 3_600_000), minutes = Math.ceil(left / 60_000)
  return <small className={`boost-left boost-${boost}`}><b>X{boost}</b> de experiencia {hours > 1 ? `las siguientes ${hours} horas` : minutes > 1 ? `los siguientes ${minutes} minutos` : 'el siguiente minuto'}</small>
}

/** Premios de los niveles, del 2 a `to` */
export function useLevelPrizes(to: number) {
  const pearls = useStore((s) => s.pearls)
  return useMemo(() => levelPrizes(pearls, to), [pearls, to])
}

/** Dibujo de un premio; en pequeño, el omamori es más sencillo para que se distinga. */
export function PrizeArt({ prize: { kind, avatar }, small }: { prize: LevelPrize; small?: boolean }) {
  const cls = `prize-art prize-${kind}`
  if (kind === 'avatar') return <img className={cls} src={photoImg(`nivel/${avatar}`)} alt="" draggable={false} />
  if (kind === 'perlas') return <img className={cls} src={PEARL} alt="" draggable={false} />
  if (kind === 'x2' || kind === 'examen') return <img className={`${cls} prize-round`} src={kind === 'x2' ? './shop/x2.webp' : EXAM_ART} alt="" draggable={false} />
  if (kind === 'pieza') return <img className={cls} src="./shop/pieza.webp" alt="" draggable={false} />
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
  return <OmamoriArt className={cls} />
}

/** El omamori ilustrado de esta semana, o el dorado, cerrado */
export function OmamoriArt({ className, gold }: { className: string; gold?: boolean }) {
  const today = useToday()
  const week = (BADGE_WEEKS.filter((w) => w.id <= weekOf(today)).pop() ?? BADGE_WEEKS[0]).id
  return (
    <span className={className}>
      <img src={gold ? './shop/omamori-oro.webp' : `./badges/${week}/omamori.webp`} alt="" draggable={false} />
      <img className="prize-lace" src={gold ? './shop/lazo-oro.webp' : './shop/lazo.webp'} alt="" draggable={false} />
    </span>
  )
}

function prizeText({ kind, pearls, avatar }: LevelPrize) {
  if (kind === 'avatar') return photoName(`nivel/${avatar}`)
  if (kind === 'pieza') return 'Pieza del puzzle'
  if (kind === 'perlas') return `${pearls} perlas`
  if (kind === 'x2') return 'X2 en experiencia'
  if (kind === 'examen') return 'Examen JLPT gratis'
  return 'Omamori'
}

/** El animal del año en un círculo del tamaño de una ola, con los colores y el trazo del fondo */
function zodiacWave(day: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-36 -36 72 72'><circle r='35' fill='#24528c' stroke='#e9b949' stroke-width='2'/><circle r='30.5' fill='none' stroke='#fff3d6' stroke-width='1.6' opacity='.42'/><path transform='scale(.44)' fill='#e9b949' d='${ZODIAC_ART[zodiacOf(day).file]}'/><circle r='36' opacity='.4'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/** Tramo de bambú hasta el nivel siguiente. En el actual, una marca brillante señala el punto exacto (path.css). */
function PathLine({ now, done, progress }: { now: boolean; done: boolean; progress: number }) {
  return (
    <span className="path-line" style={now ? { '--p': progress } as CSSProperties : undefined} aria-hidden>
      {(now || done) && <i />}
      {now && <b className="path-mark" />}
    </span>
  )
}

/** Niveles que se enseñan por delante, como mínimo */
const AHEAD = 10

/** Camino de niveles: de abajo arriba, los premios ya recogidos y los próximos. Se abre en el nivel actual, encima de la pantalla en la que se estaba, que sigue montada debajo. */
export function LevelPathView({ onClose }: { onClose: () => void }) {
  useBack(true, onClose)
  const xp = useTotalXp()
  const today = useToday()
  const animal = useMemo(() => ({ '--animal': zodiacWave(today) }) as CSSProperties, [today])
  const { lv, progress, toNext } = level(xp)
  // Con 10 más hay siempre un avatar por delante, mientras queden
  const all = useLevelPrizes(lv + 2 * AHEAD)
  const next = all.find((p) => p.lv > lv && p.kind === 'avatar')
  const prizes = all.slice(0, Math.max(lv + AHEAD, next?.lv ?? 0) - 1).reverse()
  const here = useRef<HTMLLIElement>(null)
  useEffect(() => hideWordTip, []) // al cerrar el camino, también el bocadillo
  useEffect(() => { here.current?.scrollIntoView({ block: 'center' }) }, [lv])
  useEffect(() => {
    // Con un premio abierto encima, Escape es para él
    const k = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('.modal') && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  return (
    <div className="level-path" style={animal} role="dialog" aria-modal="true" aria-label="Camino de niveles">
      <button className="icon-btn path-close" onClick={onClose} aria-label="Cerrar">✕</button>
      <div className="path-scroll"><div className="path-waves">
        <ol className="path" reversed>
          {prizes.map((p) => {
            const reached = p.lv <= lv
            const claim = reached && !p.got
            return (
              <li key={p.lv} ref={p.lv === lv ? here : undefined} value={p.lv} aria-current={p.lv === lv ? 'step' : undefined}
                className={`${p.lv % 2 ? 'left' : 'right'} ${p.got ? 'got' : claim ? 'claim' : ''} ${reached ? 'reached' : ''} ${p.lv === lv ? 'now' : ''}`}>
                <PathLine now={p.lv === lv} done={p.lv < lv} progress={progress} />
                <TapNumber className="path-node" n={p.lv} label={`Nivel ${p.lv}`} info={<LevelXp lv={p.lv} />} />
                <div className="path-card">
                  <span className="path-art"><PrizeArt prize={p} />{p.got && <span className="stamp stamp-ok"><span>Obtenido</span></span>}</span>
                  <b>{prizeText(p)}</b>
                  {p.got ? null
                    : claim ? <button className="btn primary small" onClick={() => claimLevel(p.lv)} aria-label={`Recoger el premio del nivel ${p.lv}`}>Recoger</button>
                    : <small><Xp n={levelXp(p.lv) - xp} /> más</small>}
                </div>
              </li>
            )
          })}
          <li ref={lv === 1 ? here : undefined} value={1} className={`start reached ${lv === 1 ? 'now' : ''}`}>
            <PathLine now={lv === 1} done={lv > 1} progress={progress} />
            <TapNumber className="path-node" n={1} label="Nivel 1" info={<LevelXp lv={1} />} />
          </li>
        </ol>
      </div></div>
      <p className="path-left">Te {toNext === 1 ? 'queda' : 'quedan'} <b><Xp n={toNext} /></b> para subir al <b>nivel {lv + 1}</b><BoostLeft /></p>
    </div>
  )
}
