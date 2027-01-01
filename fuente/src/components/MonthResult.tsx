import { FrameScene } from './Scene'
import { useState } from 'react'
import { frameFor, addMonths, monthWord } from '../lib/badges'
import { sceneOf } from '../lib/animos'
import { useResult } from '../lib/ranking'
import { useStore } from '../lib/store'
import { Screen } from './AfterTest'
import { Animo } from './Animo'
import { FramedPhoto } from './Badges'
import { Confetti } from './Confetti'
import { Clouds } from './Clouds'
import { Face } from './Face'
import './month-result.css'

/* Al empezar el mes, a pantalla completa y una tras otra: el puesto del mes anterior y, a los tres primeros, su marco y su omamori (pendingResult, en lib/ranking.ts). */

/** El podio, con tu foto en tu escalón */
function Podium({ place }: { place: number }) {
  const photo = useStore((s) => s.photo) ?? ''
  return (
    <div className="podium" aria-hidden>
      {[2, 1, 3].map((n) => (
        <div key={n} className={`podium-${n} ${n === place ? 'mine' : ''}`}>
          {n === place && <span className="podium-photo"><Face photo={photo} /><Clouds photo={photo} /></span>}
          <b>{n}</b>
        </div>
      ))}
    </div>
  )
}

export function MonthResult({ month, onClose }: { month: string; onClose: () => void }) {
  const place = useResult(month)
  const won = !!frameFor(place).place
  const [scene] = useState(() => sceneOf('animado'))
  const title = `Quedaste ${place}.º en el ranking de ${monthWord(month)}`
  return (
    <>
      <Screen label={title} prize={won ? 'marco' : undefined} sound={won ? 'badge' : 'suerte'} ok={won ? '¡Soy lo más!' : '¡A por ello!'} onClose={onClose}>
        {won ? <Podium place={place} /> : <Animo scene={scene} />}
        <h2>{title}</h2>
        {won
          ? <p className="party-text"><b>¡Eres toda una leyenda!</b> Obtén tus premios ya mismo.</p>
          : <p className="party-text">¡Más suerte la próxima vez! Sigue esforzándote y llegarás lejos. <b>¡¡Ganbareee!!</b></p>}
      </Screen>
      {won && <div className="result-confetti"><Confetti /></div>}
    </>
  )
}

/** El marco ganado, que ya está puesto. month: el del ranking; se lleva todo el mes siguiente. */
export function FrameWon({ month, onClose }: { month: string; onClose: () => void }) {
  const { tier } = frameFor(useResult(month))
  const legend = useStore((s) => s.photo?.startsWith('leyenda/'))
  const now = monthWord(addMonths(month, 1))
  return (
    <Screen label={`¡Marco de ${tier}!`} prize="marco" ok="¡Me encanta!" onClose={onClose}>
      <h2>¡Marco de {tier}!</h2>
      <FrameScene><div className="frame-prize"><FramedPhoto tier={tier} /></div></FrameScene>
      <p className="party-text">{legend
        ? <>Lo verás en cuanto cambies de espíritu: te acompaña una leyenda, que tiene su propio marco. Se cambia tocando tu foto en Perfil.</>
        : <><b>Ya lo llevas puesto:</b> tu marco se ha cambiado solo.</>}</p>
      <p className="party-text">Lo llevarás todo {now}. ¡Sigue mejorando cada mes para ganar otro!</p>
    </Screen>
  )
}
