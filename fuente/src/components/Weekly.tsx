import { createContext, useContext, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { addDays } from '../lib/badges'
import { dot, dotted } from '../lib/dot'
import { Ja, toPlain } from '../lib/furigana'
import { homePattern } from '../lib/pattern'
import { WEEKLY_TIMES } from '../lib/pearls'
import { Deadline } from './Deadline'
import { OmamoriArt } from './LevelPath'
import { ShortText } from './ShortText'
import { GoOn } from './GoOn'
import { leftText, type Left } from '../lib/unfinished'
import { Chev, Grade, Icon, ImgTag, Progress, XpIcon } from './ui'
import './weekly.css'

/** Lo que se gana con las misiones semanales: la XP multiplicada y un omamori dorado */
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
    const el = ref.current
    if (!el) return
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

/** El módulo es un reel de la pestaña Reels (ReelsFeed.tsx): ocupa toda la pantalla */
export const AsReel = createContext(false)

/** Módulo de Home: header a todo el ancho, con su dibujo (public/media/<img>.webp) y las tarjetas dentro. `prize`: enseña el omamori dorado y el X3. `action`: el tiempo que queda, debajo del texto. `button`: su botón, si no lleva tarjetas: entonces es una tarjeta redondeada, con los márgenes de la página, y toda ella va también al ejercicio que toca. `onOpen`: abre su sección, desde `all` o, si no hay `button`, al tocar el header. */
export function WeeklyModule({ place, img = place, art, over, title, text, prize, action, button, second, all, row, onOpen, children }: { place: 'misiones' | 'alfabetos' | 'reels' | 'practica-n5' | 'practica-n4' | 'parada' | 'vocabulario' | 'japon' | 'karaoke' | 'historietas' | 'ruta' | 'guerrilla' | 'examen-n5' | 'examen-n4' | 'gangas'; img?: string; /** En vez de `img`: un dibujo aparte y el fondo que lleva detrás */ art?: { figure: ReactNode; back?: CSSProperties }; /** Encima del título, en pequeño */ over?: string; title: string; text: string; prize?: boolean; action?: ReactNode; button?: { label: string; onClick: () => void; /** El principal, relleno; el de la Ruta lo es siempre */ primary?: boolean }; /** Otro botón debajo, solo con el trazo */ second?: { label: ReactNode; onClick: () => void }; /** Lo que abre, bajo el botón: «Ver todas las historietas» */ all?: string; onOpen?: () => void; /** Las tarjetas, en una fila que se desliza de lado */ row?: boolean; children?: ReactNode }) {
  const reel = useContext(AsReel), ref = useCut(), src = `./media/${img}.webp`, route = place === 'parada' || place === 'ruta', back = homePattern(route ? 'ruta' : place, img)
  if (reel) {
    const clear = !art && img.startsWith('zona-')
    return (
      <section className={`reel-mod weekly-${place} ${art ? 'mod-art' : ''}`} style={art?.back ?? (clear ? back : undefined)}>
        <div className="mod-in">
          <div className="mod-pic">{art?.figure ?? <span className="mod-draw"><img src={src} alt="" draggable={false} />{back && !clear && <span className="mod-trama" style={back} />}</span>}</div>
          {over && <span className="reel-over">{over}</span>}
          <h2>{title}</h2>
          <ShortText key={text} text={dot(text)} />
          {action}
          {children && <div className={`weekly-cards ${row ? 'row' : ''}`}>{children}</div>}
          {button && <button className={`btn weekly-go ${route || button.primary ? 'primary' : 'secondary'}`} onClick={button.onClick}>{button.label}</button>}
          {second && <button className="btn weekly-go secondary" onClick={second.onClick}>{second.label}</button>}
          {onOpen && (all || children) && <button className="link weekly-all" onClick={onOpen}>{all ?? 'Ver toda la tienda'}</button>}
        </div>
      </section>
    )
  }
  return (
    <section ref={ref} className={`weekly weekly-${place} ${children ? '' : 'weekly-solo'} ${art ? 'weekly-art' : ''}`} id={place} style={art?.back && ({ '--bg-top': art.back.backgroundColor } as CSSProperties)}>
      <div className="weekly-top">
        {art ? <><span className="weekly-fill" style={art.back} />{art.figure}</> : <>
          <img src={src} alt="" />
          {children && back && <span className="weekly-trama" style={back} />}
          {!children && <span className="weekly-fill">{back && <span className="weekly-trama" style={back} />}<img src={src} alt="" /></span>}
        </>}
        <div className="weekly-text">{prize && <WeeklyPrize />}{over && <span className="weekly-over">{over}</span>}<h2>{title}</h2>{children ? <p>{dot(text)}</p> : <ShortText key={text} text={dot(text)} />}{action}{button && <button className={`btn weekly-go ${route || button.primary ? 'primary' : 'secondary'}`} onClick={button.onClick}>{button.label}</button>}{second && <button className="btn weekly-go secondary" onClick={second.onClick}>{second.label}</button>}{button && onOpen && all && <button className="link weekly-all" onClick={onOpen}>{all}</button>}</div>
      </div>
      {(button || onOpen) && <button className="weekly-open" onClick={button?.onClick ?? onOpen} aria-label={button?.label ?? `Ver ${title}`} />}
      {children && <div className={`weekly-cards ${row ? 'row' : ''}`}>{children}</div>}
    </section>
  )
}

export interface CardProps { img: string; /** Trama de detrás, si el dibujo va sin fondo */ art?: CSSProperties; tag: string; title: string; text: ReactNode; place?: string; pct?: number; done?: boolean; week?: string; /** Lo que pasa al tocarla, si hay que decirlo: por qué pregunta sigue o cuánto cuesta */ note?: ReactNode; /** Lo mismo, con aspecto de botón y sin la flecha */ cta?: ReactNode; /** Qué porcentaje acierta todo */ ace?: number; /** Cuánto se lleva hecho */ bar?: { pct: number; label: string }; /** Se puede repetir siempre, como los exámenes: con nota sigue a color */ repeat?: boolean; /** Aún no ha salido */ locked?: boolean; disabled?: boolean; onOpen: () => void }
/** Tarjeta de un ejercicio semanal o de un examen. `pct`: su nota de esta semana, si está hecho. `week`: la semana en que acaba, para enseñar el tiempo que queda. `place`: la zona de Japón a la que pertenece. */
export function WeeklyCard(props: (CardProps & { left?: Left }) | { /** Está a medias: se continúa o se repite */ left: Left; img: string; art?: CSSProperties; title: string }) {
  const { left, img, art, title } = props
  if (left) return (
    <div className="sub-card weekly-card continue-card" onClick={left.go}>
      <span className="sub-img"><img src={img} style={art} className={art && 'cut'} alt="" loading="lazy" /><ImgTag text="A medias" /></span>
      <span className="sub-body">
        <span className="li-title"><Ja text={title} /></span>
        <span className="sub-desc">{leftText(left.saved, left.placement)}</span>
        <GoOn left={left} name={toPlain(title)} />
      </span>
    </div>
  )
  const { tag, text, place, pct, done = pct !== undefined, week, note, cta, ace, bar, repeat, locked, disabled, onOpen } = props as CardProps
  const over = done && !repeat
  return (
    <button className={`sub-card weekly-card ${over ? 'done' : ''} ${locked ? 'locked' : ''}`} disabled={disabled || locked} onClick={onOpen}>
      <span className="sub-img"><img src={img} style={art} className={art && 'cut'} alt="" loading="lazy" /><ImgTag text={tag} />{locked && <span className="weekly-lock"><Icon name="lock" size={30} /></span>}</span>
      <Grade pct={pct} />
      <span className="sub-body">
        {place && <span className="tag weekly-zone">{place}</span>}
        <span className="li-title"><Ja text={title} /></span>
        <span className="sub-desc">{dotted(text)}</span>
        {bar && <span className="mission-bar"><span className="tc-bar"><span style={{ width: `${bar.pct}%` }} /></span><small>{bar.label}</small></span>}
        {!over && ace !== undefined && <span className="weekly-ace">Solo el {ace}% acierta todo</span>}
        {!over && week && <Deadline weekly last={addDays(week, 6)} />}
        {over ? <span className="sub-foot"><Progress pct={pct} />{week && <span className="sub-desc">El lunes, otra.</span>}</span> : !locked && note && <span className="sub-foot"><span className="weekly-note">{note}</span></span>}
        {cta && <span className="btn primary card-cta">{cta}</span>}
      </span>
      {!locked && !disabled && !cta && <Chev />}
    </button>
  )
}
