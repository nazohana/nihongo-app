import { zodiacOf } from '../lib/badges'
import { Ja } from '../lib/furigana'
import { Screen } from './AfterTest'
import { Confetti } from './Confetti'
import { EASE, Scene, type Script } from './Scene'
import './new-year.css'

const { IN, OUT, SOFT } = EASE
/** Sale el sol, el primero del año, y el animal salta delante de él */
const JUMP = 700, LAND = 1250
const YEAR: Script = {
  ms: 2100, sounds: [['silueta', JUMP], ['badge', LAND]],
  tracks: [
    ['.year-sun', [[0, { transform: 'translateY(70%) scale(.6)', opacity: 0 }, OUT], [900, { transform: 'none', opacity: 1 }]]],
    ['.year-animal', [
      [JUMP, { transform: 'translateY(75%) scale(.35)', opacity: 0 }, OUT], [JUMP + 120, { transform: 'translateY(38%) scale(.6, .72)', opacity: 1 }, OUT], [JUMP + 380, { transform: 'translateY(-16%) scale(1.02, 1.1)', opacity: 1 }, IN],
      [LAND, { transform: 'translateY(0) scale(1.14, .86)' }, OUT], [LAND + 190, { transform: 'translateY(-4%) scale(.95, 1.07)' }, SOFT], [LAND + 380, { transform: 'translateY(0) scale(1.03, .97)' }, SOFT], [LAND + 540, { transform: 'none' }]]],
  ],
}

/** «Feliz año de la oveja»: la primera vez que se abre la app en el año, del 1 al 7 de enero. El animal sale solo de la fecha (ZODIAC, en data/badges.ts) y su dibujo está en public/zodiaco. */
export function NewYear({ year, onClose }: { year: string; onClose: () => void }) {
  const z = zodiacOf(year), title = `¡Feliz ${z.es}!`
  return (
    <>
      <Screen label={title} prize="anio" ok={`¡A por ${year}!`} onClose={onClose}>
        <p className="party-jp" lang="ja"><Ja text="明{あ}けまして おめでとう！" /></p>
        <h2>{title}</h2>
        <Scene className="scene-year" script={YEAR}>
          <span className="year-sun" />
          <span className="year-animal"><img src={`./zodiaco/${z.file}.webp`} alt="" draggable={false} /></span>
        </Scene>
        <p className="party-text">En Japón, {year} es <b><Ja text={z.jp} /></b>, el {z.es}. Gracias por estudiar con Nekongo. ¡Que sea un gran año!</p>
      </Screen>
      <div className="result-confetti"><Confetti /></div>
    </>
  )
}
