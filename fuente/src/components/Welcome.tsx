import { useState } from 'react'
import { accountsEnabled } from '../lib/account'
import { PLACEMENT_LENGTH, placementTest } from '../lib/placement'
import { unlockN4 } from '../lib/store'
import type { StartQuiz } from '../App'
import { ThumbsUp } from './ThumbsUp'
import './welcome.css'

/** Al estrenar la app: da la bienvenida y pregunta cuánto japonés se sabe. onClose la da por vista. */
export function Welcome({ first = 'hola', start, onClose, onAccount, onKanji }: { /** Pantalla en la que se abre */ first?: 'hola' | 'prueba'; start: StartQuiz; onClose: () => void; onAccount: () => void; onKanji: () => void }) {
  const [step, setStep] = useState<'hola' | 'prueba' | 'n3'>(first)
  const title = { hola: 'Bienvenido a Nekongo', prueba: '¿Vemos qué nivel tienes?', n3: '¡Qué nivelazo!' }[step]
  return (
    <div className="modal party">
      <div className="modal-card party-card welcome" role="dialog" aria-modal="true" aria-label={title} key={step}>
        <div className="party-body">
          {step === 'prueba' ? <div className="cat-up cat-still" aria-hidden><img src="./covers/gato-bandana.webp" alt="" draggable={false} /></div> : <ThumbsUp />}
          <p className="party-jp" lang="ja">{{ hola: 'ようこそ！', prueba: 'がんばって！', n3: 'すごい！' }[step]}</p>
          <h2>{title}</h2>
          {step === 'hola' && <p className="party-text welcome-ask">¿Habías estudiado japonés alguna vez?</p>}
          {step === 'prueba' && <p className="party-text">Haz un test de {PLACEMENT_LENGTH} preguntas del nivel N5. Con el resultado ponemos una nota aproximada a cada tema, para que sepas por dónde seguir.</p>}
          {step === 'n3' && <>
            <p className="party-text">Todavía estamos trabajando en mejorar el contenido para los niveles superiores de japonés.</p>
            <p className="party-text">Por ahora puedes repasar todo lo relacionado con el <b>N5 y el N4</b>, que ya tienes abiertos, y practicar kanji si te interesa.</p>
          </>}
        </div>
        {step === 'hola' && (
          <div className="welcome-options">
            <button className="card" onClick={onClose}>No, empiezo de cero</button>
            <button className="card" onClick={() => setStep('prueba')}>Sí, sé algo, pero no mucho</button>
            <button className="card" onClick={() => { unlockN4(); setStep('n3') }}>Sí, tengo ya un nivel N3</button>
            {accountsEnabled && <button className="link promo-later" onClick={() => { onClose(); onAccount() }}>Ya tengo cuenta</button>}
          </div>
        )}
        {step === 'prueba' && <>
          <button className="btn primary wide" autoFocus onClick={() => { onClose(); start(placementTest()) }}>Hacer el test</button>
          <button className="link promo-later" onClick={onClose}>Ahora no</button>
        </>}
        {step === 'n3' && <>
          <button className="btn primary wide" autoFocus onClick={onClose}>Repasar N5 y N4</button>
          <button className="btn wide" onClick={() => { onClose(); onKanji() }}>Practicar kanji</button>
          <button className="link promo-later" onClick={onClose}>Ahora no</button>
        </>}
      </div>
    </div>
  )
}
