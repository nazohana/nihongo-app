import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useBack } from '../lib/back'
import { photoImg } from '../lib/photo'
import { TOPICS } from '../data/topics'
import { ZODIAC_ART } from '../data/zodiaco'
import { omamoriWeek, weekOf, zodiacOf } from '../lib/badges'
import { claimLevel, claimLevels, levelPrizes, type LevelPrize, type PrizeKind } from '../lib/levels'
import { level, levelXp, notifyTestRecorded, useStore } from '../lib/store'
import { useBoost, useBoostEnd, useNow, useToday, useTotalXp } from '../lib/today'
import type { OmamoriColor } from '../lib/pearls'
import { playPrize } from '../lib/sounds'
import { Xp, XpIcon } from './ui'
import { photoName } from './Badges'
import { PEARL } from './Pearls'
import { TapNumber, hideWordTip } from './Words'
import './path.css'

/** Dibujo del examen JLPT, para los premios y la compra */
export const EXAM_ART = './shop/examen-n5.webp', EXAM_LOOSE = './shop/examen-n5-suelto.webp'
export const PRIZE_NAME: Record<PrizeKind, string> = { tema: 'una ruta nueva', pieza: 'una pieza mística', omamori: 'un omamori', dorado: 'un omamori dorado', perlas: 'perlas', avatar: 'un espíritu exclusivo', x2: 'X2 en experiencia', x3: 'X3 en experiencia', protector: 'un protector de racha', examen: 'un examen JLPT gratis' }

/** En el bocadillo de un nivel: la XP con la que se desbloquea, debajo de su símbolo */
const LevelXp = ({ lv }: { lv: number }) => <><XpIcon alt="Puntos de experiencia para desbloquearlo: " /><b>{levelXp(lv).toLocaleString('es-ES', { useGrouping: true })}</b></>

/** Con un X2 o un X3 activo, lo que le queda: en horas y, en la última, en minutos */
function BoostLeft() {
  const boost = useBoost(), until = useBoostEnd()
  useNow()
  if (!boost) return null
  const left = until - Date.now()
  const hours = Math.ceil(left / 3_600_000), minutes = Math.ceil(left / 60_000)
  return <small className={`boost-left boost-${boost}`}><b>X{boost}</b> de experiencia {hours > 1 ? `las siguientes ${hours} horas` : minutes > 1 ? `los siguientes ${minutes} minutos` : 'el siguiente minuto'}</small>
}

/** Premios de los niveles, del 2 a `to` */
export function useLevelPrizes(to: number) {
  const state = useStore((s) => s)
  return useMemo(() => levelPrizes(state, to), [state, to])
}

/** Dibujo de un premio; en pequeño, el omamori es más sencillo para que se distinga. */
export function PrizeArt({ prize: { kind, avatar, topic }, small }: { prize: LevelPrize; small?: boolean }) {
  const gold = kind === 'dorado', cls = `prize-art prize-${gold ? 'omamori' : kind}`
  if (kind === 'tema') return small ? <img className={cls} src={topicIcon(topic!)} alt="" draggable={false} /> : <TopicArt id={topic!} className={cls} />
  if (kind === 'avatar') return <img className={cls} src={photoImg(avatar!)} alt="" draggable={false} />
  if (kind === 'perlas') return <img className={cls} src={PEARL} alt="" draggable={false} />
  if (kind === 'x2' || kind === 'x3') return <img className={cls} src={`./shop/${kind}.webp`} alt="" draggable={false} />
  if (kind === 'protector' || kind === 'examen') return <img className={`${cls} prize-round`} src={kind === 'examen' ? EXAM_ART : `./shop/${kind}.webp`} alt="" draggable={false} />
  if (kind === 'pieza') return <img className={cls} src="./spirits/pieza.webp" alt="" draggable={false} />
  if (small) return (
    <svg className={cls} viewBox="0 0 28 40" aria-hidden>
      <path d="M14 11C8 4 11 1.5 14 1.5S20 4 14 11Z" fill="none" stroke="#4a3226" strokeWidth="4" />
      <path d="M14 11C8 4 11 1.5 14 1.5S20 4 14 11Z" fill="none" stroke="#e4573d" strokeWidth="1.6" />
      <path d="M8 9.5h12l6 6.5v20.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V16Z" fill={gold ? '#f0b429' : '#58a03f'} stroke="#4a3226" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M5 17.5 9.3 12.6" stroke={gold ? '#fff0b3' : '#b9e08c'} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="14" cy="25.5" r="6.6" fill="#fff3d6" stroke="#4a3226" strokeWidth="1.8" />
      <path d="m14 20.8 1.4 3.3 3.3 1.4-3.3 1.4-1.4 3.3-1.4-3.3-3.3-1.4 3.3-1.4Z" fill="#e4573d" />
    </svg>
  )
  return <OmamoriArt className={cls} color={gold ? 'oro' : 'verde'} />
}

/** Los omamoris azul y verde llevan el espíritu de una semana ya pasada; el dorado, su grulla */
export const omamoriImg = (color: OmamoriColor, week: string) => (color === 'oro' ? './shop/omamori-oro.webp' : `./badges/${omamoriWeek(week)}/omamori-${color}.webp`)

/** Un omamori ilustrado, cerrado */
export function OmamoriArt({ className, color }: { className: string; color: OmamoriColor }) {
  const today = useToday()
  const week = weekOf(today)
  return (
    <span className={className}>
      <img src={omamoriImg(color, week)} alt="" draggable={false} />
      <img className="prize-lace" src={color === 'oro' ? './shop/lazo-oro.webp' : './shop/lazo.webp'} alt="" draggable={false} />
    </span>
  )
}

/** Icono de los temas que se desbloquean subiendo de nivel (scripts/iconos_temas.py) */
export const topicIcon = (id: string) => `./icons/${id}.webp`
/** El torii de la pestaña Ruta: marca los mapas que desbloquean una */
export const TORII_ICON = './icons/ruta.webp'
/** El icono de un tema sobre un mapa antiguo */
const TopicArt = ({ id, className }: { id: string; className: string }) => <span className={`topic-art ${className}`}><img src={topicIcon(id)} alt="" draggable={false} /><img className="topic-torii" src={TORII_ICON} alt="" draggable={false} /></span>
export const topicTitle = (id: string) => TOPICS.find((t) => t.id === id)!.title

function prizeText({ kind, pearls, avatar, topic }: LevelPrize) {
  if (kind === 'tema') return `Ruta: ${topicTitle(topic!)}`
  if (kind === 'avatar') return photoName(avatar!)
  if (kind === 'pieza') return 'Pieza mística'
  if (kind === 'perlas') return `${pearls} perlas`
  if (kind === 'x2') return 'X2 en experiencia'
  if (kind === 'x3') return 'X3 en experiencia'
  if (kind === 'protector') return 'Protector de racha'
  if (kind === 'dorado') return 'Omamori dorado'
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

/** Con más premios por recoger que estos, sale el botón para recogerlos todos */
const MANY = 3
/** Lo que se tarda en pasar por cada premio al recogerlos todos, y como mucho en total */
const STAMP_MS = 550, ALL_MS = 7000

/** Lo que se ha recogido, sumado por clases */
function summary(prizes: LevelPrize[]) {
  const pearls = prizes.reduce((n, p) => n + p.pearls, 0)
  const rows: { prize: LevelPrize; text: string }[] = []
  const first = (kind: PrizeKind) => prizes.find((p) => p.kind === kind)
  const count = (kind: PrizeKind, one: string, many: string) => {
    const n = prizes.filter((p) => p.kind === kind).length
    if (n) rows.push({ prize: first(kind)!, text: n > 1 ? `${n} ${many}` : one })
  }
  if (pearls) rows.push({ prize: { lv: 0, kind: 'perlas', pearls, got: true }, text: `${pearls} perlas` })
  count('pieza', '1 pieza mística', 'piezas místicas')
  count('x2', 'X2 en experiencia', 'X2 en experiencia')
  count('x3', 'X3 en experiencia', 'X3 en experiencia')
  count('protector', '1 protector de racha', 'protectores de racha')
  count('examen', '1 examen JLPT', 'exámenes JLPT')
  for (const p of prizes) if (p.kind === 'avatar') rows.push({ prize: p, text: prizeText(p) })
  return rows
}

/** Niveles que se enseñan por delante, como mínimo */
const AHEAD = 10

/** Camino de niveles: de abajo arriba, los premios ya recogidos y los próximos. Se abre en el nivel actual, encima de la pantalla en la que se estaba, que sigue montada debajo. */
export function LevelPathView({ onClose, onTopic }: { onClose: () => void; /** Abre un tema ya desbloqueado */ onTopic: (id: string) => void }) {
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
  const scroll = useRef<HTMLDivElement>(null)
  const waiting = all.filter((p) => p.lv <= lv && !p.got)
  /** Recogiendo todos: cómo se veía cada premio por recoger, lo que traía y cuántos llevan ya su sello */
  const [run, setRun] = useState<{ closed: LevelPrize[]; got: LevelPrize[]; done: number } | null>(null)
  const running = !!run && run.done < run.closed.length
  const claimAll = () => {
    const closed = waiting, got = claimLevels(closed.map((p) => p.lv))
    setRun({ closed, got, done: matchMedia('(prefers-reduced-motion: reduce)').matches ? closed.length : 0 })
  }
  const finish = () => setRun((r) => r && { ...r, done: r.closed.length })
  // El recorrido: baja al primero por recoger y sube hasta el nivel actual, poniendo cada sello al pasar
  useEffect(() => {
    const box = scroll.current!
    if (!running) return
    const lvs = [...run!.closed.map((p) => p.lv), lv]
    const each = Math.min(STAMP_MS, ALL_MS / run!.closed.length)
    const middle = (n: number) => { const el = box.querySelector<HTMLElement>(`.path > [value="${n}"]`)!; return el.offsetTop + el.offsetHeight / 2 - box.clientHeight / 2 }
    const from = box.scrollTop, down = Math.abs(from - middle(lvs[0])) > 4 ? 700 : 0
    let frame = 0, start: number | undefined, done = 0
    const step = (now: number) => {
      const t = now - (start ??= now) - down
      if (t < 0) { const k = 1 + t / down; box.scrollTop = from + (middle(lvs[0]) - from) * k * k * (3 - 2 * k) }
      else {
        const at = Math.min(t / each, lvs.length - 1), i = Math.min(Math.floor(at), lvs.length - 2)
        box.scrollTop = middle(lvs[i]) + (middle(lvs[i + 1]) - middle(lvs[i])) * (at - i)
        const n = Math.min(Math.floor(at + .5), lvs.length - 1)
        if (n > done) { done = n; setRun((r) => r && { ...r, done: Math.max(r.done, n) }) }
      }
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [running])
  useEffect(() => {
    if (!run || running) return
    here.current?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    playPrize(run.got.some((p) => p.kind === 'avatar') ? 'avatar' : 'perlas')
    notifyTestRecorded() // por si alguna pieza ha completado el puzzle
  }, [!!run && !running])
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
      <div className="path-scroll" ref={scroll} onPointerDown={running ? finish : undefined} onWheel={running ? finish : undefined}><div className="path-waves">
        <ol className="path" reversed>
          {prizes.map((real) => {
            const at = run ? run.closed.findIndex((x) => x.lv === real.lv) : -1
            // Aún sin su sello, aunque ya esté guardado
            const p = running && at >= run!.done ? run!.closed[at] : real
            const reached = p.lv <= lv
            const claim = reached && !p.got
            return (
              <li key={p.lv} ref={p.lv === lv ? here : undefined} value={p.lv} aria-current={p.lv === lv ? 'step' : undefined}
                className={`${p.lv % 2 ? 'left' : 'right'} ${p.got ? 'got' : claim ? 'claim' : ''} ${reached ? 'reached' : ''} ${p.lv === lv ? 'now' : ''}`}>
                <PathLine now={p.lv === lv} done={p.lv < lv} progress={progress} />
                <TapNumber className="path-node" n={p.lv} label={`Nivel ${p.lv}`} info={<LevelXp lv={p.lv} />} />
                <div className="path-card">
                  <span className="path-art"><PrizeArt prize={p} />{p.got && <span className={`stamp stamp-ok ${at >= 0 ? 'stamping' : ''}`}><span>Obtenido</span></span>}</span>
                  <b>{prizeText(p)}</b>
                  {p.got ? p.topic && <button className="link" onClick={() => onTopic(p.topic!)}>Ver ruta</button>
                    : claim ? <button className="btn primary small" disabled={running} onClick={() => claimLevel(p.lv)} aria-label={`Obtener el premio del nivel ${p.lv}`}>Obtener</button>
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
      <div className="path-left">
        {run && !running ? (
          <div className="path-sum" role="status">
            <b>Has obtenido {run.got.length} premios</b>
            <ul>{summary(run.got).map(({ prize, text }) => <li key={text} className="level-prize"><PrizeArt prize={prize} small />{text}</li>)}</ul>
            <button className="btn small" onClick={() => setRun(null)}>Cerrar</button>
          </div>
        ) : !running && waiting.length > MANY && <button className="btn primary path-all" onClick={claimAll}>Obtener todas las recompensas</button>}
        <p>Te {toNext === 1 ? 'queda' : 'quedan'} <b><Xp n={toNext} /></b> para subir al <b>nivel {lv + 1}</b><BoostLeft /></p>
      </div>
    </div>
  )
}
