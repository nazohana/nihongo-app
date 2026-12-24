import { useEffect, useState } from 'react'
import { checkCode, clearLink, ensureId, INVITE_MAX, INVITE_PEARLS, inviteInfo, inviteUrl, pretty, redeemCode, type Redeemed } from '../lib/invite'
import { browserNow, mustInstall } from '../lib/install'
import { APP_URL, shareLink } from '../lib/shareLink'
import { playPrize } from '../lib/sounds'
import { useStore } from '../lib/store'
import { InstallSteps } from './Install'
import { PEARL } from './Pearls'
import './invite.css'

const PLACE = '«Invita a un amigo», en Perfil'
const SAYS: Record<Redeemed, string> = {
  bienvenida: `¡Has ganado ${INVITE_PEARLS} perlas! Ahora envía a tu amigo el código de abajo para que gane las suyas.`,
  amigo: `¡Has ganado ${INVITE_PEARLS} perlas! Gracias por compartir Nekongo.`,
  propio: 'Este código es tuyo: envíaselo a un amigo.',
  repetido: 'Ya habías recibido las perlas de este regalo.',
  tarde: 'Las perlas de bienvenida son solo para quien estrena la app.',
  tope: `Ya has ganado las perlas de ${INVITE_MAX} amigos, que es el máximo.`,
  mal: 'Ese código no es válido. Revisa que esté completo.',
}

/** Comparte un texto y dice qué ha pasado si no se ha abierto el menú del dispositivo */
function useShare() {
  const [msg, setMsg] = useState('')
  const share = (text: string, url: string, code: string) => void shareLink({ text, url }).then((r) => setMsg(r === 'copied' ? 'Copiado. Ya puedes pegarlo en un mensaje.' : r === 'failed' ? `No se ha podido compartir. Envía este código: ${code}` : ''))
  return { msg, share }
}

/** Código para que quien invitó reciba sus perlas */
function BackCode({ code }: { code: string }) {
  const { msg, share } = useShare()
  const text = `¡Gracias por invitarme a Nekongo! Escribe este código en ${PLACE}, y ganas ${INVITE_PEARLS} perlas: ${pretty(code)}`
  return (
    <div className="invite-back">
      <b>Código para quien te invitó</b>
      <span className="invite-code">{pretty(code)}</span>
      <button className="btn wide" onClick={() => share(text, '', pretty(code))}>Enviar el código</button>
      {msg && <p className="muted" role="status">{msg}</p>}
    </div>
  )
}

/** Sección de Perfil */
export function InviteSection() {
  const pearls = useStore((s) => s.pearls)
  const { code, friends, back } = inviteInfo(pearls)
  const { msg, share } = useShare()
  const [text, setText] = useState('')
  const [result, setResult] = useState<Redeemed | null>(null)
  useEffect(() => { if (!code) ensureId() }, [code])
  const redeem = () => {
    const r = redeemCode(text)
    setResult(r)
    if (r === 'bienvenida' || r === 'amigo') { setText(''); playPrize('perlas') }
  }
  return (
    <section className="invite-card">
      <img className="invite-art" src="./perfil/invitar.webp" alt="" draggable={false} />
      <div className="invite-body">
        <h2>Invita a un amigo</h2>
        <p>Si estrena Nekongo con tu enlace, ganáis <b>{INVITE_PEARLS} perlas cada uno</b>. Las suyas llegan al entrar. Las tuyas, cuando te envíe su código y lo escribas aquí.</p>
        <button className="btn primary wide invite-cta" onClick={() => share(`Estoy aprendiendo japonés con Nekongo. Entra con mi enlace y te llevas ${INVITE_PEARLS} perlas. Mi código es ${pretty(code)}.`, inviteUrl(APP_URL, code), pretty(code))}>Compartir la app <img src={PEARL} alt="" draggable={false} /></button>
        {msg && <p className="muted" role="status">{msg}</p>}
        <p className="invite-mine">Tu código: <b>{pretty(code)}</b><span>{friends} de {INVITE_MAX} amigos</span></p>
        <form className="invite-form" onSubmit={(e) => { e.preventDefault(); redeem() }}>
          <label htmlFor="invite-code">¿Te han dado un código?</label>
          <div>
            <input id="invite-code" value={text} maxLength={12} placeholder="ABCD-EFGH" autoComplete="off" autoCapitalize="characters" spellCheck={false} enterKeyHint="done" onChange={(e) => { setText(e.target.value); setResult(null) }} />
            <button className="btn" disabled={!text.trim()}>Canjear</button>
          </div>
          <p className="invite-result" role="status">{result && SAYS[result]}</p>
        </form>
        {back && <BackCode code={back} />}
      </div>
    </section>
  )
}

/** Al abrir la app con el enlace de un amigo */
export function InviteModal({ code, onClose }: { code: string; onClose: () => void }) {
  const [state, setState] = useState(() => checkCode(code))
  const [install, setInstall] = useState(mustInstall)
  const [copied, setCopied] = useState('')
  const [got, setGot] = useState(false)
  const back = useStore((s) => inviteInfo(s.pearls).back)
  const close = () => { clearLink(); onClose() }
  const fresh = state === 'bienvenida' && !got
  const accept = () => { const r = redeemCode(code); setState(r); if (r === 'bienvenida') { setGot(true); playPrize('perlas') } }
  const title = got ? `¡${INVITE_PEARLS} perlas para ti!` : fresh ? 'Un amigo te invita a Nekongo' : state === 'propio' ? 'Este es tu enlace' : 'Ya tienes Nekongo'
  return (
    <div className="modal party">
      <div className="modal-card party-card invite-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="party-body">
          <p className="party-jp" lang="ja">{got ? 'ありがとう！' : 'ようこそ！'}</p>
          <h2>{title}</h2>
          <img className="invite-art" src="./perfil/invitar.webp" alt="" draggable={false} />
          {got ? (
            <><p className="party-text">Ya están en tu contador, para gastarlas en la tienda. Ahora te toca a ti: envía este código a tu amigo y ganará otras {INVITE_PEARLS}.</p><BackCode code={back} /><p className="muted">Lo tienes también en {PLACE}.</p></>
          ) : fresh && install ? (
            <>
              <p className="party-text">Te regala <b>{INVITE_PEARLS} perlas</b>. Instala antes la app, porque lo que ganes en el navegador no pasa a ella:</p>
              <ol className="invite-steps">
                <li>Copia este código: <span className="invite-code">{pretty(code)}</span></li>
                <InstallSteps browser={browserNow() ?? 'safari'} />
                <li>Abre Nekongo desde su icono y escribe el código en {PLACE}.</li>
              </ol>
              <p className="muted" role="status">{copied}</p>
            </>
          ) : fresh ? (
            <p className="party-text">Aprende japonés desde cero, con tests, historietas y canciones. Tu amigo te regala <b>{INVITE_PEARLS} perlas</b> para la tienda y, cuando las recibas, tú podrás darle las suyas.</p>
          ) : <p className="party-text">{state === 'propio' ? `Envíaselo a un amigo: si estrena la app, ganáis ${INVITE_PEARLS} perlas cada uno.` : `${SAYS[state]} Si invitas tú a un amigo, ganáis ${INVITE_PEARLS} cada uno: está en ${PLACE}.`}</p>}
        </div>
        {fresh && install ? (
          <>
            <button className="btn primary wide" autoFocus onClick={() => navigator.clipboard.writeText(pretty(code)).then(() => setCopied('Código copiado.'), () => setCopied('No se ha podido copiar: apúntalo.'))}>Copiar el código</button>
            <button className="link promo-later" onClick={() => setInstall(false)}>Prefiero usarla en el navegador</button>
          </>
        ) : fresh ? <button className="btn primary wide" autoFocus onClick={accept}>Recibir mis {INVITE_PEARLS} perlas</button>
          : <button className="btn primary wide" autoFocus onClick={close}>{got ? 'Empezar' : 'Entendido'}</button>}
      </div>
    </div>
  )
}
