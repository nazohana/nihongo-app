import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { SETS, SHEETS, type Animo as Mood } from '../data/animos'
import type { SpiritArt, SpiritKind } from '../data/spirits'
import type { Scene } from '../lib/animos'
import { seeded } from '../lib/random'
import { spiritOf } from '../lib/spirits'
import { Animo } from './Animo'
import { Clouds } from './Clouds'
import { Face } from './Face'
import './versus.css'

/*
 * Los dos espíritus de un duelo frente a frente. El dibujo sale de quiénes son: cada uno trae su animación de batalla, su primer plano (public/duelo/caras) y su color,
 * con rayos de sol detrás si es un kami y un remolino de humo si es un yokai.
 */

/** Color de cada uno, para que destaque sobre él, y otro muy distinto por si el rival lleva uno parecido */
const TINTS: Record<SpiritArt, [string, string]> = {
  neko: ['#c23b2a', '#2f7d86'], carpa: ['#2f7488', '#d9982f'], daruma: ['#2f8a78', '#dba038'], kasa: ['#dd9f35', '#2f7d86'], tambor: ['#33758a', '#dba038'], taza: ['#c8552f', '#33758a'],
  abanico: ['#2f7d86', '#7f8a3a'], sandalia: ['#bd4a33', '#2f7488'], kotatsu: ['#357f86', '#dba038'], piedra: ['#d56a55', '#dba038'], peonza: ['#dba038', '#33758a'], kokeshi: ['#3b8a76', '#dd9f35'],
  espejo: ['#e0a040', '#c8553c'], tetera: ['#8a9440', '#33758a'], zorro: ['#c64733', '#2f7488'], farolillo: ['#2f6079', '#bd4a33'], armadura: ['#db7f6c', '#2f8a78'], mortero: ['#35788f', '#c8552f'],
  pincel: ['#2f7d86', '#dba038'], cojin: ['#2f7488', '#dba038'], pergamino: ['#c8553c', '#2f7d86'], abaco: ['#2f8a78', '#c8552f'], bento: ['#dd9f35', '#2f7d86'], temari: ['#2f6079', '#c8553c'],
  campanilla: ['#c8553c', '#dba038'], kendama: ['#33758a', '#bd4a33'], furoshiki: ['#bd4a33', '#33758a'],
}
/** Los que aún no tienen primer plano: salen en el medallón, con su cara */
const NO_CLOSE_UP = new Set<SpiritArt>(['pincel', 'cojin', 'pergamino', 'abaco', 'bento', 'temari', 'campanilla', 'kendama', 'furoshiki'])
const OTHER: Record<SpiritKind, [string, string]> = { kami: ['#c8553c', '#33758a'], yokai: ['#33758a', '#dba038'] }
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const alike = (a: string, b: string) => { const p = rgb(a), q = rgb(b); return Math.hypot(...p.map((v, i) => v - q[i])) < 110 }

interface Fighter { photo?: string; art?: SpiritArt; kind: SpiritKind; /** Con primer plano */ close?: boolean }
const fighter = (photo?: string): Fighter => { const s = spiritOf(photo); return { photo, art: s?.art, kind: s?.kind ?? 'kami', close: !!s?.art && !NO_CLOSE_UP.has(s.art) } }
/** El color de cada uno en un duelo, según sus fotos. Si se parecen, el rival lleva el otro suyo */
export function duelTints(mine?: string, theirs?: string): [string, string] {
  const [a, b] = [fighter(mine), fighter(theirs)]
  const tint = (a.art ? TINTS[a.art] : OTHER[a.kind])[0], [first, second] = b.art ? TINTS[b.art] : OTHER[b.kind]
  return [tint, alike(tint, first) ? second : first]
}
/** Los que tienen la cara muy atrás se acercan al centro: cuánto, en partes de su ancho */
const NEARER: Partial<Record<SpiritArt, number>> = { armadura: .14, sandalia: .12, espejo: .06 }
const closeUp = (art: SpiritArt) => `./duelo/caras/${art}.webp`

/** Con qué animación llega cada uno: nunca los dos con el mismo ánimo. En el mismo duelo salen siempre las mismas. */
const BATTLE: Mood[] = ['enfadado', 'euforico', 'animado']
function battle(who: Fighter[], fight: string): (Scene | undefined)[] {
  const chance = seeded(fight), from = Math.floor(chance() * 3), step = 1 + Math.floor(chance() * 2)
  return who.map(({ art }, i) => {
    const set = art && SETS[art]?.[BATTLE[(from + i * step) % 3]]
    return art && set && { animo: BATTLE[(from + i * step) % 3], art, id: set[Math.floor(chance() * set.length)], line: '' }
  })
}

/** Quien no tiene dibujos de combate (un espíritu de la tienda sin ellos, una leyenda) sale en un medallón con su foto */
const Medal = ({ photo }: { photo?: string }) => <span className="versus-medal"><Face photo={photo} /><Clouds photo={photo} /></span>

function Entrance({ who, scene, side }: { who: Fighter; scene?: Scene; side: 'left' | 'right' }) {
  const ground = scene?.id && SHEETS[scene.id]
  return (
    <div className={`fighter fighter-${side}`}>
      <span className="fighter-shadow" />
      <div className="fighter-in">
        {scene ? <div className="fighter-stand" style={{ '--gx': ground ? ground[3] : 240, '--gy': ground ? ground[4] : 470 } as CSSProperties}><Animo scene={scene} /></div> : <Medal photo={who.photo} />}
      </div>
    </div>
  )
}

/** Rayas cinéticas: ángulo, dónde empieza, grosor y retraso de cada una. Siempre las mismas. */
const LINES = Array.from({ length: 40 }, (_, i) => ({ a: i * 9 + ((i * 37) % 7) - 3, from: 250 + ((i * 53) % 90), w: 3 + ((i * 29) % 6), wait: ((i * 17) % 11) * -.09 }))

interface Props {
  /** Foto de cada uno, como en State.photo */
  mine?: string; theirs?: string
  /** Lo que se lee junto a cada uno */
  left?: ReactNode; right?: ReactNode
  /** 1 si gana el de la izquierda y -1 si gana el otro */
  won?: number
  /** ventana: a toda pantalla, detrás del texto; hoja: en una ventana de las que suben; tarjeta: pequeño y quieto */
  size: 'ventana' | 'hoja' | 'tarjeta'
  /** Con la pelea antes del primer plano. De qué duelo es, para que siempre sea la misma. */
  fight?: string
}
export function Versus({ mine, theirs, left, right, won, size, fight }: Props) {
  const [a, b] = [fighter(mine), fighter(theirs)]
  const [tintL, tintR] = duelTints(mine, theirs)
  const [over, setOver] = useState(false)
  const scenes = useMemo(() => battle([fighter(mine), fighter(theirs)], fight ?? ''), [fight, mine, theirs])
  const result = won === undefined ? '' : won > 0 ? 'left-wins' : won < 0 ? 'right-wins' : ''
  return (
    <div className={`versus versus-${size} ${result}`} style={{ '--tint-l': tintL, '--tint-r': tintR } as CSSProperties}>
      <span className={`versus-side side-left of-${a.kind}`} /><span className={`versus-side side-right of-${b.kind}`} />
      <span className="versus-band" />
      {fight !== undefined && !over && (
        <div className="versus-fight" aria-hidden onAnimationEnd={(e) => { if (e.animationName === 'fight-zoom') setOver(true) }}>
          <Entrance who={a} scene={scenes[0]} side="left" /><Entrance who={b} scene={scenes[1]} side="right" />
        </div>
      )}
      <div className="versus-faces">
        <svg className="versus-lines" viewBox="-300 -300 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden>
          {LINES.map(({ a: turn, from, w, wait }, i) => <g key={i} transform={`rotate(${turn})`}><polygon points={`${from},0 640,${-w * 2.4} 640,${w * 2.4}`} style={{ animationDelay: `${wait}s` }} /></g>)}
        </svg>
        {[a, b].map((who, i) => (
          <div key={i} className={`versus-face face-${i ? 'right' : 'left'} ${who.close ? '' : 'is-medal'}`} style={who.art && NEARER[who.art] ? { '--near': NEARER[who.art] } as CSSProperties : undefined}>
            <div className="face-tense">{who.art && who.close ? <img src={closeUp(who.art)} alt="" draggable={false} decoding="sync" /> : <Medal photo={who.photo} />}</div>
          </div>
        ))}
        {size === 'ventana' && <span className="versus-shade" />}
        <img className="versus-vs" src="./duelo/vs.webp" alt={size === 'tarjeta' ? '' : 'contra'} draggable={false} />
        {left && <span className="versus-tag tag-left">{left}</span>}
        {right && <span className="versus-tag tag-right">{right}</span>}
      </div>
      <span className="versus-flash" aria-hidden />
    </div>
  )
}

/** Espera a tener los dibujos del duelo, como mucho segundo y medio, para que la pelea no empiece a medias */
export function useVersusReady(mine?: string, theirs?: string, fight?: string) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let on = true
    const who = [fighter(mine), fighter(theirs)], scenes = fight === undefined ? [] : battle(who, fight)
    const files = ['./duelo/vs.webp', ...who.flatMap((f, i) => {
      const id = scenes[i]?.id
      return [...(f.art && f.close ? [closeUp(f.art)] : []), `./duelo/${f.kind}.webp`, ...(id ? [`./animos/${id}.webp`] : [])]
    })]
    const all = Promise.all(files.map((src) => { const img = new Image(); img.src = src; return img.decode().catch(() => {}) }))
    Promise.race([all, new Promise((done) => setTimeout(done, 1500))]).then(() => { if (on) setReady(true) })
    return () => { on = false }
  }, [mine, theirs, fight])
  return ready
}
