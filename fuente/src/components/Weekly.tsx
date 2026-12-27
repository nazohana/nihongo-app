import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { addDays } from '../lib/badges'
import { Ja } from '../lib/furigana'
import { WEEKLY_TIMES } from '../lib/weekly'
import { Deadline } from './Deadline'
import { OmamoriArt } from './LevelPath'
import { Grade, ImgTag, Progress, XpIcon } from './ui'
import './weekly.css'

/** Lo que se gana con una misión semanal: la XP multiplicada y un omamori dorado */
const WeeklyPrize = () => (
  <div className="weekly-prize">
    <span className="weekly-gift"><OmamoriArt className="weekly-omamori" color="oro" /><b>x1</b><span className="sr-only"> omamori dorado</span></span>
    <span className="weekly-gift weekly-xp"><XpIcon /><b>x{WEEKLY_TIMES}</b><span className="sr-only"> puntos de experiencia</span></span>
  </div>
)

/** El color del header acaba en recto a media altura de la última tarjeta: deja en --cut cuánto falta de ahí al final del módulo. */
export function useCut() {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    const measure = () => {
      const cards = el.querySelector<HTMLElement>('.weekly-cards')
      const last = cards && [...cards.querySelectorAll<HTMLElement>('.weekly-card, .deal-card')].pop()
      // Sin altura, la pestaña está oculta: se mide al volver
      if (last?.offsetHeight) el.style.setProperty('--cut', `${el.offsetHeight - cards!.offsetTop - last.offsetTop - last.offsetHeight / 2}px`)
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  })
  return ref
}

/** Módulo de Home de lo semanal, de «Sigue tu ruta», de «Japonés de guerrilla» y de los exámenes y de las gangas: header a todo el ancho, con su dibujo (public/media/<place>.webp) y las tarjetas dentro. `prize`: si queda algo por hacer que dé el premio. `action`: lo que va debajo del texto, sobre el color, si no lleva tarjetas, o el tiempo que queda. */
export function WeeklyModule({ place, title, text, prize, action, row, children }: { place: 'japon' | 'karaoke' | 'historietas' | 'ruta' | 'guerrilla' | 'examen-n5' | 'examen-n4' | 'gangas'; title: string; text: string; prize?: boolean; action?: ReactNode; /** Las tarjetas, en una fila que se desliza de lado */ row?: boolean; children?: ReactNode }) {
  const ref = useCut()
  return (
    <section ref={ref} className={`weekly weekly-${place}`} id={place}>
      <div className="weekly-top">
        <img src={`./media/${place}.webp`} alt="" />
        <div className="weekly-text">{prize && <WeeklyPrize />}<h2>{title}</h2><p>{text}</p>{action}</div>
      </div>
      {children && <div className={`weekly-cards ${row ? 'row' : ''}`}>{children}</div>}
    </section>
  )
}

/** Tarjeta de un ejercicio semanal o de un examen. `pct`: su nota de esta semana, si está hecho. `week`: la semana en que acaba, para enseñar el tiempo que queda. */
export function WeeklyCard({ img, tag, title, text, pct, week, cta = 'Empezar', repeat, disabled, onOpen }: { img: string; tag: string; title: string; text: ReactNode; pct?: number; week?: string; /** Texto del botón */ cta?: ReactNode; /** Se puede repetir siempre, como los exámenes: con nota sigue a color y con su botón */ repeat?: boolean; disabled?: boolean; onOpen: () => void }) {
  const done = pct !== undefined && !repeat
  return (
    <button className={`sub-card weekly-card ${done ? 'done' : ''}`} disabled={disabled} onClick={onOpen}>
      <span className="sub-img"><img src={img} alt="" loading="lazy" /><ImgTag text={tag} /></span>
      <Grade pct={pct} />
      <span className="sub-body">
        <span className="li-title"><Ja text={title} /></span>
        <span className="sub-desc">{text}</span>
        {!done && week && <Deadline weekly last={addDays(week, 6)} />}
        <span className="sub-foot">{done ? <><Progress pct={pct} />{week && <span className="sub-desc">El lunes, otra</span>}</> : <span className="weekly-cta">{cta}</span>}</span>
      </span>
    </button>
  )
}
