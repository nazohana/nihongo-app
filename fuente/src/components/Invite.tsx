import { useEffect, useState } from 'react'
import { useBack } from '../lib/back'
import { Ja } from '../lib/furigana'
import { inviteFull, useAccount } from '../lib/account'
import { checkCode, clearLink, ensureId, heldWelcome, holdWelcome, INVITE_MAX, INVITE_PEARLS, inviteInfo, inviterOf, inviteUrl, newFriendPearls, newFriends, oldCodes, redeemCode, seeFriends, takeWelcome, type Arrival, type Redeemed } from '../lib/invite'
import { APP_URL, learnIcon, shareLink } from '../lib/shareLink'
import { playPrize } from '../lib/sounds'
import { getState, useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { PEARL, PearlRain } from './Pearls'
import { ThumbsUp } from './ThumbsUp'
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

/** Sección de Perfil */
export function InviteSection() {
  const pearls = useStore((s) => s.pearls)
  const uid = useAccount().uid
  const { code, friends } = inviteInfo(pearls)
  const full = friends >= INVITE_MAX
  const { msg, share } = useShare()
  useEffect(() => { if (code) learnIcon(inviteUrl(APP_URL, code)); else ensureId() }, [code])
  return (
    <section className="invite-card">
      <img className="invite-art" src="./perfil/invitar.webp" alt="" draggable={false} />
      <div className="invite-body">
        <h2>Invita a un amigo</h2>
        {full
          ? <p>Ya has ganado las perlas de <b>{INVITE_MAX} amigos</b>, que es el máximo. Puedes seguir compartiendo la app, pero ya no da perlas.</p>
          : <p>Si estrena Nekongo con tu enlace, ganáis <b>{INVITE_PEARLS} perlas cada uno</b>. Las suyas llegan al empezar. Las tuyas, solas, cuando cree su cuenta.</p>}
        {!uid && !full && <p>Para recibirlas, tú también necesitas una. <button className="link" onClick={() => document.getElementById('cuenta')?.scrollIntoView()}>Crear cuenta o entrar</button></p>}
        <p className="invite-count"><b>{friends} de {INVITE_MAX}</b> amigos</p>
        <button className="btn primary wide invite-cta" onClick={() => full ? share('Estoy aprendiendo japonés con Nekongo. Pruébala.', APP_URL) : share(`Estoy aprendiendo japonés con Nekongo. Entra con mi enlace y te llevas ${INVITE_PEARLS} perlas.`, inviteUrl(APP_URL, code))}>Compartir la app {!full && <img src={PEARL} alt="" draggable={false} />}</button>
        {msg}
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

/** Al abrir la app con el enlace de un amigo: las perlas se dan solas, y a quien la estrena, un poco después (WelcomePearls). La bienvenida es sobria a propósito: solo dibujo, texto y botón. */
export function InviteModal({ from, onClose }: { from: Arrival; onClose: () => void }) {
  const [result] = useState(() => checkCode(from.code))
  const welcome = result === 'bienvenida'
  useEffect(() => { if (!welcome && redeemCode(from.code, from.me) === 'amigo') playPrize('perlas') }, [])
  /** Quien le invita ya ha llegado al máximo: entra sin perlas. Hasta saberlo no se enseña nada, para no prometerlas. */
  const [full, setFull] = useState<boolean | undefined>(welcome ? undefined : false)
  useEffect(() => { if (welcome) void inviteFull(inviterOf(from.code)!).then(setFull) }, [])
  const close = () => { if (welcome && !full) holdWelcome(from); clearLink(); onClose() }
  useBack(full !== undefined, close)
  const title = welcome ? '¡Bienvenido a Nekongo!' : result === 'amigo' ? WON : result === 'mal' ? 'Ábrelo donde usas Nekongo' : 'Ya usas Nekongo'
  if (full === undefined) return null
  return (
    <div className="modal party">
      <div className="modal-card party-card invite-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="party-body">
          {result === 'amigo' && <PearlRain count={6} />}
          {welcome ? <ThumbsUp /> : <p className="party-jp" lang="ja"><Ja text="ありがとう！" /></p>}
          <h2>{title}</h2>
          {!welcome && result !== 'amigo' && <img className="invite-art" src="./perfil/invitar.webp" alt="" draggable={false} />}
          <p className="party-text">{
            welcome ? `Tu web app para aprender japonés fácilmente y ganar premios. ¡Únete ya${full ? '' : ` y gana ${INVITE_PEARLS} perlas gracias a tu amigo`}!`
            : result === 'amigo' ? 'Tu amigo ha estrenado Nekongo con tu invitación. Tus perlas ya están en el contador.'
            : WHY[result] ?? 'Tu amigo te envía tus perlas, pero aquí no está tu progreso. Abre este mismo enlace en el navegador desde el que le invitaste.'
          }</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={close}>{welcome ? '¡Comenzar en Nekongo!' : 'Entendido'}</button>
      </div>
    </div>
  )
}

/** Las perlas de quien llega invitado: al decir que empieza de cero, o tras hacer o saltarse el test que se le ofrece */
export function WelcomePearls({ onClose }: { onClose: () => void }) {
  const [zero] = useState(() => heldWelcome()?.zero)
  useEffect(() => { takeWelcome(); playPrize('perlas') }, [])
  useBack(true, onClose)
  const offer = `¡${zero ? 'Empieza' : 'Continúa'} tu japonés con ${INVITE_PEARLS} perlas de regalo!`
  return (
    <div className="modal party">
      <div className="modal-card party-card invite-modal invite-pearls" role="dialog" aria-modal="true" aria-label={`¡Irasshaimase! ${offer}`}>
        <div className="party-body">
          <PearlRain count={6} />
          <h2>¡Irasshaimase!<br />{offer}</h2>
          <p className="party-text">¡Las perlas te ayudarán a obtener regalos, desbloquear exámenes y mejorar tus puntos de experiencia!</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={onClose}>Entendido</button>
      </div>
    </div>
  )
}

/** Las perlas de los amigos que han creado su cuenta llegan solas: aquí se celebran */
export function FriendModal({ onClose }: { onClose: () => void }) {
  const [n] = useState(() => newFriends(getState()).length)
  const [pearls] = useState(() => newFriendPearls(getState()))
  useEffect(() => playPrize('perlas'), [])
  const close = () => { seeFriends(); onClose() }
  useBack(true, close)
  const title = `¡${pearls} perlas para ti!`
  return (
    <div className="modal party">
      <div className="modal-card party-card invite-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="party-body">
          <PearlRain count={6} />
          <p className="party-jp" lang="ja"><Ja text="ありがとう！" /></p>
          <h2>{title}</h2>
          <p className="party-text">{n === 1 ? 'Tu amigo ha estrenado' : `${n} amigos han estrenado`} Nekongo con tu invitación. Tus perlas ya están en el contador.</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={close}>Entendido</button>
      </div>
    </div>
  )
}
