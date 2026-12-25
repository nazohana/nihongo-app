import { useState } from 'react'
import { useBack } from '../lib/back'
import { Ja } from '../lib/furigana'
import { accountsEnabled } from '../lib/account'
import { PLACEMENT_LENGTH, placementTest } from '../lib/placement'
import { unlockN4 } from '../lib/store'
import type { StartQuiz } from '../App'
import { CatReading } from './CatReading'
import { ThumbsUp } from './ThumbsUp'
import './welcome.css'

/** Al estrenar la app: pregunta cuánto japonés se sabe. onClose la da por vista; onLevel dice si se empieza de cero. */
export function Welcome({ first = 'hola', start, onClose, onLevel, onAccount, onKanji }: { /** Pantalla en la que se abre */ first?: 'hola' | 'prueba'; start: StartQuiz; onClose: () => void; onLevel?: (zero: boolean) => void; onAccount: () => void; onKanji: () => void }) {
  const [step, setStep] = useState<'hola' | 'prueba' | 'n3'>(first)
  const enter = (zero = false) => { onLevel?.(zero); onClose() }
  // En la primera pregunta no hay a dónde volver
  useBack(step !== 'hola' || first !== 'hola', () => (step === 'prueba' && first === 'hola' ? setStep('hola') : enter()))
  const title = { hola: '¿Habías estudiado japonés alguna vez?', prueba: '¿Vemos qué nivel tienes?', n3: '¡Qué nivelazo!' }[step]
  return (
    <div className="modal party">
      <div className={`modal-card party-card welcome welcome-${step}`} role="dialog" aria-modal="true" aria-label={title} key={step}>
        <div className="party-body">
          {step === 'prueba' ? <div className="cat-up cat-still" aria-hidden><img src="./covers/gato-bandana.webp" alt="" draggable={false} /></div> : step === 'hola' ? <CatReading /> : <ThumbsUp />}
          {step !== 'hola' && <p className="party-jp" lang="ja"><Ja text={step === 'n3' ? 'すごい！' : 'がんばって！'} /></p>}
          <h2>{title}</h2>
          {step === 'prueba' && <p className="party-text">Haz un test de {PLACEMENT_LENGTH} preguntas del nivel N5. Con el resultado ponemos una nota aproximada a cada tema, para que sepas por dónde seguir.</p>}
          {step === 'n3' && <>
            <p className="party-text">Todavía estamos trabajando en mejorar el contenido para los niveles superiores de japonés.</p>
            <p className="party-text">Por ahora puedes repasar todo lo relacionado con el <b>N5 y el N4</b>, que ya tienes abiertos, y practicar kanji si te interesa.</p>
          </>}
        </div>
        {step === 'hola' && (
          <div className="welcome-options">
            <button className="card" onClick={() => enter(true)}>No, empiezo de cero</button>
            <button className="card" onClick={() => setStep('prueba')}>Sí, sé algo, pero no mucho</button>
            <button className="card" onClick={() => { unlockN4(); setStep('n3') }}>Sí, tengo ya un nivel N3</button>
            {accountsEnabled && <button className="link promo-later" onClick={() => { onClose(); onAccount() }}>Ya tengo cuenta</button>}
          </div>
        )}
        {step === 'prueba' && <>
          <button className="btn primary wide" autoFocus onClick={() => { enter(); start(placementTest()) }}>Hacer el test</button>
          <button className="link promo-later" onClick={() => enter()}>Ahora no</button>
        </>}
        {step === 'n3' && <>
          <button className="btn primary wide" autoFocus onClick={() => enter()}>Repasar N5 y N4</button>
          <button className="btn wide" onClick={() => { enter(); onKanji() }}>Practicar kanji</button>
          <button className="link promo-later" onClick={() => enter()}>Ahora no</button>
        </>}
      </div>
    </div>
  )
}
