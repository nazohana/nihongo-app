import { OWNER, OWNER_EMAIL } from '../lib/owner'
import { USAGE_ON } from '../lib/cloudConfig'
import { REMINDERS_ON, refuseStreakOffer, turnReminders, useStreakOffer } from '../lib/reminders'
import { useCare } from '../lib/spirits'
import { useStore } from '../lib/store'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useBack } from '../lib/back'
import { confirmWithGoogle, deleteAccount, resetPassword, signIn, signInGoogle, signOut, signUp, syncReminder, useAccount } from '../lib/account'
import { showSnack } from './Snackbar'
import { Notice } from './Notice'
import './account.css'

/** Al abrir la app, hasta que se sabe si la sesión sigue abierta, se da por buena */
export const signedOut = (a: ReturnType<typeof useAccount>) => !a.uid || (!!a.checked && !a.signedIn)

/** Tu cuenta, en su página, «Mi cuenta» (onOpen). Sin haber entrado sale además en Perfil, debajo del nivel (top) */
export function AccountSection({ top, onOpen }: { top?: boolean; onOpen?: () => void }) {
  const a = useAccount()
  const out = signedOut(a)
  const was = useRef(out)
  useEffect(() => {
    // La tarjeta desaparece al entrar: se dice que ha ido bien (la ventana del final del test ya lo dice ella)
    if (top && was.current && !out && !document.querySelector('.quiz')) showSnack({ text: <b>Ya has entrado en tu cuenta.</b>, action: 'Ver', onAction: onOpen })
    // En su página, lo de la cuenta sustituye al formulario: se ve desde arriba
    if (!top && was.current !== out) document.querySelector('.content:not([hidden])')?.scrollTo(0, 0)
    was.current = out
  }, [top, out])
  const [open, setOpen] = useState<'privacidad' | 'borrar' | null>(null)
  const when = a.lastSync ? new Date(a.lastSync).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }) : null
  if (top && !out) return null
  return (
    <section className={`card-section ${out ? 'account-card' : ''}`} id="cuenta">
      {top && <h2>Tu cuenta</h2>}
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

/** Google a la vista y lo del correo, plegado: se abre y se cierra al tocar «o con tu correo». El aviso legal queda fuera porque vale para los dos */
export function SignInForm({ busy, onPrivacy }: { busy: boolean; onPrivacy: () => void }) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'crear' | 'entrar'>('crear')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const submit = (e: FormEvent) => { e.preventDefault(); void (mode === 'crear' ? signUp : signIn)(email, pass) }
  return (
    <div className="account-form">
      <button className="btn google-btn" disabled={busy} onClick={() => signInGoogle(mode === 'crear')}><GoogleLogo /> Entrar con Google</button>
      {/* Un enlace y no un botón, para que siga la línea del texto */}
      <p className="muted account-legal">Al crear la cuenta aceptas el <a className="link" href="#privacidad" onClick={(e) => { e.preventDefault(); onPrivacy() }}>aviso de privacidad</a> y sales en el ranking con tu nombre, tu foto y tus resultados del mes.</p>
      <button type="button" className="account-or" aria-expanded={open} onClick={() => setOpen(!open)}><span>o con tu correo</span></button>
      {open && <div className="account-mail">
      <form onSubmit={submit}>
        <label>Correo<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Contraseña<input type="password" required minLength={mode === 'crear' ? 6 : undefined} autoComplete={mode === 'crear' ? 'new-password' : 'current-password'} value={pass} onChange={(e) => setPass(e.target.value)} />
          {mode === 'crear' && <small>6 caracteres como mínimo.</small>}</label>
        <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Un momento…' : mode === 'crear' ? 'Crear cuenta' : 'Entrar'}</button>
      </form>
      <button className="btn outline" onClick={() => setMode(mode === 'crear' ? 'entrar' : 'crear')}>{mode === 'crear' ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'}</button>
      {mode === 'entrar' && <button className="link account-forgot" disabled={busy || !email.trim()} onClick={() => void resetPassword(email)}>He olvidado la contraseña</button>}
      </div>}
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
        <p>Se borran para siempre <b>{a.email}</b>, el progreso guardado en la nube, tu entrada del ranking y tus amistades. El progreso de este dispositivo se queda aquí; para quitarlo también, usa «Borrar progreso», en «Mis datos».</p>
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
        <p>Nekongo es una app personal, gratuita y sin publicidad de <b>{OWNER}</b>, que es responsable de estos datos. Para ver el resultado de tu primer test hace falta una cuenta. Mientras no la tengas, tu progreso no sale de tu dispositivo{USAGE_ON && ', salvo los totales anónimos de uso que se explican abajo'}.</p>
        <h3>Qué se guarda si creas una cuenta</h3>
        <ul>
          <li>Tu correo. Si usas contraseña, Google la guarda cifrada y nadie puede leerla.</li>
          <li>Si entras con Google, también el nombre y la foto de tu cuenta de Google. Con tu nombre de pila se crea tu nombre del perfil, que puedes cambiar cuando quieras. La foto no se usa.</li>
          <li>Tu progreso: tests, aciertos, días de estudio, repaso, duelos, espíritus, perlas, lo que consigas en la tienda, y el nombre y el espíritu que elijas para tu perfil. Lleva un número al azar por cada dispositivo, para no contar dos veces lo mismo.</li>
          <li>Lo que respondas si la app te pregunta por su dificultad, con la fecha y tus últimos aciertos, para ajustarla a ti y mejorarla.</li>
          <li>Para el ranking, una copia de tu nombre y tu foto del perfil, tu nivel, tu experiencia y tu mejor racha del mes, y los identificadores al azar de tus enlaces de invitación, para que tus amigos y tú os veáis primero.</li>
          <li>Desde qué mes usas Nekongo; las invitaciones de amistad que envías y recibes, con su fecha y su respuesta, y los gestos que os enviáis, hasta que se ven. Si tienes algún amigo, también una copia de tus tres últimos tests, para él.</li>
          <li>Si entraste con la invitación de un amigo, un identificador al azar tuyo, otro suyo y la fecha.</li>
          {REMINDERS_ON && <li>Si activas las notificaciones, un identificador de tu dispositivo para enviártelas y a qué hora toca la siguiente: la de las 20:00, si no has practicado, y la de un Test JLPT a medias, con la pregunta por la que vas. La del test se borra tras el tercer recordatorio o al terminarlo o cancelarlo; la de las 20:00, si pasas dos semanas sin abrir la app; y las dos, al desactivarlas.</li>}
          {USAGE_ON && <li>Con cuenta o sin ella, el uso de la app en totales anónimos: visitas, sesiones, pantallas, botones y tiempo. No llevan tu nombre, tu correo, tus respuestas ni ningún identificador. Se guardan 25 meses como máximo en un archivo privado de Google Drive, y puedes dejar de contar en Ajustes.</li>}
          <li>Si avisas de un problema con una pregunta de un test, la pregunta, lo que respondiste, el nombre del test y la fecha, sin nada que diga de quién es. Pasa a un documento privado de Google Docs para corregirla, y no se borra con la cuenta.</li>
          <li>Datos técnicos de acceso, como la fecha y la dirección IP, que Google usa para proteger las cuentas.</li>
        </ul>
        <h3>Para qué y dónde</h3>
        <p>Para que entres en tu cuenta, tengas tu progreso en tus dispositivos, aparezcas en el ranking y se den las perlas de las invitaciones, y también, solo de forma interna, para obtener estadísticas y mejorar la app. No se vende, no se comparte con terceros y no se usa para publicidad. Se guarda en Firebase, un servicio de Google, y la base de datos está en Estados Unidos.</p>
        <h3>Quién puede verlo</h3>
        <p>Los demás usuarios no pueden ver tus datos, salvo los del ranking: con una cuenta apareces siempre en él, y esos, y desde qué mes usas Nekongo, los ve cualquiera que tenga cuenta. Tus tres últimos tests solo los ven los amigos que aceptes, hasta que dejes de serlo. Nunca se enseña tu correo. Puedes cambiar tu nombre y tu foto cuando quieras, y tu entrada se borra con «Borrar la cuenta». {OWNER}, como responsable del servicio, sí puede acceder a ellos si hace falta para mantenerlo.</p>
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
    <Notice icon="guardar" title="Guarda tu progreso">
      <p>Crea una cuenta gratis y síguelo en todos tus dispositivos.</p>
      <div className="btn-row">
        <button className="btn primary" onClick={onOpen}>Crear cuenta o entrar</button>
        <button className="link" onClick={() => { localStorage.setItem(PROMO, 'no'); setHidden(true) }}>Ahora no</button>
      </div>
    </Notice>
  )
}

/** En Home, con cuenta y algo ya practicado: ofrece una vez el aviso de las 20:00 (lib/reminders.ts) */
export function StreakOffer() {
  const { uid } = useAccount(), show = useStreakOffer(), started = useStore((s) => s.days.length > 0), care = useCare()
  if (!uid || !show || !started) return null
  return (
    <Notice icon="racha" title="¿Te avisamos para no perder la racha?">
      <p>Si a las 20:00 aún no has practicado, tu {care?.kind ?? 'kami'} te escribirá a su manera.</p>
      <div className="btn-row">
        <button className="btn primary" onClick={() => void turnReminders(true).then((ok) => { if (ok) syncReminder() })}>Activar avisos</button>
        <button className="link" onClick={refuseStreakOffer}>Ahora no</button>
      </div>
    </Notice>
  )
}

const GoogleLogo = () => (
  <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
)
