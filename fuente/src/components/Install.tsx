import { useEffect } from 'react'
import { browserNow, isInstalled, type Browser } from '../lib/install'
import './terms.css'
import './install.css'

const ShareIcon = () => (
  <svg className="install-share" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.5 12 2.5l4 4M8 10H5v11h14V10h-3" /></svg>
)

/**
 * Pasos dentro del navegador, con la app ya abierta en él. Los nombres de los menús son los de las ayudas de Apple y Google (diciembre de 2026):
 * support.apple.com/es-es/guide/iphone/iphea86e5236/ios y support.google.com/chrome/answer/9658361. Los usa también la invitación de un amigo (Invite.tsx).
 */
export function InstallSteps({ browser }: { browser: Browser }) {
  if (browser === 'chrome-android') return (
    <>
      <li>Toca el menú <b>⋮</b>, a la derecha de la dirección.</li>
      <li>Toca <b>«Instalar y crear acceso directo»</b> y después <b>«Instalar»</b>. En algunas versiones pone «Añadir a pantalla de inicio».</li>
      <li>Confirma en el aviso que aparece.</li>
    </>
  )
  const safari = browser === 'safari'
  return (
    <>
      <li>Toca <b>Compartir</b> <ShareIcon />{safari ? '. Si no lo ves, abre antes el menú que está junto a la dirección.' : ', a la derecha de la dirección.'}</li>
      <li>Baja por la lista y toca <b>«Añadir a pantalla de inicio»</b>.{safari && ' Si no aparece, añádela en «Editar acciones», al final de la lista.'}</li>
      <li>{safari && <>Si sale <b>«Abrir como app web»</b>, déjalo activado. </>}Toca <b>«Añadir»</b>.</li>
    </>
  )
}

const GUIDES: { id: Browser; title: string; name: string }[] = [
  { id: 'safari', title: 'Safari, en iPhone y iPad', name: 'Safari' },
  { id: 'chrome-android', title: 'Chrome, en Android', name: 'Chrome' },
  { id: 'chrome-ios', title: 'Chrome, en iPhone y iPad', name: 'Chrome' },
]

/** Cómo guardar la app en la pantalla de inicio, desde el enlace del final de Perfil. Primero, los pasos del navegador que se está usando. */
export function InstallGuide({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  const now = browserNow()
  const guides = [...GUIDES].sort((a, b) => Number(b.id === now) - Number(a.id === now))
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-card terms install" role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="install-title">Cómo guardar como aplicación</h2>
        <div className="terms-body" tabIndex={0}>
          <p>{isInstalled() ? 'Ya estás usando Nekongo como aplicación. Para guardarla en otro móvil o tableta, sigue los pasos de su navegador.' : 'Guarda Nekongo en tu pantalla de inicio para abrirla desde su icono, a pantalla completa y también sin conexión.'}</p>
          {guides.map(({ id, title, name }) => (
            <section key={id}>
              <h3>{title}</h3>
              <ol>
                <li>Abre Nekongo en {name}.</li>
                <InstallSteps browser={id} />
                <li>Abre Nekongo desde su icono, en la pantalla de inicio.</li>
              </ol>
            </section>
          ))}
          <h3>Tu progreso</h3>
          <p>En <b>iPhone y iPad</b>, la aplicación empieza de cero: lo que hayas hecho en el navegador no pasa a ella. Para llevártelo, toca «Exportar progreso» en Perfil desde el navegador y después «Importar» en la aplicación.</p>
          <p>En <b>Android</b>, si la instalas desde Chrome, conserva el progreso que tengas en Chrome.</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={onClose}>Cerrar</button>
      </div>
    </div>
  )
}
