import { useState } from 'react'
import { sceneOf } from '../lib/animos'
import { useBack } from '../lib/back'
import { surveyDue } from '../lib/difficulty'
import { Ja, RomajiOn } from '../lib/furigana'
import { answerSurvey, DIFFICULTY, openSurvey, THANKS, type Difficulty } from '../lib/opinion'
import { getState } from '../lib/store'
import { Animo } from './Animo'
import { showSnack } from './Snackbar'
import './welcome.css'

const SAYS = {
  dificil: { jp: 'だいじょうぶ？', title: 'Daijōbu?', text: 'Hemos notado que las últimas preguntas no han ido muy bien. ¡Ánimo! Tómatelo con calma: esto va más de constancia que de perfección.' },
  facil: { jp: 'すごい！', title: 'Sugoi!', text: '¡Casi no fallas ninguna! A lo mejor te apetece algo más difícil.' },
}

/** Tras un test, si las últimas respuestas han sido casi todas malas o casi todas buenas: pregunta qué tal la dificultad y la ajusta (lib/difficulty.ts). Sale después de los premios (BadgeNews). En los Reels, lo mismo en un reel: components/HowHard.tsx */
export function Daijobu({ onClose }: { onClose: () => void }) {
  const [why] = useState(() => surveyDue(getState())?.why ?? 'dificil')
  const [scene] = useState(() => sceneOf(why === 'facil' ? 'animado' : 'triste'))
  const { jp, title, text } = SAYS[why]
  const done = (answer?: Difficulty) => {
    const at = openSurvey(), thanks = answer && THANKS[answer]
    if (answer) answerSurvey(at, answer)
    onClose()
    if (thanks) showSnack({ text: <><b>{thanks.title.replace(/[^!]$/, '$&.')}</b> {thanks.text}</>, ms: 8000 })
  }
  useBack(true, () => done())
  return (
    <div className="modal party">
      <div className="modal-card party-card welcome welcome-hola daijobu" role="dialog" aria-modal="true" aria-labelledby="daijobu-title">
        <div className="party-body">
          <Animo scene={scene} />
          {/* El título ya es su rōmaji */}
          <RomajiOn value={false}><p className="party-jp" lang="ja"><Ja text={jp} /></p></RomajiOn>
          <h2 id="daijobu-title">{title}</h2>
          <p className="party-text">{text}</p>
          <p className="party-text"><b>¿Qué tal la dificultad?</b></p>
        </div>
        <div className="welcome-options">
          {DIFFICULTY.map((d) => <button key={d.id} className="card" onClick={() => done(d.id)}>{d.label}</button>)}
          <button className="link promo-later" onClick={() => done()}>Ahora no</button>
        </div>
      </div>
    </div>
  )
}
