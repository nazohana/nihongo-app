import type { CSSProperties, ReactNode } from 'react'
import type { Hero } from '../lib/pauses'
import type { PrizeSound } from '../lib/sounds'
import './gambare.css'
import './level-cats.css'

/* Los gatos de la subida de nivel. Sale uno al azar (pickHero, en lib/pauses.ts). Se mueven con CSS, en level-cats.css, y sus piezas se cortan con scripts/gato_aseo.py. */

const Piece = ({ name, className }: { name: string; className?: string }) => <img decoding="sync" className={className} src={`./aseo/${name}.webp`} alt="" draggable={false} />

/** Estela de la voltereta: trazo, color y cuándo sale, en segundos */
const TRAIL: [string, number, number][] = [['M-420 60Q-60 -190 250 80', 0, .48], ['M-420 190Q-90 -40 170 180', 1, .54], ['M-400 330Q-110 100 110 290', 2, .58], ['M-380 460Q-130 250 80 400', 0, .62]]
/** Líneas del golpe al caer: hacia abajo sobre el gato y hacia fuera desde el suelo */
const HIT: [string, number, number][] = [['M250 -110V60', 0, 0], ['M340 -160V20', 2, .03], ['M440 -140V40', 1, 0], ['M540 -100V50', 0, .04], ['M60 770L-110 700', 0, .02], ['M40 830L-160 830', 1, 0], ['M110 700L-20 580', 2, .05], ['M800 770L970 700', 0, .02], ['M820 830L1010 830', 1, 0], ['M770 700L890 580', 2, .05]]
const lines = (list: typeof HIT, name: string) => list.map(([d, k, at], i) => <path key={name + i} className={`k${k} ${name}`} d={d} pathLength={1} style={{ '--at': `${at}s` } as CSSProperties} />)

/** El gato ninja: entra dando volteretas desde fuera de la pantalla, cae con líneas de velocidad, humo y viento, y alza el shuriken */
const NinjaCat = () => (
  <div className="aseo ninja" aria-hidden>
    <span className="ninja-shadow" />
    <svg className="ninja-lines" viewBox="0 0 900 880">{lines(TRAIL, 'trail')}{lines(HIT, 'hit')}</svg>
    <Piece className="ninja-wind l" name="samurai-viento" />
    <Piece className="ninja-wind r" name="samurai-viento2" />
    <div className="ninja-pose"><div className="ninja-cat">
      <Piece className="ninja-tail" name="ninja-cola" />
      <div className="ninja-arm"><Piece name="ninja-brazo" /><i className="ninja-glint" /></div>
      <Piece className="ninja-body" name="ninja-cuerpo" />
      <Piece className="ninja-blink" name="ninja-parpadea" />
    </div></div>
    <div className="ninja-x"><div className="ninja-y"><Piece className="ninja-ball" name="ninja-bola" /></div></div>
    <Piece className="ninja-puff l" name="ninja-humo" />
    <Piece className="ninja-puff r" name="ninja-humo" />
    <Piece className="ninja-puff small l" name="ninja-humo" />
    <Piece className="ninja-puff small r" name="ninja-humo" />
  </div>
)

/** Tajos sobre las dos juntas del tronco */
const CUTS = ['M1236 175Q1150 390 1160 560', 'M1338 165Q1262 380 1252 565']
/** Astillas: cuál, hacia dónde salen, en % de su ancho, y giro */
const CHIPS: [number, number, number, number][] = [[1, -190, -150, -300], [2, -90, -260, 240], [1, 60, -290, 420], [2, 150, -200, -260], [1, 195, -90, 360], [2, -30, -160, -420], [1, 130, -120, 200], [2, 175, -250, 300]]

/** El samurái entra andando, se planta, desenvaina y corta en tres un tronco que llega volando; los trozos y las astillas caen al suelo */
const SamuraiCut = () => (
  <div className="aseo corte" aria-hidden>
    <span className="corte-shadow" />
    <Walk name="corte" />
    <Piece className="corte-ready" name="corte-listo" />
    <div className="corte-lunge"><Piece className="corte-slash" name="corte-tajo" /><i className="corte-glint" /></div>
    <div className="corte-fly">{[1, 2, 3].map((n) => <div key={n} className={`corte-log l${n}`}><Piece name={`corte-tronco${n}`} /></div>)}</div>
    {CHIPS.map(([n, x, y, r], i) => <div key={i} className="corte-chip" style={{ '--x': `${x}%`, '--y': `${y}%`, '--r': `${r}deg`, '--d': `${i * .012}s` } as CSSProperties}><Piece name={`corte-astilla${n}`} /></div>)}
    <svg className="corte-cuts" viewBox="470 110 1020 760">
      {CUTS.map((d, i) => <g key={i} style={{ '--at': `${i * .1}s` } as CSSProperties}><path className="edge" d={d} pathLength={1} /><path d={d} pathLength={1} /></g>)}
    </svg>
  </div>
)

/** Rayos alrededor de la geisha: sitio, tamaño y giro */
const BOLTS: [number, number, number, number][] = [[60, 250, 1.1, -24], [180, 60, .8, 8], [930, 420, 1, 24], [760, 40, .7, 14], [30, 560, .8, -40], [985, 640, .75, 48]]

/** La geisha toca el shamisen como una guitarra eléctrica: entra a pasitos, se arrodilla, rasguea a toda prisa sacudiendo la cabeza, con rayos en cada golpe fuerte, y al terminar se queda sonriendo */
const GeishaRock = () => (
  <div className="aseo geisha" aria-hidden>
    <svg className="geisha-fx" viewBox="10 10 990 970">
      <circle className="geisha-ring" cx="470" cy="520" r="420" pathLength={36} />
      <circle className="geisha-ring two" cx="470" cy="520" r="420" pathLength={36} />
      {BOLTS.map(([x, y, s, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path className={`geisha-bolt b${i % 2}`} d="M14-92-34 10H-4L-20 92 40-22H8L34-92Z" /></g>)}
    </svg>
    <Walk name="geisha" />
    <div className="geisha-all">
      <Piece className="geisha-body" name="geisha-cuerpo" />
      <div className="geisha-arm"><Piece name="geisha-brazo" /></div>
      <div className="geisha-head"><Piece className="geisha-look" name="geisha-mira" /><Piece className="geisha-sing" name="geisha-canta" /></div>
    </div>
  </div>
)

/** Entra andando desde fuera de la pantalla, por la izquierda */
const Walk = ({ name }: { name: string }) => <div className="walk"><div className="walk-bob"><Piece name={`${name}-paso1`} /><Piece className="walk-pass" name={`${name}-paso2`} /></div></div>

const HEROES: Record<Hero, () => ReactNode> = { ninja: NinjaCat, samurai: SamuraiCut, geisha: GeishaRock }
/** Sonido de cada uno y cuándo empieza, en segundos: a la vez que lo que se ve en level-cats.css */
export const HERO_SOUND: Record<Hero, [PrizeSound, number]> = { ninja: ['ninja', .2], samurai: ['tajo', 1.35], geisha: ['shamisen', 1.95] }

export function HeroCat({ hero }: { hero: Hero }) {
  const Drawing = HEROES[hero]
  return <Drawing />
}

const PIECES: Record<Hero, string[]> = {
  ninja: ['cuerpo', 'cola', 'parpadea', 'brazo', 'bola', 'humo'].map((n) => `ninja-${n}`),
  samurai: ['paso1', 'paso2', 'listo', 'tajo', 'tronco1', 'tronco2', 'tronco3', 'astilla1', 'astilla2'].map((n) => `corte-${n}`),
  geisha: ['paso1', 'paso2', 'cuerpo', 'mira', 'canta', 'brazo'].map((n) => `geisha-${n}`),
}
let loaded: HTMLImageElement[] = []
/** Deja listos los dibujos mientras se ve el resultado, para que el gato salga desde el primer instante */
export function loadHero(hero: Hero) {
  loaded = PIECES[hero].map((name) => { const img = new Image(); img.src = `./aseo/${name}.webp`; img.decode().catch(() => {}); return img })
}
