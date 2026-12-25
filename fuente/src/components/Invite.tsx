import { useEffect, useState } from 'react'
import { checkCode, clearLink, ensureId, INVITE_MAX, INVITE_PEARLS, inviteInfo, inviteUrl, iosApp, oldCodes, redeemCode, thanksUrl, type Arrival, type Redeemed } from '../lib/invite'
import { APP_URL, shareLink } from '../lib/shareLink'
import { playPrize } from '../lib/sounds'
import { useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { PEARL } from './Pearls'
import './invite.css'

const WON = `¡${INVITE_PEARLS} perlas para ti!`
/** Por qué no se dan las perlas */
const WHY: Partial<Record<Redeemed, string>> = {
  propio: `Este enlace es tuyo. Envíaselo a un amigo: gana ${INVITE_PEARLS} perlas si estrena la app con él.`,
  repetido: 'Ya habías recibido las perlas de esta invitación.',
  tarde: 'Las perlas de bienvenida son solo para quien estrena la app.',
  tope: `Tu amigo ya está en Nekongo. Ya has ganado las perlas de ${INVITE_MAX} amigos, que es el máximo.`,
}
const won = (r: Redeemed | null) => r === 'bienvenida' || r === 'amigo'

/** Comparte un enlace y dice qué ha pasado si no se ha abierto el menú del dispositivo */
function useShare() {
  const [msg, setMsg] = useState('')
  const share = (text: string, url: string) => void shareLink({ text, url }).then((r) => setMsg(r === 'copied' ? 'Enlace copiado. Pégalo en un mensaje.' : r === 'failed' ? `No se ha podido compartir. Copia este enlace: ${url}` : ''))
  return { msg: msg && <p className="muted invite-msg" role="status">{msg}</p>, share }
}
const thanks = (back: string) => [`¡Gracias por invitarme a Nekongo! Abre este enlace donde usas la app y ganas tus ${INVITE_PEARLS} perlas.`, thanksUrl(APP_URL, back)] as const

/** Sección de Perfil */
export function InviteSection() {
  const pearls = useStore((s) => s.pearls)
  const { code, friends, back } = inviteInfo(pearls)
  const { msg, share } = useShare()
  useEffect(() => { if (!code) ensureId() }, [code])
  return (
    <section className="invite-card">
      <img className="invite-art" src="./perfil/invitar.webp" alt="" draggable={false} />
      <div className="invite-body">
        <h2>Invita a un amigo</h2>
        {iosApp()
          ? <p>Si estrena Nekongo con tu enlace, recibe <b>{INVITE_PEARLS} perlas</b> al entrar. En la app instalada en un iPhone o iPad, de momento, tú no puedes recibir las tuyas.</p>
          : <p>Si estrena Nekongo con tu enlace, ganáis <b>{INVITE_PEARLS} perlas cada uno</b>. Las suyas llegan al entrar. Las tuyas, al abrir aquí el enlace de agradecimiento que te envíe.</p>}
        <button className="btn primary wide invite-cta" onClick={() => share(`Estoy aprendiendo japonés con Nekongo. Entra con mi enlace y te llevas ${INVITE_PEARLS} perlas.`, inviteUrl(APP_URL, code))}>Compartir la app <img src={PEARL} alt="" draggable={false} /></button>
        {msg}
        {friends > 0 && <p className="muted">{friends} de {INVITE_MAX} amigos</p>}
        {back && (
          <div className="invite-back">
            <p>¿Ya le has dado las gracias a quien te invitó? Con tu enlace gana {INVITE_PEARLS} perlas.</p>
            <button className="btn wide" onClick={() => share(...thanks(back))}>Enviarle sus perlas</button>
          </div>
        )}
        <OldCode />
      </div>
    </section>
  )
}

/** Para los códigos que se enviaron cuando las invitaciones no iban solo con enlaces */
function OldCode() {
  const today = useToday()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [result, setResult] = useState<Redeemed | null>(null)
  if (!oldCodes(today)) return null
  if (!open) return <button className="link invite-old" onClick={() => setOpen(true)}>Tengo un código de antes</button>
  return (
    <form className="invite-form" onSubmit={(e) => { e.preventDefault(); const r = redeemCode(text); setResult(r); if (won(r)) { setText(''); playPrize('perlas') } }}>
      <label htmlFor="invite-code">Código de una invitación anterior</label>
      <div>
        <input id="invite-code" value={text} maxLength={12} autoFocus autoComplete="off" autoCapitalize="characters" spellCheck={false} enterKeyHint="done" onChange={(e) => { setText(e.target.value); setResult(null) }} />
        <button className="btn" disabled={!text.trim()}>Obtener</button>
      </div>
      <p className="invite-result" role="status">{result && (won(result) ? WON : WHY[result] ?? 'Ese código no es válido. Revisa que esté completo.')}</p>
    </form>
  )
}

/** Al abrir la app con el enlace de un amigo: las perlas se dan solas. */
export function InviteModal({ from, onClose }: { from: Arrival; onClose: () => void }) {
  const [result] = useState(() => checkCode(from.code))
  const back = useStore((s) => inviteInfo(s.pearls).back)
  const { msg, share } = useShare()
  useEffect(() => { if (won(redeemCode(from.code, from))) playPrize('perlas') }, [])
  const close = () => { clearLink(); onClose() }
  const welcome = result === 'bienvenida'
  const title = won(result) ? WON : result === 'mal' ? 'Ábrelo donde usas Nekongo' : 'Ya usas Nekongo'
  return (
    <div className="modal party">
      <div className="modal-card party-card invite-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="party-body">
          <p className="party-jp" lang="ja">{welcome ? 'ようこそ！' : 'ありがとう！'}</p>
          <h2>{title}</h2>
          <img className="invite-art" src="./perfil/invitar.webp" alt="" draggable={false} />
          <p className="party-text">{
            welcome ? <>Un amigo te invita a <b>Nekongo</b>, para aprender japonés desde cero con tests, historietas y canciones. Tus perlas ya están en el contador: gástalas en la tienda.</>
            : result === 'amigo' ? 'Tu amigo ha estrenado Nekongo con tu invitación. Tus perlas ya están en el contador.'
            : WHY[result] ?? 'Tu amigo te envía tus perlas, pero aquí no está tu progreso. Abre este mismo enlace en el navegador desde el que le invitaste.'
          }</p>
          {welcome && back && <p className="party-text">Tu amigo también puede ganar {INVITE_PEARLS}: envíale este enlace de agradecimiento.</p>}
          {msg}
        </div>
        {welcome && back && <button className="btn wide" onClick={() => share(...thanks(back))}>Enviarle sus perlas</button>}
        <button className="btn primary wide" autoFocus onClick={close}>{welcome ? 'Empezar' : 'Entendido'}</button>
      </div>
    </div>
  )
}
