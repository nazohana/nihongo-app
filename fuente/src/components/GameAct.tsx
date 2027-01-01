import { createContext, Fragment, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { BOXES, itemOf, SCENES } from '../data/games'
import { Txt } from '../lib/furigana'
import { toBox } from '../lib/games'
import { speak } from '../lib/speech'
import type { Activity, GameItem, Play } from '../lib/types'
import { Stamp, type ActProps, type Result } from './Quiz'
import { Icon } from './ui'
import { Words } from './Words'
import './game.css'

type A = Extract<Activity, { kind: 'game' }>
/** `answer`: lo que se guarda para volver a verlo; `wrong`: en qué se ha fallado */
type Done = (ok: boolean, answer: string[], wrong?: string) => void
interface PlayProps<T extends Play['type']> { play: Extract<Play, { type: T }>; result: Result | null; done: Done }

const langOf = (text: string) => (/[\u3041-\u30fa\u4e00-\u9fff]/.test(text) ? 'ja' : 'es')
const nameOf = (x: GameItem) => (x.es ? `«${x.jp}» (${x.es})` : `«${x.jp}»`)
/** En los reels, dónde va el botón: fuera del dibujo, que ahí se encoge hasta caber */
export const GameFoot = createContext<HTMLElement | null>(null)
function Check({ off, onClick }: { off: boolean; onClick: () => void }) {
  const foot = useContext(GameFoot), button = <button className="btn primary" disabled={off} onClick={onClick}>Comprobar</button>
  return foot ? createPortal(button, foot) : <div className="quiz-action">{button}</div>
}

/** El titular de los de meter unas palabras: «Arrastra a la caja «ひ» y «おとうさん»» */
export const GameTitle = ({ a: { play, list, listLang } }: { a: A }) => <>Arrastra {toBox(play.type === 'board' ? play.box! : 'caja')} {list!.map((x, i) => <Fragment key={x}>{i > 0 && (i < list!.length - 1 ? ', ' : ' y ')}<span className="game-asked">«<Txt text={x} lang={listLang ?? 'ja'} />»</span></Fragment>)}</>

/** Minijuego: una instrucción en japonés y un dibujo con el que hacer lo que dice */
export function GameAct({ a, result, onAnswer, bare }: ActProps<A> & { /** La instrucción ya está en el titular */ bare?: boolean }) {
  const { play } = a, kana = a.refs[0]?.src === 'kana'
  const done: Done = (ok, order, wrong) => onAnswer(ok, a.refs, a.explanation, ok ? undefined : wrong, undefined, { order })
  const own = { result, done }
  // Con una instrucción larga, todo más pequeño en el móvil
  const long = !a.list && a.prompt.replace(/\{[^}]*\}/g, '').length > 44 ? 'long' : ''
  return (
    <>
      {!a.list && !bare && <div className={`prompt prompt-ja order-text game-text ${long}`}>
          <Words text={a.prompt} revealed={!!result} ctx={{ jp: a.prompt, es: a.means?.[0].es ?? '' }} />
          {!kana && <button className="mini-play" onClick={() => speak(a.prompt)} aria-label="Escuchar"><Icon name="audio" size={22} /></button>}
        </div>}
      <div className={`game ${long} ${result ? '' : 'game-live'}`}>
        {play.type === 'board' && <Board play={play} {...own} />}
        {play.type === 'find' && <Find play={play} {...own} />}
        {play.type === 'room' && <Room play={play} {...own} />}
        {play.type === 'clock' && <Clock play={play} {...own} />}
        {play.type === 'day' && <Day play={play} {...own} />}
      </div>
    </>
  )
}

// ---------- Arrastrar ----------
/** Dibujo, texto o moneda */
function Piece({ item }: { item: GameItem }) {
  if (item.yen) return <span className={`coin ${item.yen >= 1000 ? 'bill' : ''} c${item.yen}`}>{item.yen}</span>
  if (item.text) return <span className="game-word"><Txt text={item.text} lang={langOf(item.text)} /></span>
  return <img className={`game-pic ${item.img!.startsWith('scenes/') ? 'token' : ''} ${item.size === '-' ? 'small' : ''}`} style={item.hue ? { filter: `hue-rotate(${item.hue}deg)` } : undefined} src={`./${item.img}.webp`} alt="" draggable={false} />
}

type Hold = { i: number; pointer: number; x0: number; y0: number; x: number; y: number; dx: number; dy: number; w: number; h: number; on: boolean }
/** Una pieza que sigue al dedo hasta un sitio ([data-drop]). `drop` recibe dónde cae, en % de ese sitio, o nada si es fuera. `tap`, el toque sin arrastrar. */
function useDrag(enabled: boolean, drop: (i: number, to: string | null, x: number, y: number) => void, tap: (i: number) => void) {
  const stage = useRef<HTMLDivElement>(null), ghost = useRef<HTMLDivElement>(null), cur = useRef<Hold | null>(null)
  const raf = useRef(0), handled = useRef(0)
  const [held, setHeld] = useState<{ i: number; w: number; h: number } | null>(null)
  const [over, setOver] = useState<string | null>(null)
  const under = (x: number, y: number) => {
    let best: HTMLElement | null = null, near = Infinity
    stage.current?.querySelectorAll<HTMLElement>('[data-drop]').forEach((el) => {
      const r = el.getBoundingClientRect(), m = 16
      if (x < r.left - m || x > r.right + m || y < r.top - m || y > r.bottom + m) return
      const d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2)
      if (d < near) { near = d; best = el }
    })
    return best as HTMLElement | null
  }
  const at = (d: Hold) => `translate(${d.x - d.dx}px, ${d.y - d.dy}px) scale(1.12)`
  const tick = () => {
    const d = cur.current
    if (!d?.on) return
    if (ghost.current) ghost.current.style.transform = at(d)
    setOver(under(d.x, d.y)?.dataset.drop ?? null)
    raf.current = requestAnimationFrame(tick)
  }
  const stop = () => { cancelAnimationFrame(raf.current); cur.current = null; setHeld(null); setOver(null) }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const bind = (i: number) => !enabled ? {} : {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      e.stopPropagation()
      if (cur.current || e.button !== 0) return
      const r = e.currentTarget.getBoundingClientRect()
      cur.current = { i, pointer: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height, on: false }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = cur.current
      if (d?.pointer !== e.pointerId) return
      d.x = e.clientX; d.y = e.clientY
      if (d.on || Math.hypot(d.x - d.x0, d.y - d.y0) < 8) return
      d.on = true
      setHeld({ i: d.i, w: d.w, h: d.h })
      raf.current = requestAnimationFrame(tick)
    },
    onPointerUp: (e: React.PointerEvent) => {
      const d = cur.current
      if (d?.pointer !== e.pointerId) return
      const el = d.on ? under(e.clientX, e.clientY) : null
      stop()
      handled.current = Date.now()
      if (!d.on) { tap(d.i); return }
      const r = el?.getBoundingClientRect()
      drop(d.i, el?.dataset.drop ?? null, r ? ((e.clientX - r.left) / r.width) * 100 : 0, r ? ((e.clientY - r.top) / r.height) * 100 : 0)
    },
    onPointerCancel: (e: React.PointerEvent) => { if (cur.current?.pointer === e.pointerId) stop() },
    // Teclado y lectores de pantalla: el clic que sigue a un toque ya está atendido
    onClick: (e: React.MouseEvent) => { e.stopPropagation(); if (Date.now() - handled.current > 500) tap(i) },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  }
  const ghostOf = (item: (i: number) => ReactNode) => held && createPortal(<div ref={ghost} className="game-ghost" style={{ width: held.w, height: held.h, transform: cur.current ? at(cur.current) : undefined }}>{item(held.i)}</div>, document.body)
  return { stage, bind, over, held, ghostOf }
}

interface Put { i: number; to: string; x: number; y: number }
const pack = (l: Put[]) => l.map((p) => `${p.i}>${p.to}@${Math.round(p.x)},${Math.round(p.y)}`)
const unpack = (l: string[]): Put[] => l.map((s) => { const [, i, to, x, y] = s.match(/^(\d+)>(.*)@(-?\d+),(-?\d+)$/)!; return { i: +i, to, x: +x, y: +y } })
/** Dónde queda lo que se mete con un toque, en % de la boca del recipiente */
const SEATS = [[30, 40], [68, 42], [48, 66], [24, 74], [76, 76], [50, 26]]

function Board({ play, result, done }: PlayProps<'board'>) {
  const { items, spots, goal, ordered, yen } = play, box = play.box ? BOXES[play.box] : undefined
  const [puts, setPuts] = useState<Put[]>(() => (result?.order ? unpack(result.order) : []))
  /** Con varios sitios, la pieza tocada que espera a que se toque el suyo */
  const [cur, setCur] = useState<number | null>(null)
  const placed = (i: number) => puts.find((p) => p.i === i)
  const drop = (i: number, to: string | null, x: number, y: number) => {
    setCur(null)
    const was = placed(i)
    // Si solo se mueve dentro del mismo sitio, sigue en su turno
    if (was && was.to === to) { setPuts(puts.map((p) => (p === was ? { ...p, x, y } : p))); return }
    setPuts([...puts.filter((p) => p !== was), ...(to === null ? [] : [{ i, to, x, y }])])
  }
  const seat = (i: number, to: string) => { const [x, y] = SEATS[puts.filter((p) => p.to === to).length % SEATS.length]; drop(i, to, x, y) }
  const tap = (i: number) => {
    if (placed(i)) { setPuts(puts.filter((p) => p.i !== i)); setCur(null) }
    else if (play.box) seat(i, play.box)
    else if (spots.length === 1) seat(i, spots[0].key)
    else setCur(cur === i ? null : i)
  }
  const { stage, bind, over, held, ghostOf } = useDrag(!result, drop, tap)
  const keysIn = (to: string) => puts.filter((p) => p.to === to).map((p) => items[p.i].key)
  const total = puts.reduce((n, p) => n + (items[p.i].yen ?? 0), 0)
  const same = (a: string[], b: string[]) => a.length === b.length && (ordered ? a.every((x, i) => x === b[i]) : [...a].sort().join('|') === [...b].sort().join('|'))
  const targets = play.box ? [play.box] : spots.map((s) => s.key)
  const right = (to: string) => (yen ? total === yen : same(keysIn(to), goal[to] ?? []))
  const where = (to: string) => box?.es ?? spots.find((s) => s.key === to)!.es
  const wrong = () => {
    if (yen) return `Has puesto ${total} yenes.`
    for (const p of puts) if (!goal[p.to]?.includes(items[p.i].key)) {
      const home = Object.keys(goal).find((k) => goal[k].includes(items[p.i].key))
      return home ? `${nameOf(items[p.i])} iba en: ${where(home)}.` : `${nameOf(items[p.i])} no hacía falta.`
    }
    for (const to of targets) for (const key of new Set([...(goal[to] ?? []), ...keysIn(to)])) {
      const has = keysIn(to).filter((k) => k === key).length, needs = (goal[to] ?? []).filter((k) => k === key).length
      if (has !== needs) return `${has < needs ? 'Falta' : 'Sobra'} ${nameOf(itemFor(key))}.`
    }
    return 'Está todo, pero no en ese orden.'
  }
  const itemFor = (key: string) => items.find((x) => x.key === key) ?? itemOf(key)
  const check = () => { const ok = targets.every(right); done(ok, pack(puts), ok ? undefined : wrong()) }
  const piece = (p: Put, n: number, free: boolean) => (
    <button key={p.i} type="button" {...bind(p.i)} disabled={!!result} className={`game-piece ${free ? 'free' : ''} ${held?.i === p.i ? 'held' : ''} ${items[p.i].text ? 'is-word' : ''}`} style={free ? { left: `${Math.min(92, Math.max(8, p.x))}%`, top: `${Math.min(92, Math.max(8, p.y))}%` } : undefined} aria-label={`Quitar ${items[p.i].es || items[p.i].jp}`}>
      <Piece item={items[p.i]} />{ordered && <span className="game-num">{n + 1}</span>}
    </button>
  )
  const state = (to: string) => (result ? (result.fixed || right(to) ? 'correct' : 'wrong') : over === to ? 'over' : cur !== null ? 'ready' : '')
  const ok = !!result?.ok
  return (
    <div ref={stage}>
      {box ? (
        <div className={`game-box box-${play.box} ${state(play.box!)}`}>
          <div className="game-box-art" data-drop={play.box}>
            <img src={`./${box.img}.webp`} alt={box.es} draggable={false} />
            <div className="game-mouth" style={{ left: `${box.mouth[0]}%`, top: `${box.mouth[1]}%`, width: `${box.mouth[2]}%`, height: `${box.mouth[3]}%` }}>
              {puts.map((p, n) => piece({ ...p, ...inMouth(p, box.mouth) }, n, true))}
            </div>
          </div>
          {yen && <p className="game-total">{total} 円</p>}
          {result && <Stamp ok={ok} />}
        </div>
      ) : (
        <div className={`game-spots n${spots.length}`}>
          {spots.map((s) => (
            <div key={s.key} data-drop={s.key} className={`game-spot ${s.key[0] === '_' ? 'empty' : ''} ${state(s.key)}`} role={result ? undefined : 'button'} aria-label={s.es}
              onClick={() => { if (!result && cur !== null) seat(cur, s.key) }}>
              {s.img && <img className={s.img.startsWith('games/') ? 'cut' : ''} src={`./${s.img}.webp`} alt="" draggable={false} />}
              {s.text && <b className="game-spot-text"><Txt text={s.text} lang={langOf(s.text)} /></b>}
              <div className="game-spot-in">{puts.filter((p) => p.to === s.key).map((p, n) => piece(p, n, false))}</div>
              {result && <Stamp ok={result.fixed || right(s.key)} />}
            </div>
          ))}
        </div>
      )}
      {!result && (
        <>
          <p className="answers-label">{play.box || spots.length === 1 ? 'Arrástralo hasta su sitio o tócalo' : cur === null ? 'Arrastra cada cosa a su sitio' : 'Toca dónde va'}</p>
          <div className={`game-tray ${items.every((x) => x.text) ? 'words' : ''}`}>
            {items.map((x, i) => (
              <button key={i} type="button" {...bind(i)} tabIndex={placed(i) ? -1 : 0} className={`game-piece ${placed(i) ? 'gone' : ''} ${held?.i === i ? 'held' : ''} ${cur === i ? 'selected' : ''} ${x.text ? 'is-word' : ''}`} aria-label={x.text ? undefined : x.es}><Piece item={x} /></button>
            ))}
          </div>
          <Check off={!puts.length} onClick={check} />
        </>
      )}
      {result && !ok && !yen && (
        <>
          <p className="answers-label">Así era</p>
          <ul className="game-answer">
            {Object.entries(goal).map(([to, keys]) => {
              const s = spots.find((x) => x.key === to), img = box?.img ?? s?.img
              return (
                <li key={to}>
                  {img ? <img className={img.startsWith('games/') ? 'cut' : ''} src={`./${img}.webp`} alt={where(to)} /> : <b>{s?.text ? <Txt text={s.text} lang={langOf(s.text)} /> : `Hueco ${to.slice(1)}`}</b>}
                  <span>{keys.map((k, i) => <span key={i} className="game-piece"><Piece item={itemFor(k)} />{ordered && <span className="game-num">{i + 1}</span>}</span>)}</span>
                </li>
              )
            })}
          </ul>
        </>
      )}
      {ghostOf((i) => <Piece item={items[i]} />)}
    </div>
  )
}
/** Lo soltado, en % del dibujo, pasa a % de su boca. Lo que se mete con un toque ya viene repartido. */
const inMouth = (p: Put, [l, t, w, h]: [number, number, number, number]) => (SEATS.some(([x, y]) => x === p.x && y === p.y) ? { x: p.x, y: p.y } : { x: ((p.x - l) / w) * 100, y: ((p.y - t) / h) * 100 })

// ---------- Tocar en el dibujo ----------
function Find({ play: { scene, goal }, result, done }: PlayProps<'find'>) {
  const [pick, setPick] = useState<string | null>(() => result?.order?.[0] ?? null), all = SCENES[scene]
  const shown = result?.fixed ? pick : goal
  // Lo pequeño queda por encima de aquello en lo que está
  const keys = Object.keys(all).sort((a, b) => all[b][4] * all[b][5] - all[a][4] * all[a][5])
  return (
    <>
      <div className="game-scene">
        <img src={`./scenes/${scene}.webp`} alt="" draggable={false} />
        {keys.map((k) => {
          const [, es, x, y, w, h] = all[k]
          return (
            <button key={k} type="button" disabled={!!result} aria-label={es} aria-pressed={pick === k} onClick={() => setPick(k)} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
              className={result ? (k === shown ? 'correct' : k === pick ? 'wrong' : '') : pick === k ? 'on' : ''}>
              {result && k === pick && <Stamp ok={k === shown} />}
            </button>
          )
        })}
      </div>
      {!result && <Check off={!pick} onClick={() => done(pick === goal, [pick!], `Has tocado ${all[pick!][1]} («${all[pick!][0]}»), y era ${all[goal][1]} («${all[goal][0]}»).`)} />}
    </>
  )
}

// ---------- Abrir, cerrar, encender y apagar ----------
/** Hacia dónde se desliza para abrir (x o y), o se toca para encender; y lo que se dice al fallar */
const ROOM: Record<string, { es: string; jp: string; move?: 'x' | 'y'; on: string; off: string }> = {
  ventana: { es: 'La ventana', jp: '窓{まど}', move: 'x', on: 'abierta', off: 'cerrada' }, puerta: { es: 'La puerta', jp: 'ドア', move: 'x', on: 'abierta', off: 'cerrada' },
  cortina: { es: 'La cortina', jp: 'カーテン', move: 'x', on: 'abierta', off: 'cerrada' },
  nevera: { es: 'La nevera', jp: '冷蔵庫{れいぞうこ}', move: 'x', on: 'abierta', off: 'cerrada' }, caja: { es: 'La caja', jp: '箱{はこ}', move: 'y', on: 'abierta', off: 'cerrada' }, libro: { es: 'El libro', jp: '本{ほん}', move: 'x', on: 'abierto', off: 'cerrado' },
  lampara: { es: 'La luz', jp: '電気{でんき}', on: 'encendida', off: 'apagada' }, tele: { es: 'La tele', jp: 'テレビ', on: 'encendida', off: 'apagada' }, ventilador: { es: 'El ventilador', jp: '扇風機{せんぷうき}', on: 'encendido', off: 'apagado' },
}
function Room({ play, result, done }: PlayProps<'room'>) {
  const [now, setNow] = useState<Record<string, 0 | 1>>(() => (result?.order ? Object.fromEntries(result.order.map((x) => { const [k, v] = x.split(':'); return [k, +v as 0 | 1] })) : play.start))
  const ids = Object.keys(play.start), changed = ids.some((k) => now[k] !== play.start[k])
  const check = () => {
    const bad = ids.filter((k) => now[k] !== play.goal[k])
    done(!bad.length, ids.map((k) => `${k}:${now[k]}`), bad.map((k) => `${ROOM[k].es} («${ROOM[k].jp}») tenía que quedar ${play.goal[k] ? ROOM[k].on : ROOM[k].off}.`).join(' '))
  }
  const room = (state: Record<string, 0 | 1>, live: boolean) => (
    <div className={`game-room ${'lampara' in state && !state.lampara ? 'dark' : ''}`}>
      {ids.map((k) => (
        <div key={k} className={`room-item ${!live && result ? (state[k] === play.goal[k] ? 'correct' : 'wrong') : ''}`}>
          <Thing id={k} on={!!state[k]} live={live} set={(v) => setNow((s) => ({ ...s, [k]: v ? 1 : 0 }))} />
          {!live && state === now && <Stamp ok={!!result?.fixed || state[k] === play.goal[k]} />}
        </div>
      ))}
    </div>
  )
  return (
    <>
      {room(now, !result)}
      {!result && <p className="answers-label">Desliza lo que se abre y se cierra, y toca lo que se enciende</p>}
      {result && !result.ok && <><p className="answers-label">Así era</p>{room(play.goal, false)}</>}
      {!result && <Check off={!changed} onClick={check} />}
    </>
  )
}

function Thing({ id, on, live, set }: { id: string; on: boolean; live: boolean; set: (on: boolean) => void }) {
  const { es, move, on: yes, off: no } = ROOM[id], el = useRef<HTMLButtonElement>(null)
  /** Cuánto está abierto mientras se desliza, de 0 a 1, y hacia qué lado */
  const [pull, setPull] = useState<number | null>(null)
  const side = useRef<1 | -1>(-1), hold = useRef<{ pointer: number; at: number; moved: boolean } | null>(null), handled = useRef(0)
  const [nudge, setNudge] = useState(0)
  const p = pull ?? (on ? 1 : 0)
  const at = (e: React.PointerEvent) => (move === 'y' ? e.clientY : e.clientX)
  const bind = !live ? {} : {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => { e.stopPropagation(); if (hold.current || e.button !== 0) return; hold.current = { pointer: e.pointerId, at: at(e), moved: false }; e.currentTarget.setPointerCapture(e.pointerId) },
    onPointerMove: (e: React.PointerEvent) => {
      const h = hold.current
      if (h?.pointer !== e.pointerId || !move) return
      const d = at(e) - h.at
      if (!h.moved) { if (Math.abs(d) < 6) return; h.moved = true; if (!on) side.current = d > 0 ? 1 : -1 }
      const size = el.current!.getBoundingClientRect()[move === 'y' ? 'height' : 'width'] * .5
      // La ventana se cierra por donde se abrió; lo demás, hacia cualquier lado
      const go = on ? (id === 'ventana' ? -d * side.current : Math.abs(d)) : d * side.current
      const k = Math.min(1, Math.max(0, go / size))
      setPull(on ? 1 - k : k)
    },
    onPointerUp: (e: React.PointerEvent) => {
      const h = hold.current
      if (h?.pointer !== e.pointerId) return
      hold.current = null; handled.current = Date.now()
      if (!move) { set(!on); return }
      if (!h.moved) { setNudge((n) => n + 1); return } // tocarlo solo enseña que se desliza
      const v = pull ?? (on ? 1 : 0)
      set(on ? v > .6 : v > .4); setPull(null)
    },
    onPointerCancel: () => { hold.current = null; setPull(null) },
    onClick: () => { if (Date.now() - handled.current > 500) set(!on) }, // teclado y lectores de pantalla
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  }
  const img = (name: string, style?: CSSProperties, cls = '') => <img className={cls} src={`./games/${name}.webp`} style={style} alt="" draggable={false} />
  const swap = (closed: string, open: string) => { const half = p > .5; return img(half ? open : closed, { transform: move === 'y' ? `scaleY(${1 + (half ? 1 - p : p) * .12})` : `scaleX(${1 - (half ? 1 - p : p) * .5})` }) }
  return (
    <button ref={el} type="button" {...bind} disabled={!live} className={`thing thing-${id} ${on ? 'on' : ''} ${pull !== null ? 'pulling' : ''}`} aria-pressed={on} aria-label={`${es}: ${on ? yes : no}`}>
      <span key={nudge} className={`thing-art ${nudge ? 'nudge-' + (move ?? 'x') : ''}`}>
        {id === 'ventana' && <>{img('ventana-marco')}<span className="panes">{img('ventana-hoja', { transform: `translateX(${side.current > 0 ? p * 100 : 0}%)` })}{img('ventana-hoja', { transform: `translateX(${side.current < 0 ? -p * 100 : 0}%)` })}</span></>}
        {id === 'puerta' && <span className="door">{img('puerta-marco')}{img('puerta-hoja', { transform: `perspective(700px) rotateY(${p * 68}deg)` }, 'leaf')}</span>}
        {id === 'cortina' && <span className="curtains">{img('cortina', { transform: `scaleX(${1 - p * .72})` })}{img('cortina', { transform: `scaleX(${1 - p * .72})` }, 'right')}</span>}
        {id === 'nevera' && swap('nevera-cerrada', 'nevera-abierta')}
        {id === 'caja' && swap('caja-cerrada', 'caja-abierta')}
        {id === 'libro' && swap('libro-cerrado', 'libro-abierto')}
        {id === 'lampara' && img('lampara')}
        {id === 'tele' && <>{img('tele')}{img('../scenes/v-mar', undefined, 'screen')}</>}
        {id === 'ventilador' && <>{img('ventilador')}<i className="wind" /></>}
      </span>
      {live && <span className="thing-hint" aria-hidden>{!move ? '●' : move === 'y' ? '↕' : '↔'}</span>}
    </button>
  )
}

// ---------- El reloj ----------
const DAY = 720
const wrap = (m: number) => ((Math.round(m) % DAY) + DAY) % DAY
const time = (m: number) => `${Math.floor(m / 60) || 12}:${String(m % 60).padStart(2, '0')}`
function Clock({ play, result, done }: PlayProps<'clock'>) {
  const [min, setMin] = useState(() => (result?.order ? +result.order[0] : wrap(play.start)))
  const face = useRef<HTMLDivElement>(null), hold = useRef<{ pointer: number; hour: boolean; last: number; sum: number; from: number } | null>(null)
  const goal = wrap(play.goal)
  const angle = (e: React.PointerEvent) => { const r = face.current!.getBoundingClientRect(); return (Math.atan2(e.clientX - (r.left + r.right) / 2, (r.top + r.bottom) / 2 - e.clientY) * 180) / Math.PI }
  const turn = (a: number, b: number) => ((a - b + 540) % 360) - 180
  const bind = result ? {} : {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      e.stopPropagation()
      if (hold.current || e.button !== 0) return
      const a = angle(e), r = face.current!.getBoundingClientRect(), far = Math.hypot(e.clientX - (r.left + r.right) / 2, e.clientY - (r.top + r.bottom) / 2) / (r.width / 2)
      // La aguja más cercana al dedo; fuera de donde llega la corta, la larga
      const hour = far < .55 && Math.abs(turn(a, min / 2)) < Math.abs(turn(a, min * 6)) + (far < .35 ? 1 : 0)
      hold.current = { pointer: e.pointerId, hour, last: a, sum: 0, from: min }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: React.PointerEvent) => {
      const h = hold.current
      if (h?.pointer !== e.pointerId) return
      const a = angle(e)
      h.sum += turn(a, h.last); h.last = a
      setMin(wrap(h.hour ? h.from + Math.round(h.sum / 30) * 60 : Math.round((h.from + h.sum / 6) / 5) * 5))
    },
    onPointerUp: (e: React.PointerEvent) => { if (hold.current?.pointer === e.pointerId) hold.current = null },
    onPointerCancel: () => { hold.current = null },
  }
  const step = (n: number) => setMin((m) => wrap(m + n))
  return (
    <div className="game-clock">
      <div ref={face} className={`clock-face ${result ? (result.ok ? 'correct' : 'wrong') : ''}`} {...bind} role="slider" tabIndex={result ? -1 : 0} aria-label="Hora" aria-valuemin={0} aria-valuemax={DAY - 1} aria-valuenow={min} aria-valuetext={time(min)}
        onKeyDown={(e) => { const n = ({ ArrowUp: 60, ArrowDown: -60, ArrowRight: 5, ArrowLeft: -5 } as Record<string, number>)[e.key]; if (n && !result) { e.preventDefault(); step(n) } }}>
        <img src="./games/esfera.webp" alt="" draggable={false} />
        {[12, 3, 6, 9].map((n) => <span key={n} className={`clock-n n${n}`}>{n}</span>)}
        <i className="hand hour" style={{ transform: `rotate(${min / 2}deg)` }} /><i className="hand minute" style={{ transform: `rotate(${min * 6}deg)` }} /><i className="pin" />
        {result && <Stamp ok={result.ok} />}
      </div>
      <p className="game-total">{time(min)}</p>
      {!result && <Check off={min === wrap(play.start)} onClick={() => done(min === goal, [String(min)], `Has puesto las ${time(min)}, y eran las ${time(goal)}.`)} />}
    </div>
  )
}

// ---------- El calendario ----------
const WEEK = ['日{にち}', '月{げつ}', '火{か}', '水{すい}', '木{もく}', '金{きん}', '土{ど}']
function Day({ play: { month, first, days, goal }, result, done }: PlayProps<'day'>) {
  const [pick, setPick] = useState<number | null>(() => (result?.order ? +result.order[0] : null))
  return (
    <>
      <div className="game-cal">
        <p>{month}<Txt text="月{がつ}" lang="ja" /></p>
        <div>
          {WEEK.map((d) => <b key={d}><Txt text={d} lang="ja" /></b>)}
          {Array.from({ length: first }, (_, i) => <span key={'x' + i} />)}
          {Array.from({ length: days }, (_, i) => i + 1).map((d) => (
            <button key={d} type="button" disabled={!!result} aria-pressed={pick === d} onClick={() => setPick(d)} className={`${pick === d ? 'on' : ''} ${result && d === goal ? 'correct' : result && d === pick ? 'wrong' : ''}`}>{d}</button>
          ))}
        </div>
      </div>
      {!result && <Check off={pick === null} onClick={() => done(pick === goal, [String(pick)], `Has marcado el día ${pick}, y era el ${goal}.`)} />}
    </>
  )
}
