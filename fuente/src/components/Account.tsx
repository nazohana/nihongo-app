import { OWNER, OWNER_EMAIL } from '../lib/owner'
import { REMINDERS_ON } from '../lib/reminders'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useBack } from '../lib/back'
import { confirmWithGoogle, deleteAccount, resetPassword, signIn, signInGoogle, signOut, signUp, useAccount } from '../lib/account'
import { showSnack } from './Snackbar'
import './account.css'

/** «Tu cuenta», en Perfil: sin haber entrado, una tarjeta debajo del nivel (top); después, tras los ajustes */
export function AccountSection({ top }: { top?: boolean }) {
  const a = useAccount()
  // Al abrir la app, hasta que se sabe si la sesión sigue abierta, se da por buena
  const out = !a.uid || (!!a.checked && !a.signedIn)
  const was = useRef(out)
  useEffect(() => {
    // La tarjeta desaparece al entrar: se dice que ha ido bien (la ventana del final del test ya lo dice ella)
    if (top && was.current && !out && !document.querySelector('.quiz')) showSnack({ text: <b>Ya has entrado en tu cuenta.</b>, action: 'Ver', onAction: () => document.getElementById('cuenta')?.scrollIntoView() })
    was.current = out
  }, [top, out])
  const [open, setOpen] = useState<'privacidad' | 'borrar' | null>(null)
  const when = a.lastSync ? new Date(a.lastSync).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }) : null
  if (out !== !!top) return null
  return (
    <section className={`card-section ${out ? 'account-card' : ''}`} id="cuenta">
      <h2>Tu cuenta</h2>
      {!out ? (
        <>
          <p>Has entrado como <b className="account-email">{a.email}</b></p>
          <p className="muted">
            {a.busy ? 'Guardando…' : when ? <>Guardado en tu cuenta: <b>{when}</b>.</> : 'Aún sin guardar en tu cuenta.'}{' '}
            Entra con la misma cuenta en otro dispositivo y tendrás el mismo progreso. Sin conexión puedes seguir estudiando: se guarda al volver la red.
          </p>
        </>
      ) : (
        <>
          <p className="muted">
            {a.uid
              ? <>Tu sesión de <b className="account-email">{a.email}</b> ha caducado. Tu progreso sigue aquí; vuelve a entrar para guardarlo en tu cuenta.</>
              : 'Crea una cuenta gratis para no perder tu progreso y tenerlo igual en todos tus dispositivos. Lo que ya has estudiado aquí pasa a tu cuenta.'}
          </p>
          <SignInForm busy={a.busy} onPrivacy={() => setOpen('privacidad')} />
        </>
      )}
      <div role="status">
        {a.error && <p className="sync-error">{a.error}</p>}
        {a.notice && <p className="account-notice">{a.notice}</p>}
      </div>
      {a.signedIn && a.uid && (
        <div className="btn-row">
          <button className="btn" disabled={a.busy} onClick={() => void signOut()}>Salir de la cuenta</button>
          <button className="btn danger" disabled={a.busy} onClick={() => setOpen('borrar')}>Borrar la cuenta</button>
        </div>
      )}
      {!out && <button className="link account-privacy" onClick={() => setOpen('privacidad')}>Aviso de privacidad</button>}
      {open === 'privacidad' && <Privacy onClose={() => setOpen(null)} />}
      {(open === 'borrar' || a.canDelete) && a.signedIn && <DeleteAccount onClose={() => setOpen(null)} />}
    </section>
  )
}

export function SignInForm({ busy, onPrivacy }: { busy: boolean; onPrivacy: () => void }) {
  const [mode, setMode] = useState<'crear' | 'entrar'>('crear')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const submit = (e: FormEvent) => { e.preventDefault(); void (mode === 'crear' ? signUp : signIn)(email, pass) }
  return (
    <div className="account-form">
      <button className="btn google-btn" disabled={busy} onClick={() => signInGoogle(mode === 'crear')}><GoogleLogo /> Entrar con Google</button>
      <p className="account-or"><span>o con tu correo</span></p>
      <form onSubmit={submit}>
        <label>Correo<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Contraseña<input type="password" required minLength={mode === 'crear' ? 6 : undefined} autoComplete={mode === 'crear' ? 'new-password' : 'current-password'} value={pass} onChange={(e) => setPass(e.target.value)} />
          {mode === 'crear' && <small>6 caracteres como mínimo</small>}</label>
        {/* Un enlace y no un botón, para que siga la línea del texto */}
        {mode === 'crear' && <p className="muted account-legal">Al crear la cuenta aceptas el <a className="link" href="#privacidad" onClick={(e) => { e.preventDefault(); onPrivacy() }}>aviso de privacidad</a> y sales en el ranking con tu nombre, tu foto y tus resultados del mes.</p>}
        <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Un momento…' : mode === 'crear' ? 'Crear cuenta' : 'Entrar'}</button>
      </form>
      <button className="btn outline" onClick={() => setMode(mode === 'crear' ? 'entrar' : 'crear')}>{mode === 'crear' ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'}</button>
      {mode === 'entrar' && <button className="link account-forgot" disabled={busy || !email.trim()} onClick={() => void resetPassword(email)}>He olvidado la contraseña</button>}
    </div>
  )
}

function DeleteAccount({ onClose }: { onClose: () => void }) {
  const a = useAccount()
  const [pass, setPass] = useState('')
  useBack(true, onClose)
  const needsGoogle = a.google && !a.canDelete
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (needsGoogle) confirmWithGoogle()
    else if (await deleteAccount(a.canDelete ? undefined : pass)) onClose()
  }
  return (
    <div className="modal" onClick={onClose}>
      <form className="modal-card account-modal" role="dialog" aria-modal="true" aria-label="Borrar la cuenta" onClick={(e) => e.stopPropagation()} onSubmit={(e) => void submit(e)}>
        <h2>¿Borrar tu cuenta?</h2>
        <p>Se borran para siempre <b>{a.email}</b>, el progreso guardado en la nube y tu entrada del ranking. El progreso de este dispositivo se queda aquí; para quitarlo también, usa «Borrar progreso».</p>
        {needsGoogle && <p>Primero tienes que confirmar con Google que eres tú.</p>}
        {!a.google && !a.canDelete && <label>Tu contraseña<input type="password" required autoFocus autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} /></label>}
        {a.error && <p className="sync-error" role="alert">{a.error}</p>}
        <button type="submit" className="btn danger wide" disabled={a.busy}>{needsGoogle ? 'Confirmar con Google' : 'Borrar mi cuenta para siempre'}</button>
        <button type="button" className="btn wide" onClick={onClose}>Cancelar</button>
      </form>
    </div>
  )
}

/** Lleva el foco al título para que el aviso se lea desde el principio. */
const focusOnOpen = (n: HTMLElement | null) => n?.focus()

export function Privacy({ onClose }: { onClose: () => void }) {
  useBack(true, onClose)
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-card account-modal" role="dialog" aria-modal="true" aria-label="Aviso de privacidad" onClick={(e) => e.stopPropagation()}>
        <h2 tabIndex={-1} ref={focusOnOpen}>Aviso de privacidad</h2>
        <p>Nekongo es una app personal, gratuita y sin publicidad de <b>{OWNER}</b>, que es responsable de estos datos. Para ver el resultado de tu primer test hace falta una cuenta. Mientras no la tengas, tu progreso no sale de tu dispositivo.</p>
        <h3>Qué se guarda si creas una cuenta</h3>
        <ul>
          <li>Tu correo. Si usas contraseña, Google la guarda cifrada y nadie puede leerla.</li>
          <li>Si entras con Google, también el nombre y la foto de tu cuenta de Google. Con tu nombre de pila se crea tu nombre del perfil, que puedes cambiar cuando quieras. La foto no se usa.</li>
          <li>Tu progreso: tests, aciertos, días de estudio, repaso, duelos, espíritus, perlas, lo que consigas en la tienda, y el nombre y el espíritu que elijas para tu perfil.</li>
          <li>Lo que respondas si la app te pregunta por su dificultad, con la fecha y la nota de esos tests, para mejorarla.</li>
          <li>Para el ranking, una copia de tu nombre y tu foto del perfil, tu nivel, tu experiencia y tu mejor racha del mes, y los identificadores al azar de tus enlaces de invitación, para que tus amigos y tú os veáis primero.</li>
          <li>Si entraste con la invitación de un amigo, un identificador al azar tuyo, otro suyo y la fecha.</li>
          {REMINDERS_ON && <li>Si activas el aviso del Test JLPT a medias, mientras no lo termines, un identificador de tu dispositivo para enviarte la notificación, a qué hora toca y por qué pregunta vas. Se borra tras el tercer recordatorio, al terminar el test o al desactivarlo.</li>}
          <li>Datos técnicos de acceso, como la fecha y la dirección IP, que Google usa para proteger las cuentas.</li>
        </ul>
        <h3>Para qué y dónde</h3>
        <p>Para que entres en tu cuenta, tengas tu progreso en tus dispositivos, aparezcas en el ranking y se den las perlas de las invitaciones, y también, solo de forma interna, para obtener estadísticas y mejorar la app. No se vende, no se comparte con terceros y no se usa para publicidad. Se guarda en Firebase, un servicio de Google, y la base de datos está en Estados Unidos.</p>
        <h3>Quién puede verlo</h3>
        <p>Los demás usuarios no pueden ver tus datos, salvo los del ranking: con una cuenta apareces siempre en él, y esos los ve cualquiera que tenga cuenta. Nunca se enseña tu correo. Puedes cambiar tu nombre y tu foto cuando quieras, y tu entrada se borra con «Borrar la cuenta». {OWNER}, como responsable del servicio, sí puede acceder a ellos si hace falta para mantenerlo.</p>
        <h3>Tus derechos</h3>
        <p>En Perfil puedes descargar tu progreso con «Exportar progreso» y eliminarlo todo, también del ranking, con «Borrar la cuenta». Los datos se conservan hasta que la borres. Para cualquier otra petición, escribe a <a className="link" href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>. También puedes reclamar ante la Agencia Española de Protección de Datos o la autoridad de tu país.</p>
        <p>Para crear una cuenta tienes que tener 14 años o más, o la edad que exija tu país.</p>
        <button className="btn primary wide" onClick={onClose}>Entendido</button>
      </div>
    </div>
  )
}

const PROMO = 'nihongo-cuenta-aviso'
/** Invitación en Home para quien aún no tiene cuenta */
export function AccountPromo({ onOpen }: { onOpen: () => void }) {
  const a = useAccount()
  const [hidden, setHidden] = useState(() => localStorage.getItem(PROMO) === 'no')
  if (hidden || a.uid) return null
  return (
    <aside className="account-promo">
      <PromoMark />
      <p><b>Guarda tu progreso.</b> Crea una cuenta gratis y síguelo en todos tus dispositivos.</p>
      <div className="btn-row">
        <button className="btn primary" onClick={onOpen}>Crear cuenta o entrar</button>
        <button className="link" onClick={() => { localStorage.setItem(PROMO, 'no'); setHidden(true) }}>Ahora no</button>
      </div>
    </aside>
  )
}

/** El saliente redondo de la tarjeta, con el mismo trazo y fondo, y su exclamación a pincel (Yuji Boku, licencia SIL OFL 1.1, sacada con scripts/kanji_piedra.py) */
const PromoMark = () => (
  <svg className="promo-mark" viewBox="0 0 76 60" width="76" height="60" aria-hidden>
    <path className="promo-bump" d="M0 38.75C7 38.75 9 36 10.5 30A28 28 0 0 1 65.5 30C67 36 69 38.75 76 38.75V44H0Z" />
    <path className="promo-line" d="M0 38.75C7 38.75 9 36 10.5 30A28 28 0 0 1 65.5 30C67 36 69 38.75 76 38.75" />
    <path className="promo-brush" transform="translate(38 33) rotate(-47) scale(.5)" d="M32.4 -41.5Q30 -37.8 27.3 -33.2Q24.7 -28.7 22.2 -24.3Q19.8 -19.9 17.7 -16.8L17.1 -15.9Q14.9 -14.5 12.2 -10.2Q9.5 -6 6.2 -0.9Q2.9 4.3 -1.3 8.7Q-3.4 9 -4.8 10.6Q-6.1 12.2 -7.3 14.3Q-8.6 16.3 -9.9 18.1Q-11.3 19.8 -13.3 20.3Q-11.6 12.8 -8.9 6.7Q-6.3 0.7 -3.3 -4.9Q-0.3 -10.6 2.2 -16.8Q2.5 -17.5 2.8 -18.2Q3 -18.9 3.2 -19.6Q5.8 -20.2 6.6 -22.6Q7.5 -24.9 9.1 -26.4Q8.5 -27.1 7.3 -25.8Q6.9 -25.4 6.5 -25Q6.2 -24.6 5.8 -24.8Q5.9 -25.2 6.3 -25.9Q6.6 -26.6 7.2 -27.4Q8.1 -28.9 8.8 -30.5Q9.6 -32.1 9.1 -32.5Q11.1 -35.8 12.6 -39.5Q14.2 -43.3 15.8 -46.8Q17.7 -47.6 19.6 -48.3Q21.5 -49 23 -50Q25.5 -49.7 27.9 -49Q30.3 -48.3 31.5 -46.6Q32.8 -44.8 32.4 -41.5ZM-12.1 34.2Q-12.3 35.2 -12.2 36.3Q-12.1 37.4 -12 38.5Q-11.7 41 -11.9 43.3Q-12 45.6 -14.7 47.7Q-15.9 48.7 -17.6 48.8Q-19.3 48.9 -21 48.9Q-22.8 49 -24.2 50Q-26 49.6 -27.7 48.2Q-29.3 46.8 -30.5 45Q-31.1 44 -31.8 42.1Q-32.6 40.3 -32.5 38Q-32.3 35.8 -30.5 34.2Q-29.3 31.7 -27.1 30.7Q-24.9 29.7 -22.2 29.7Q-19 29.8 -16.1 31Q-13.2 32.2 -12.1 34.2Z" />
  </svg>
)

const GoogleLogo = () => (
  <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
)
