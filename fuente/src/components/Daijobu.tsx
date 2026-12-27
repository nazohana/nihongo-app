import { useState } from 'react'
import { sceneOf } from '../lib/animos'
import { useBack } from '../lib/back'
import { Ja, RomajiOn } from '../lib/furigana'
import { DIFFICULTY, saveOpinion, weakTests, type Difficulty } from '../lib/opinion'
import { getState } from '../lib/store'
import { Animo } from './Animo'
import { showSnack } from './Snackbar'
import './welcome.css'

/** Tras varios tests flojos: da ánimos y pregunta qué tal la dificultad de la app. Sale después de los premios (BadgeNews). */
export function Daijobu({ onClose }: { onClose: () => void }) {
  const [pct] = useState(() => weakTests(getState(), Date.now()) ?? [])
  const [scene] = useState(() => sceneOf('triste'))
  const done = (answer?: Difficulty) => {
    saveOpinion(pct, answer)
    onClose()
    if (answer && answer !== 'bien') showSnack({ text: <><b>Seguimos trabajando en mejorar la app.</b> ¡Tus respuestas nos ayudan! ¡Muchas gracias!</>, ms: 8000 })
  }
  useBack(true, () => done())
  return (
    <div className="modal party">
      <div className="modal-card party-card welcome welcome-hola daijobu" role="dialog" aria-modal="true" aria-labelledby="daijobu-title">
        <div className="party-body">
          <Animo scene={scene} />
          {/* El título ya es su rōmaji */}
          <RomajiOn value={false}><p className="party-jp" lang="ja"><Ja text="だいじょうぶ？" /></p></RomajiOn>
          <h2 id="daijobu-title">Daijōbu?</h2>
          <p className="party-text">Hemos notado que los últimos tests no han ido muy bien. ¡Ánimo! Tómatelo con calma: esto va más de constancia que de perfección.</p>
          <p className="party-text"><b>¿Cómo ves la dificultad de la app?</b></p>
        </div>
        <div className="welcome-options">
          {DIFFICULTY.map((d) => <button key={d.id} className="card" onClick={() => done(d.id)}>{d.label}</button>)}
          <button className="link promo-later" onClick={() => done()}>Ahora no</button>
        </div>
      </div>
    </div>
  )
}
