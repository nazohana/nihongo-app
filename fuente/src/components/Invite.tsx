import { prizeBack } from '../lib/pattern'
import { useEffect, useState } from 'react'
import { useBack } from '../lib/back'
import { Ja } from '../lib/furigana'
import { inviteFull, useAccount } from '../lib/account'
import { checkInvite, clearLink, ensureId, heldWelcome, holdWelcome, INVITE_MAX, INVITE_PEARLS, inviteInfo, inviteUrl, newFriendPearls, newFriends, seeFriends, takeWelcome, type Arrival, type Checked } from '../lib/invite'
import { APP_URL, learnIcon, shareLink } from '../lib/shareLink'
import { playPrize } from '../lib/sounds'
import { getState, useStore } from '../lib/store'
import { PearlRain } from './Pearls'
import { Acting } from './Acting'
import './invite.css'

/** Por qué no se dan las perlas */
const WHY: Record<Exclude<Checked, 'bienvenida'>, string> = {
  propio: `Este enlace es tuyo. Envíaselo a un amigo: gana ${INVITE_PEARLS} perlas si estrena la app con él.`,
  repetido: 'Ya habías recibido las perlas de esta invitación.',
  tarde: 'Las perlas de bienvenida son solo para quien estrena la app.',
}

/** Comparte un enlace y dice qué ha pasado si no se ha abierto el menú del dispositivo */
function useShare() {
  const [msg, setMsg] = useState('')
  const share = (text: string, url: string) => void shareLink({ text, url }).then((r) => setMsg(r === 'copied' ? 'Enlace copiado. Pégalo en un mensaje.' : r === 'failed' ? `No se ha podido compartir. Copia este enlace: ${url}` : ''))
  return { msg: msg && <p className="muted invite-msg" role="status">{msg}</p>, share }
}

/** Sección de Perfil */
export function InviteSection() {
  const pearls = useStore((s) => s.pearls)
  const { uid, unlimited } = useAccount()
  const { code, friends } = inviteInfo(pearls)
  const full = friends >= INVITE_MAX && !unlimited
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
        <button className="btn primary wide invite-cta" onClick={() => full ? share('Aprende japonés con Nekongo. ¡Únete ahora!', APP_URL) : share(`Aprende japonés con Nekongo. ¡Únete ahora y gana ${INVITE_PEARLS} perlas!`, inviteUrl(APP_URL, code))}>Compartir la app</button>
        {(!unlimited || friends > 0) && <p className="invite-count">{unlimited ? friends : `${friends} de ${INVITE_MAX}`} {unlimited && friends === 1 ? 'amigo' : 'amigos'}</p>}
        {msg}
      </div>
    </section>
  )
}

/** Al abrir la app con el enlace de un amigo: a quien la estrena, las perlas se le dan un poco después (WelcomePearls). La bienvenida es sobria a propósito: solo dibujo, texto y botón. */
export function InviteModal({ from, onClose }: { from: Arrival; onClose: () => void }) {
  const [result] = useState(() => checkInvite(from.from))
  const welcome = result === 'bienvenida'
  /** Quien le invita ya ha llegado al máximo: entra sin perlas. Hasta saberlo no se enseña nada, para no prometerlas. */
  const [full, setFull] = useState<boolean | undefined>(welcome ? undefined : false)
  useEffect(() => { if (welcome) void inviteFull(from.from).then(setFull) }, [])
  const close = () => { if (welcome && !full) holdWelcome(from); clearLink(); onClose() }
  useBack(full !== undefined, close)
  const title = welcome ? '¡Bienvenido a Nekongo!' : 'Ya usas Nekongo'
  if (full === undefined) return null
  return (
    <div className="modal party">
      <div className="modal-card party-card invite-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="party-body">
          {welcome ? <Acting animo="euforico" /> : <p className="party-jp" lang="ja"><Ja text="ありがとう！" /></p>}
          <h2>{title}</h2>
          {!welcome && <img className="invite-art" src="./perfil/invitar.webp" alt="" draggable={false} />}
          <p className="party-text">{
            result === 'bienvenida' ? `Tu web app para aprender japonés fácilmente y ganar premios. ¡Únete ya${full ? '' : ` y gana ${INVITE_PEARLS} perlas gracias a tu amigo`}!`
            : WHY[result]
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
    <div className="modal party prize-back" style={prizeBack('perlas')}>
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
    <div className="modal party prize-back" style={prizeBack('perlas')}>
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
