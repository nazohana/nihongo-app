import { useState, type CSSProperties } from 'react'
import { sceneOf } from '../lib/animos'
import { dotted } from '../lib/dot'
import { Ja } from '../lib/furigana'
import { looks, type Mission, type MissionNews } from '../lib/missions'
import { BAR_MS } from '../lib/sounds'
import { Screen } from './AfterTest'
import { Animo } from './Animo'
import { Confetti } from './Confetti'
import { EASE, Scene, type Key, type Script } from './Scene'
import { ImgTag } from './ui'
import './mission-news.css'

/* Lo que pasa con las misiones semanales, a pantalla completa: la que ha avanzado o se ha completado y, con toda la tanda hecha, su celebración. Sale al acabar el test (Quiz.tsx) o, si fue un duelo, antes de su omamori (BadgeNews). */

const { IN, OUT, SOFT } = EASE

/** El sello cae en `at`, y lo que tiene debajo lo nota */
const stampKeys = (at: number): Key[] => [[at - 230, { opacity: 0, transform: 'scale(3.4) rotate(8deg)' }, IN], [at - 120, { opacity: 1, transform: 'scale(2.5) rotate(0deg)' }, IN], [at, { opacity: 1, transform: 'scale(.9) rotate(-8deg)' }, OUT], [at + 160, { opacity: 1, transform: 'scale(1.06) rotate(-8deg)' }, SOFT], [at + 300, { opacity: 1, transform: 'scale(1) rotate(-8deg)' }]]
const hitKeys = (at: number): Key[] => [[at, { transform: 'scale(1)' }, OUT], [at + 70, { transform: 'scale(.95) rotate(1.5deg)' }, OUT], [at + 210, { transform: 'scale(1.03) rotate(-1deg)' }, SOFT], [at + 380, { transform: 'scale(1) rotate(0deg)' }]]
const Stamp = ({ className = '' }: { className?: string }) => <span className={`grade grade-A mission-stamp ${className}`}><b lang="ja">済</b><small>Hecha</small></span>

/** La tarjeta llega, la barra se llena (solo en las de varias lecciones, que son las que la llevan) y, si está completada, le cae el sello */
function cardScript({ done, kind }: Mission, from: number, to: number): Script {
  const counted = isCounted(kind), full = 650 + (counted ? BAR_MS : 0), stamp = full + (counted ? 450 : 350)
  return {
    ms: done ? stamp + 650 : full + 350,
    sounds: [...(counted ? [['barra', 650] as [ 'barra', number]] : []), ...(done ? [['sello', stamp] as ['sello', number]] : [])],
    tracks: [
      ['.mission-in', [[0, { opacity: 0, transform: 'translateY(60px) scale(.8)' }, 'cubic-bezier(.3, 1.5, .5, 1)'], [480, { opacity: 1, transform: 'none' }]]],
      ...(counted ? [
        ['.tc-bar span', [[0, { width: `${from}%` }], [650, { width: `${from}%` }, 'cubic-bezier(.3, 1.3, .5, 1)'], [full, { width: `${to}%` }]]],
        ['.count-was', [[0, { visibility: 'visible' }], [full - 250, { visibility: 'visible' }, 'step-end'], [full - 249, { visibility: 'hidden' }]]],
        ['.count-now', [[0, { visibility: 'hidden' }], [full - 250, { visibility: 'hidden' }, 'step-end'], [full - 249, { visibility: 'visible', transform: 'scale(1.35)' }, OUT], [full, { visibility: 'visible', transform: 'scale(1)' }]]],
      ] as Script['tracks'] : []),
      ...(done ? [['.mission-hit', hitKeys(stamp)], ['.mission-stamp', stampKeys(stamp)]] as Script['tracks'] : []),
    ],
  }
}
const isCounted = (kind: Mission['kind']) => kind === 'practicas' || kind === 'zona'

/** Lo que falta para completarla */
function leftText({ kind, now, goal }: Mission) {
  const n = goal - now, [one, many] = kind === 'practicas' ? ['práctica', 'prácticas'] : ['lección', 'lecciones']
  return n === 1 ? `Solo te falta una ${one} para completar la misión.` : `Te faltan ${n} ${many} para completar la misión.`
}

function MissionStep({ news, last, onClose }: { news: Extract<MissionNews, { mission: Mission }>; last: boolean; onClose: () => void }) {
  const { mission, from, week, done, total } = news, { now, goal, kind } = mission
  // No cambia aunque llegue una sincronización
  const [{ tag, img, art, title, text }] = useState(() => looks.card(mission, week))
  const pct = (n: number) => Math.round((n / goal) * 100)
  const [script] = useState(() => cardScript(mission, pct(from), pct(now)))
  const head = mission.done ? '¡Misión completada!' : kind === 'practicas' ? `¡Ya llevas ${now} de ${goal}!` : '¡Tu misión avanza!'
  return (
    <Screen label={head} ok={mission.done && last ? '¡A por mi premio!' : 'Continuar'} onClose={onClose}>
      <p className="badge-new">Misión semanal</p>
      <Scene className="scene-mission" script={script}>
        <div className="mission-in"><div className="mission-hit">
          <div className="sub-card weekly-card">
            <span className="sub-img"><img src={img} style={art} className={art && 'cut'} alt="" draggable={false} /><ImgTag text={tag} /></span>
            <span className="sub-body">
              <span className="li-title"><Ja text={title} /></span>
              {!isCounted(kind) && <span className="sub-desc">{dotted(text)}</span>}
              {isCounted(kind) && <span className="mission-bar"><span className="tc-bar"><span style={{ width: `${pct(now)}%` }} /></span><small><span className="mission-count"><i className="count-was">{from}</i><i className="count-now">{now}</i></span>/{goal} completadas</small></span>}
            </span>
          </div>
          {mission.done && <Stamp />}
        </div></div>
      </Scene>
      <h2>{head}</h2>
      <p className="party-text">{!mission.done ? leftText(mission) : done === total ? 'Era la última que te quedaba esta semana.' : `Llevas ${done} de las ${total} de esta semana.`}</p>
    </Screen>
  )
}

const WORD: Record<number, string> = { 3: 'tres', 6: 'seis' }
/** Cada cuánto cae un sello en la celebración de la tanda */
const EVERY = 380
function AllDone({ news: { all, left, week }, onClose }: { news: Extract<MissionNews, { all: Mission[] }>; onClose: () => void }) {
  const [scene] = useState(() => sceneOf('euforico'))
  const [cards] = useState(() => all.map((m) => looks.card(m, week)))
  const [script] = useState<Script>(() => {
    const at = (i: number) => 900 + i * EVERY, end = at(all.length - 1) + 450
    return {
      ms: end + 250, sounds: [...all.map((_, i): ['sello', number] => ['sello', at(i)]), ['badge', end]],
      tracks: all.flatMap((_, i): Script['tracks'] => [
        [`.mission-mini:nth-child(${i + 1})`, [[i * 90, { opacity: 0, transform: 'translateY(40px) scale(.7)' }, 'cubic-bezier(.3, 1.5, .5, 1)'], [i * 90 + 380, { opacity: 1, transform: 'none' }], ...hitKeys(at(i))]],
        [`.mission-mini:nth-child(${i + 1}) .mission-stamp`, stampKeys(at(i))],
      ]),
    }
  })
  const title = `¡${WORD[all.length] ?? all.length} misiones completadas!`.replace(/^¡./, (x) => x.toUpperCase())
  return (
    <>
      <Screen label={title} prize="misiones" ok="¡A por mi premio!" onClose={onClose}>
        <div className="missions-hero"><Animo scene={scene} /></div>
        <Scene className="scene-missions" script={script}>
          {cards.map(({ img, art }, i) => <span key={i} className="mission-mini" style={{ '--i': i } as CSSProperties}><span><img src={img} style={art} className={art && 'cut'} alt="" draggable={false} /></span><Stamp /></span>)}
        </Scene>
        <h2>{title}</h2>
        <p className="party-text">{left ? `Aún te ${left === 1 ? 'queda una' : `quedan ${left}`} esta semana. ¡Sigue así!` : '¡Has hecho todas las de esta semana! El lunes llegan otras.'}</p>
      </Screen>
      <div className="result-confetti"><Confetti /></div>
    </>
  )
}

/** `last`: lo siguiente es ya el premio */
export const MissionScreen = ({ news, last, onClose }: { news: MissionNews; last: boolean; onClose: () => void }) =>
  'all' in news ? <AllDone news={news} onClose={onClose} /> : <MissionStep news={news} last={last} onClose={onClose} />
