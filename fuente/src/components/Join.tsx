import { useEffect, useState } from 'react'
import { useBack } from '../lib/back'
import { Ja } from '../lib/furigana'
import { useAccount } from '../lib/account'
import { googleReturn } from '../lib/google'
import { Privacy, SignInForm } from './Account'
import { ThumbsUp } from './ThumbsUp'
import './join.css'

/** Al acabar su primer test sin cuenta: la pide para enseñar el resultado y, al entrar, da la bienvenida. Con onCancel el test no cuenta. */
export function Join({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const a = useAccount()
  const [privacy, setPrivacy] = useState(false)
  const inside = a.signedIn && !!a.uid
  // Lo que ya hubiera en la cuenta tiene que estar aquí antes de dar la XP y los premios; sin red, no se espera más de 8 segundos
  const [late, setLate] = useState(false)
  useEffect(() => {
    if (!inside) return
    const t = setTimeout(() => setLate(true), 8000)
    return () => { clearTimeout(t); setLate(false) }
  }, [inside])
  const ready = inside && (!!a.lastSync || !!a.error || late)
  const entering = !ready && (inside || (a.busy && !!googleReturn?.idToken))
  const close = ready ? onDone : entering || a.busy ? undefined : onCancel
  // Cerrarla sin cuenta pierde el test: para eso está su ✕, no un gesto que se puede escapar
  useBack(true, () => { if (ready) onDone() })
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && !privacy) close?.() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [close, privacy])
  const title = ready ? '¡Te damos la bienvenida a Nekongo!' : '¡Únete a la comunidad Nekongo!'
  return (
    <div className="modal party">
      <div className="modal-card party-card join" role="dialog" aria-modal="true" aria-label={title} key={ready ? 'dentro' : 'fuera'}>
        {close && <button className="icon-btn join-close" onClick={close} aria-label="Cerrar">✕</button>}
        {ready ? <>
          <div className="party-body">
            <ThumbsUp />
            <p className="party-jp" lang="ja"><Ja text="ようこそ！" /></p>
            <h2>{title}</h2>
            <p className="party-text">¡Ya puedes continuar disfrutando y aprendiendo en Nekongo!</p>
            {a.notice && <p className="party-text muted">{a.notice}</p>}
          </div>
          <button className="btn primary wide" autoFocus onClick={onDone}>Vamoos!!</button>
        </> : <div className="party-body">
          <img className="join-cat" src="./covers/gato-bandana.webp" alt="" draggable={false} />
          <h2>{title}</h2>
          {entering ? <p className="party-text" role="status">Entrando en tu cuenta…</p> : <>
            <p className="party-text">Para poder ver tus resultados y seguir aprendiendo, ¡solo estás a un paso! ¡Es un segundo!</p>
            <div role="status">
              {a.error && <p className="sync-error">{a.error}</p>}
              {a.notice && <p className="account-notice">{a.notice}</p>}
            </div>
            <SignInForm busy={a.busy} onPrivacy={() => setPrivacy(true)} />
            <p className="muted join-note">Si cierras esta ventana, el test no contará.</p>
          </>}
        </div>}
      </div>
      {privacy && <Privacy onClose={() => setPrivacy(false)} />}
    </div>
  )
}
