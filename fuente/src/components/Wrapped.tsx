import { useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { sceneOf, streakAnimo } from '../lib/animos'
import { useBack } from '../lib/back'
import { dayName, YEAR_DAYS, zodiacOf } from '../lib/badges'
import { Ja } from '../lib/furigana'
import { doneOf } from '../lib/pearls'
import { shareCard, shareFile } from '../lib/shareCard'
import { yearBack } from '../lib/pattern'
import { playPrize, stopPrizes } from '../lib/sounds'
import { setFrame, useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { fmtHours, hasWrapped, lastYear, monthCells, monthLabel, wrappedWeek, yearStats, type YearStats } from '../lib/year'
import { StreakNum } from './AfterTest'
import { Animo, loadScene } from './Animo'
import { Badge, FramedPhoto } from './Badges'
import { Confetti } from './Confetti'
import { Flame } from './Flame'
import { CountUp } from './Pearls'
import { FrameScene } from './Scene'
import { Icon, Xp } from './ui'
import './wrapped.css'

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many)

/** Los doce meses, con los días de estudio marcados */
function YearCalendar({ year, days }: { year: string; days: string[] }) {
  const on = new Set(days)
  return (
    <div className="year-cal">
      {Array.from({ length: 12 }, (_, m) => {
        const cells = monthCells(year, m)
        const n = cells.filter((d) => d && on.has(d)).length
        return (
          <div key={m} className="year-month" role="img" aria-label={`${monthLabel(m)}: ${n} ${plural(n, 'día', 'días')} de estudio`}>
            <b>{monthLabel(m, 'short')}</b>
            <div className="year-days">{cells.map((d, i) => <i key={i} className={!d ? 'gap' : on.has(d) ? 'on' : ''} style={{ animationDelay: `${0.3 + m * 0.07}s` }} />)}</div>
          </div>
        )
      })}
    </div>
  )
}

const Stat = ({ icon, v, l }: { icon: string; v: ReactNode; l: string }) => (
  <div className="wrapped-stat"><Icon name={icon} size={76} /><b>{v}</b><small>{l}</small></div>
)

/** La imagen se prepara al llegar a la última página (`on`), para que el menú de compartir se abra en el mismo toque (Safari lo exige). */
function useShareImg(on: boolean, stats: YearStats, year: string) {
  const [img, setImg] = useState<{ file: File; url: string } | null>(null)
  const [msg, setMsg] = useState('')
  useEffect(() => {
    if (!on) return
    let url = '', off = false
    shareCard(stats, year).then((file) => {
      if (off) return
      url = URL.createObjectURL(file)
      setImg({ file, url })
    }).catch(() => !off && setMsg('No se ha podido crear la imagen.'))
    return () => { off = true; setImg(null); setMsg(''); if (url) URL.revokeObjectURL(url) }
  }, [on, stats, year])
  return { img, msg, share: () => { if (img) void shareFile(img.file).then((r) => setMsg(r === 'saved' ? 'Imagen guardada.' : '')) } }
}

/** Se pasa de página como en las stories: deslizando, tocando el tercio derecho o el izquierdo, o con las flechas del teclado */
function useStories(move: (by: 1 | -1) => void) {
  const from = useRef<{ x: number; y: number } | null>(null), used = useRef(false)
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') move(1); else if (e.key === 'ArrowLeft') move(-1) }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })
  return {
    onPointerDown: (e: PointerEvent) => { used.current = false; from.current = e.isPrimary ? { x: e.clientX, y: e.clientY } : null },
    onPointerCancel: () => { from.current = null },
    onPointerUp: (e: PointerEvent) => {
      const a = from.current
      from.current = null
      if (!a) return
      const dx = e.clientX - a.x, dy = e.clientY - a.y
      // Un arrastre, aunque sea corto, nunca cuenta como toque
      const tap = Math.hypot(dx, dy) <= 12
      if (tap && (e.target as Element).closest('button, a')) return
      // Aquí y no en el clic, que Chrome a veces se salta justo después de deslizar; si llega, no debe pulsar nada de la página nueva
      used.current = true
      const box = e.currentTarget.getBoundingClientRect(), x = (e.clientX - box.left) / box.width
      if (tap) { if (x > 2 / 3) move(1); else if (x < 1 / 3) move(-1) } else if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1)
    },
    onClickCapture: (e: MouseEvent) => {
      if (used.current) { used.current = false; e.preventDefault(); e.stopPropagation() }
    },
  }
}

/** Resumen del año que acaba de terminar: se abre solo la primera vez que se entra en la app en el año nuevo (BadgeNews) y, durante una semana, también desde Perfil. */
export function Wrapped({ year, onClose }: { year: string; onClose: () => void }) {
  const state = useStore((s) => s)
  const stats = useMemo(() => yearStats(state, doneOf(state), year), [state, year])
  const [[at, back], go] = useState([0, false])
  const setAt = (to: number) => go([to, to < at])
  const body = useRef<HTMLDivElement>(null)
  useBack(at + 1, () => (at ? setAt(at - 1) : onClose()))
  const { days, frame, badges, streak } = stats
  /** El espíritu de la página de la racha, la misma que al acabar un test (StreakUp, en AfterTest.tsx). Sus dibujos se piden al abrir el resumen */
  const [scene] = useState(() => sceneOf(streakAnimo(streak.n)))
  useEffect(() => { void loadScene(scene) }, [scene])
  const next = +year + 1
  const z = zodiacOf(year)

  const [sharing, setSharing] = useState(false)
  const { img, msg, share } = useShareImg(sharing, stats, year)

  const steps: { id: string; label: string; cta: string; body: ReactNode }[] = [
    {
      id: 'inicio', label: `Tu ${year} en Nekongo`, cta: 'Ver mi año',
      body: (
        <>
          <p className="party-jp"><Ja text="一年間{いちねんかん} お疲{つか}れさま！" /></p>
          <h2>Tu {year} en Nekongo</h2>
          <img className="wrapped-hero" src="./covers/home.webp" alt="" draggable={false} />
          <p className="party-text">Se acaba el <b>{z.es}</b> y toca mirar atrás: esto es todo lo que has hecho.</p>
        </>
      ),
    },
    {
      id: 'dias', label: 'Días de estudio', cta: 'Siguiente',
      body: (
        <>
          <h2><span className="wrapped-num"><CountUp to={days.length} /></span>{plural(days.length, 'día de estudio', 'días de estudio')}</h2>
          <YearCalendar year={year} days={days} />
          <p className="party-text">Tu mejor mes fue <b>{monthLabel(stats.topMonth).toLowerCase()}</b>.{!frame && <> Practica {YEAR_DAYS} días en {next} y te llevas el <b>marco del {zodiacOf(String(next)).es}</b>.</>}</p>
        </>
      ),
    },
    {
      id: 'racha', label: `Tu mejor racha: ${streak.n} ${plural(streak.n, 'día', 'días')}`, cta: 'Siguiente',
      body: (
        <>
          <div className="streak-duo"><Animo scene={scene} /><Flame days={streak.n} /></div>
          <h2>Tu mejor racha de {year}</h2>
          <StreakNum from={streak.n - 1} to={streak.n} />
          {streak.n > 1 && <p className="party-text">Del {dayName(streak.from)} al {dayName(streak.to)}, sin fallar.</p>}
        </>
      ),
    },
    ...(frame ? [{
      id: 'marco', label: `Tu marco del ${z.es}`, cta: state.frame === year ? 'Siguiente' : '¡Me lo pongo!',
      body: (
        <>
          <p className="party-jp" lang="ja"><Ja text="おめでとう！" /></p>
          <h2>¡Tu marco del {z.es}!</h2>
          <FrameScene><div className="frame-prize"><FramedPhoto tier={frame} year={year} /></div></FrameScene>
          <p className="party-text">Es tuyo para siempre por practicar <b>{days.length} días</b> en {year}. Lleva {z.pair}: <Ja text={z.jp} /></p>
          <p className="party-text">Cada mes saldrá en el metal que ganes en el ranking. Se cambia tocando tu foto en Perfil.</p>
        </>
      ),
    }] : []),
    {
      id: 'cifras', label: 'Tu año en cifras', cta: 'Siguiente',
      body: (
        <>
          <h2>Tu año en cifras</h2>
          <div className="wrapped-stats">
            <Stat icon="tiempo" v={stats.seconds < 36000 ? fmtHours(stats.seconds) : `${Math.round(stats.seconds / 3600)} h`} l="de estudio" />
            <Stat icon="examen" v={<CountUp to={stats.tests} />} l={plural(stats.tests, 'test hecho', 'tests hechos')} />
            <Stat icon="vocab" v={<CountUp to={stats.total} />} l="preguntas respondidas" />
            <Stat icon="xp" v={stats.total ? <><CountUp to={Math.round((stats.correct / stats.total) * 100)} />%</> : '–'} l="de aciertos" />
            {badges.length > 0 && <Stat icon="trofeo" v={<CountUp to={badges.length} />} l={plural(badges.length, 'espíritu invocado', 'espíritus invocados')} />}
          </div>
        </>
      ),
    },
    {
      id: 'nivel', label: `Nivel ${stats.level.lv}`, cta: 'Siguiente',
      body: (
        <>
          <h2>Has llegado al nivel<span className="wrapped-num"><CountUp to={stats.level.lv} /></span></h2>
          <div className="level wrapped-level"><div className="bar"><div style={{ width: `${stats.level.progress * 100}%` }} /></div></div>
          <p className="party-text">Has ganado <Xp n={stats.xp} /> en {year}. En {next} sigues desde aquí.</p>
        </>
      ),
    },
    ...(badges.length ? [{
      id: 'badges', label: 'Tus espíritus', cta: 'Siguiente',
      body: (
        <>
          <h2>Tus espíritus de {year}</h2>
          <div className={`wrapped-badges ${badges.length < 5 ? 'few' : ''}`}>{badges.map((id) => <Badge key={id} id={id} />)}</div>
          <p className="party-text">{badges.length === 1 ? 'Una piedra completa, un espíritu para siempre.' : `${badges.length} piedras completas, semana a semana.`}</p>
        </>
      ),
    }] : []),
    { id: 'compartir', label: `Comparte tu ${year}`, cta: `¡A por ${next}!`, body: (
      <>
        <h2>Comparte tu {year}</h2>
        <div className="wrapped-card">{img && <img src={img.url} alt={`Resumen de tu ${year} en Nekongo`} draggable={false} />}</div>
        <p className="muted wrapped-msg" role="status">{msg}</p>
      </>
    ) },
  ]
  const step = steps[Math.min(at, steps.length - 1)]
  const last = at >= steps.length - 1
  useEffect(() => setSharing(last), [last])
  /** En la última no cierra: solo su botón */
  const stories = useStories((by) => { if (steps[at + by]) setAt(at + by) })
  useEffect(() => { body.current?.scrollTo(0, 0) }, [at])
  useEffect(() => { if (step.id === 'racha') { playPrize('llama', .1); return stopPrizes } }, [step.id])
  /** En el paso del marco: ponérselo o dejarlo para luego */
  const gift = step.id === 'marco' && state.frame !== year

  return (
    <div className="modal party wrapped prize-back" style={yearBack(step.id)} {...stories}>
      {(step.id === 'inicio' || step.id === 'marco') && <Confetti />}
      <div className={`modal-card party-card ${step.id === 'racha' ? 'after' : ''}`} role="dialog" aria-modal="true" aria-label={step.label}>
        <div className="wrapped-dots" role="img" aria-label={`Paso ${at + 1} de ${steps.length}`}>{steps.map((s, i) => <i key={s.id} className={i <= at ? 'on' : ''} />)}</div>
        <div key={step.id} ref={body} className={`party-body wrapped-body ${back ? 'is-back' : ''}`} aria-live="polite">{step.body}</div>
        <button className="btn primary wide" autoFocus onClick={() => { if (gift) setFrame(year); if (last) onClose(); else setAt(at + 1) }}>{step.cta}</button>
        {last && <button className="btn wide" disabled={!img} onClick={share}>Compartir imagen</button>}
        {gift && <button className="link promo-later" onClick={() => setAt(at + 1)}>Ahora no</button>}
        {/* Solo para lectores de pantalla, que no pueden deslizar ni tocar los lados */}
        {at > 0 && <button className="sr-only" tabIndex={-1} onClick={() => setAt(at - 1)}>Atrás</button>}
      </div>
    </div>
  )
}

/** Módulo de Perfil para volver a ver el resumen; desaparece el 8 de enero. */
export function WrappedBanner() {
  const today = useToday()
  const days = useStore((s) => s.days)
  const [open, setOpen] = useState<string | null>(null)
  const year = lastYear(today)
  const show = wrappedWeek(today) && hasWrapped(days, year)
  return (
    <>
      {show && (
        <button className="wrapped-banner" onClick={() => setOpen(year)}>
          <img src="./covers/home.webp" alt="" draggable={false} />
          <span className="wrapped-banner-text"><b>Tu {year} en Nekongo</b><span>Vuelve a ver tu resumen del año. Solo hasta el 7 de enero.</span></span>
          <span className="wrapped-banner-go" aria-hidden>›</span>
        </button>
      )}
      {open && <Wrapped year={open} onClose={() => setOpen(null)} />}
    </>
  )
}
