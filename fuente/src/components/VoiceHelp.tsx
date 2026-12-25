import { useState } from 'react'
import { isIos } from '../lib/install'
import { speak } from '../lib/speech'
import './voice-help.css'

/*
 * Nombres de los menús según las ayudas de Apple (support.apple.com/es-es/guide/iphone/iph96b214f0/ios), Google (support.google.com/accessibility/android/answer/6006983)
 * y Samsung (samsung.com/us/support/answer/ANS10003701), en diciembre de 2026.
 */
type Device = 'ios' | 'android' | 'pc'
const deviceNow = (): Device => (isIos() ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : 'pc')

/** La ruta en una frase, para el aviso */
const SHORT: Record<Device, React.ReactNode> = {
  ios: <>Entra en <b>Ajustes › Accesibilidad › Lectura y voz › Voces › Japonés</b> y descarga una voz mejorada.</>,
  android: <>Entra en <b>Ajustes › Accesibilidad › Salida de conversión de texto a voz</b> y, en los ajustes del motor, instala otra voz en japonés.</>,
  pc: <>Instala otra voz en japonés en los ajustes de voz de tu ordenador.</>,
}

const SEEN = 'nihongo-aviso-voz'
/** En cuántas actividades con audio sale el aviso, si no se cierra antes */
const TIMES = 3
const seen = () => { try { return Number(localStorage.getItem(SEEN)) || 0 } catch { return TIMES } }
const setSeen = (n: number) => { try { localStorage.setItem(SEEN, String(n)) } catch { /* se verá otra vez */ } }

/** Aviso de las primeras actividades con la voz del dispositivo. Se guarda por dispositivo, porque la voz es de cada uno. */
export function VoiceTip() {
  const [open, setOpen] = useState(() => seen() < TIMES)
  if (!open) return null
  return (
    <aside className="voice-tip">
      <span className="voice-tip-i" aria-hidden>i</span>
      <div>
        <p><b>¿Escuchas el audio robótico?</b> Cámbialo en tus ajustes. {SHORT[deviceNow()]}</p>
        <p>Tienes más información al final de tu perfil.</p>
        <button className="link" onClick={() => { setSeen(TIMES); setOpen(false) }}>Entendido</button>
      </div>
    </aside>
  )
}
/** Al responder una actividad con el aviso a la vista, cuenta como vista */
export const countVoiceTip = () => { if (seen() < TIMES) setSeen(seen() + 1) }

const GUIDES: { id: Device; title: string; body: React.ReactNode }[] = [
  { id: 'ios', title: 'En iPhone y iPad', body: (
    <>
      <ol>
        <li>Abre los <b>Ajustes</b> del dispositivo y toca <b>Accesibilidad</b>.</li>
        <li>Toca <b>«Lectura y voz»</b>. En versiones anteriores se llama «Contenido leído».</li>
        <li>Toca <b>Voces</b> y después <b>Japonés</b>.</li>
        <li>Elige una voz, descarga su versión <b>mejorada</b> o <b>prémium</b>, si la tiene, y déjala seleccionada.</li>
        <li>Cierra Nekongo del todo y vuelve a abrirla.</li>
      </ol>
      <p>Las voces de Siri no se pueden usar en Nekongo. Si sigue sonando igual, actualiza el dispositivo: algunas versiones de iOS 26 no hacen caso a la voz elegida.</p>
    </>
  ) },
  { id: 'android', title: 'En Android', body: (
    <>
      <ol>
        <li>Abre los <b>Ajustes</b> del dispositivo y toca <b>Accesibilidad</b>.</li>
        <li>Toca <b>«Salida de conversión de texto a voz»</b>. En Samsung está en <b>Administración general</b>, como «Texto a voz».</li>
        <li>En el motor preferido, elige el de <b>Google</b> y abre sus ajustes con la rueda.</li>
        <li>Toca <b>«Instalar datos de voz»</b> y después <b>Japonés</b>. Descárgalo y elige la voz que más te guste.</li>
        <li>Cierra Nekongo del todo y vuelve a abrirla.</li>
      </ol>
      <p>Los nombres pueden cambiar un poco según la marca.</p>
    </>
  ) },
  { id: 'pc', title: 'En un ordenador', body: <p>Nekongo usa las voces en japonés que tengas instaladas. Puedes añadir otras en los ajustes de voz del sistema.</p> },
]

/** Cómo cambiar la voz (preguntas frecuentes de Perfil). Primero, los pasos del dispositivo que se está usando. */
export function VoiceGuide() {
  const now = deviceNow()
  return (
    <>
      <p>La voz de las actividades es la de tu dispositivo. Puedes cambiarla por otra más natural en sus ajustes.</p>
      {[...GUIDES].sort((a, b) => Number(b.id === now) - Number(a.id === now)).map(({ id, title, body }) => <section key={id}><h3>{title}</h3>{body}</section>)}
      <button className="btn small voice-try" onClick={() => speak('こんにちは。にほんごを べんきょうしましょう。')}>Probar la voz</button>
    </>
  )
}
