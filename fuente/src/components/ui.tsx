import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { dot, dotted } from '../lib/dot'
import { Es, Ja } from '../lib/furigana'
import { kanjiNumber } from '../lib/kanjiNumber'
import { cutOf, patternOf } from '../lib/pattern'
import { leftText, type Left } from '../lib/unfinished'
import { GoOn } from './GoOn'
import { HeroBar, watchScroll } from './HeroBar'
import { Price } from './Pearls'

/** Nombre de una sección: primero en español y, a su derecha, el japonés pequeño entre paréntesis; si no cabe, baja entero a la línea siguiente. Va dentro del título */
export const Named = ({ title, jp }: { title: ReactNode; jp?: string }) =>
  jp ? <span className="named"><span>{title}</span> <span className="named-jp" lang="ja">(<Ja text={jp} />)</span></span> : title

export function Header({ title, jp, onBack, right, pinned }: { title: string; /** En las páginas de detalle: la fila se queda fija arriba, con fondo en cuanto se desliza */ pinned?: boolean; jp?: string; onBack?: () => void; right?: ReactNode }) {
  useEffect(() => { document.querySelector('.content:not([hidden])')?.scrollTo(0, 0) }, [title])
  const head = useRef<HTMLElement>(null)
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const el = head.current!
    if (pinned) return watchScroll(el, () => { const box = el.closest('.content')!; setSolid(box.scrollTop > 0 && el.getBoundingClientRect().top <= box.getBoundingClientRect().top + parseFloat(getComputedStyle(box).paddingTop) + .5) })
  }, [pinned])
  return (
    <header className={`page-head ${pinned ? 'pinned' : ''} ${solid ? 'solid' : ''}`} ref={head}>
      {onBack && <button className="icon-btn" onClick={onBack} aria-label="Atrás">‹</button>}
      <div className="titles">
        <h1><Named title={title} jp={jp} /></h1>
      </div>
      {right}
    </header>
  )
}

/**
 * Cabecera de las páginas con ilustración: el dibujo a todo el ancho y el título en blanco encima. Lo demás va debajo.
 * Sin `onBack` va dentro de una pantalla con su propia fila de salir, como la lectura de la misión.
 * `img` tiene que verse nítida a ese tamaño: public/heads (scripts/cabeceras.py) o public/covers, nunca las tarjetas de 360 px.
 */
export function HeroHeader({ title, over, jp, img, art, lead, shut, bar, onBack, children }: { title: ReactNode; /** Sección a la que pertenece, en pequeño, lo primero */ over?: string; /** El nombre en japonés, detrás del español (Named) */ jp?: string; img: string; /** Trama de detrás (lib/pattern.ts): el dibujo va sin fondo, entero y centrado */ art?: CSSProperties; /** Una frase bajo el título: de qué va la página */ lead?: ReactNode; /** Aún no se ha llegado: el dibujo, en sepia */ shut?: boolean; /** Página de detalle: el ‹ va en una barra fija (HeroBar), con esto a su derecha si no es `true` */ bar?: ReactNode; onBack?: () => void; children?: ReactNode }) {
  useEffect(() => { if (onBack) document.querySelector('.content:not([hidden])')?.scrollTo(0, 0) }, [img])
  return (
    <>
      {bar && onBack && <HeroBar key={img} onBack={onBack}>{bar !== true && bar}</HeroBar>}
      <header className={`hero-head ${art ? 'hero-cut' : ''} ${shut ? 'shut' : ''}`} style={art}>
        <img src={img} alt="" draggable={false} onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
        {onBack && !bar && <button className="icon-btn" onClick={onBack} aria-label="Atrás">‹</button>}
        <div className="hero-head-text">
          {over && <span className="hero-head-over">{over}</span>}
          <h1><Named title={title} jp={jp} /></h1>
          {lead && <p className="hero-lead">{dotted(lead)}</p>}
          {children}
        </div>
      </header>
    </>
  )
}

/** La misma cabecera para un apartado dentro de una página, como los de la tienda */
export const SectionHero = ({ title, jp, img, children }: { title: string; jp?: string; img: string; children?: ReactNode }) => (
  <header className="hero-head hero-sec">
    <img src={img} alt="" loading="lazy" draggable={false} />
    <div className="hero-head-text">
      <h2><Named title={title} jp={jp} /></h2>
      {children}
    </div>
  </header>
)

export function Switch({ on, onChange, label, sub }: { on: boolean; onChange: (v: boolean) => void; label: ReactNode; sub?: ReactNode }) {
  return (
    <label className="switch-row">
      <span className="switch-label">{label}{sub && <small>{dotted(sub)}</small>}</span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch" aria-hidden />
    </label>
  )
}

/** Número de nivel en kanji. Los lectores de pantalla leen la cifra. */
export function LevelNum({ n }: { n: number }) {
  const text = kanjiNumber(n)
  return <><span className="sr-only">Nivel {n}</span><span className={`knum ${text.length > 2 ? 'long' : ''}`} lang="ja" aria-hidden>{text}</span></>
}

/** Icono ilustrado (public/icons/<name>.webp). Pesan poco: se piden antes que los dibujos, para que las barras no salgan vacías */
export function Icon({ name, size = 24, className = '' }: { name: string; size?: number; className?: string }) {
  return <img className={`ico ${className}`} src={`./icons/${name}.webp`} width={size} height={size} alt="" draggable={false} fetchPriority="high" />
}

/** Enseña y esconde la traducción. Es el único botón de traducir de la app: redondo, solo con el icono y, si hay botones de escuchar, en su fila y con su misma altura */
export const TranslateBtn = ({ on, onToggle }: { on: boolean; onToggle: () => void }) =>
  <button className={`translate-btn ${on ? 'on' : ''}`} aria-label="Traducción" aria-pressed={on} onClick={onToggle}><Icon name="traducir" size={26} /></button>

/** Aviso rojo de que hay algo pendiente: un punto o, con `n`, cuántas cosas. Es el único de la app (.badge, en styles.css); va dentro del dibujo que lo lleva. `card`: en una tarjeta o pieza grande con texto, más grande y arriba a la derecha. Sin `label`, lo cuenta ya el botón que lo lleva */
export const Badge = ({ n, label, card }: { n?: number; label?: string; card?: boolean }) =>
  <i className={card ? 'badge on-card' : 'badge'} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>{n && n > 99 ? '99+' : n}</i>

/** Símbolo de la XP */
export const XpIcon = ({ alt = '' }: { alt?: string }) => <img className="xp-ico" src="./icons/experiencia.webp" width={224} height={256} alt={alt} draggable={false} />
/** Cantidad de XP: siempre el número y detrás su símbolo, sin separarse al cambiar de línea */
export const Xp = ({ n, sign = '' }: { n: number; sign?: string }) => <span className="xp-n">{sign}{n.toLocaleString('es-ES', { useGrouping: true })}<XpIcon alt=" puntos de experiencia" /></span>

export function Progress({ pct }: { pct?: number }) {
  if (pct === undefined) return null
  return <span className={`pct ${pct >= 80 ? 'good' : ''}`}>{pct}%</span>
}

/** Bloque «elige qué incluir y empieza un test». */
export function Selector<T extends { id: string; title: ReactNode; sub?: ReactNode; disabled?: boolean }>({
  items, selected, setSelected, onStart, unit = ['tema', 'temas'],
}: { items: T[]; selected: Set<string>; setSelected: (s: Set<string>) => void; onStart: () => void; unit?: [string, string] }) {
  const n = items.filter((i) => !i.disabled && selected.has(i.id)).length
  const enabled = items.filter((i) => !i.disabled)
  const all = enabled.every((i) => selected.has(i.id))
  return (
    <div className="panel">
      <div className="panel-row">
        <button className="link" onClick={() => setSelected(all ? new Set() : new Set(enabled.map((i) => i.id)))}>{all ? 'Quitar todos' : 'Seleccionar todos'}</button>
      </div>
      {items.map((i) => (
        <label key={i.id} className="switch-row check-row">
          <span className="switch-label">{i.title}{(i.disabled || i.sub) && <small>{i.disabled ? 'En preparación' : i.sub}</small>}</span>
          <Check on={selected.has(i.id)} label="Incluir" onChange={(v) => {
            if (i.disabled) return
            const s = new Set(selected)
            v ? s.add(i.id) : s.delete(i.id)
            setSelected(s)
          }} />
        </label>
      ))}
      <button className="btn primary wide" disabled={!n} onClick={onStart}>Practica {n} {n === 1 ? unit[0] : unit[1]}</button>
    </div>
  )
}

/** Portada ilustrada: en las rutas del N5, el animal de su carta sobre la trama de su zona; si no está disponible, muestra un bloque de color. */
export function Cover({ id, className = '', tag }: { id: string; className?: string; tag?: string }) {
  const art = patternOf(id)
  return (
    <span className={`cover ${className}`}>
      <img src={art ? cutOf(id) : `./covers/${id}.webp`} style={art} className={art && 'cut'} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
      {tag && <ImgTag text={tag} />}
    </span>
  )
}

/** Flecha a la derecha de las tarjetas horizontales que se tocan */
export const Chev = () => <span className="chev" aria-hidden>›</span>

/** Casilla de verificación con el estilo de la app. */
export function Check({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="check" aria-label={label} onClick={(e) => e.stopPropagation()}>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span className="check-box" aria-hidden>✓</span>
    </label>
  )
}

/** Etiqueta de una tarjeta con dibujo: siempre dentro de su imagen, arriba a la izquierda. La letra mengua si la imagen es estrecha, para no cortar el texto. */
export const ImgTag = ({ text }: { text: string }) => <span className="tag img-tag" style={{ '--n': text.length } as CSSProperties}>{text}</span>

export interface PickItem { id: string; title: ReactNode; desc?: ReactNode; img: string; /** Trama de detrás, si el dibujo va sin fondo */ art?: CSSProperties; pct?: number; /** Sin aprobar suelta, pero con el test final de su tema aprobado: cuenta como hecha, sin nota */ learned?: boolean; disabled?: boolean; /** Bloqueada: lo que cuesta. Se puede abrir, pero no elegir */ price?: number; /** Su test está a medias */ left?: Left }

/**
 * Rejilla de tarjetas ilustradas: tocar la tarjeta abre su contenido, donde se practica solo esa,
 * y las casillas marcadas forman el test mixto del botón de abajo.
 */
export function PickGrid({ items, selected, setSelected, onOpen, onStart, unit = ['tema', 'temas'] }: {
  items: PickItem[]; selected: Set<string>; setSelected: (s: Set<string>) => void
  onOpen: (id: string) => void; /** Sin esto no lleva botón: lo pone la página */ onStart?: () => void; unit?: [string, string]
}) {
  const enabled = items.filter((i) => !i.disabled && !i.price)
  const all = enabled.length > 0 && enabled.every((i) => selected.has(i.id))
  const n = enabled.filter((i) => selected.has(i.id)).length
  return (
    <>
      <div className="panel-row" hidden={!enabled.length}>
        <button className="link" onClick={() => setSelected(all ? new Set() : new Set(enabled.map((i) => i.id)))}>{all ? 'Quitar todos' : 'Seleccionar todos'}</button>
      </div>
      <div className="sub-grid">
        {items.map((i) => (
          <div key={i.id} className={`sub-card ${i.disabled ? 'disabled' : ''} ${i.price ? 'shut' : ''}`} role="button" tabIndex={0} onClick={() => onOpen(i.id)} onKeyDown={(e) => e.key === 'Enter' && onOpen(i.id)}>
            <span className="sub-img"><img src={i.img} style={i.art} className={i.art && 'cut'} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />{(i.left || i.disabled || i.learned || i.pct === undefined) && <ImgTag text={i.left ? 'A medias' : i.disabled ? 'En preparación' : i.learned ? '✓ Hecho' : i.price ? 'Bloqueado' : 'Sin empezar'} />}</span>
            <Grade pct={i.pct} />
            <span className="sub-body">
              <span className="li-title">{i.title}</span>
              {i.left ? <span className="sub-desc">{leftText(i.left.saved)}</span> : i.desc && <span className="sub-desc">{typeof i.desc === 'string' ? <Es text={dot(i.desc)} /> : i.desc}</span>}
              {i.left && <GoOn left={i.left} />}
              <span className="sub-foot">
                {!!i.price && <span className="sub-price"><Icon name="lock" size={22} /><Price n={i.price} /></span>}
                {!i.disabled && i.pct !== undefined && <Progress pct={i.pct} />}
                <span className="sub-actions">
                  {!i.disabled && !i.price && <Check on={selected.has(i.id)} label="Incluir en la práctica" onChange={(v) => { const s = new Set(selected); v ? s.add(i.id) : s.delete(i.id); setSelected(s) }} />}
                </span>
              </span>
            </span>
            {!i.disabled && <Chev />}
          </div>
        ))}
      </div>
      {!!enabled.length && onStart && <div className="sticky-cta">
        <button className="btn primary wide" disabled={!n} onClick={onStart}>Practica {n} {n === 1 ? unit[0] : unit[1]}</button>
      </div>}
    </>
  )
}

/** Nota tipo sello: A = 100%, B = 80–99% (aprobado), C = menos del 80%. */
export const gradeOf = (pct?: number) => (pct === undefined ? null : pct >= 100 ? 'A' : pct >= 80 ? 'B' : 'C')
export function Grade({ pct }: { pct?: number }) {
  const g = gradeOf(pct)
  if (!g) return null
  return <span className={`grade grade-${g}`} title={`Nota ${g} · mejor resultado ${pct}%`} aria-label={`Nota ${g}`}><span>{g}</span></span>
}
