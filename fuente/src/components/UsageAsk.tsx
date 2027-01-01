import { USAGE_ON } from '../lib/cloudConfig'
import { useStore } from '../lib/store'
import { setUsage, useUsage } from '../lib/usage'
import { Notice } from './Notice'

/** En Home, cuando ya se ha practicado algo: pide permiso una vez para medir el uso. Los dos botones pesan lo mismo, como pide la ley, y se cambia en Ajustes */
export function UsageAsk() {
  const ok = useUsage(), started = useStore((s) => s.days.length > 0)
  if (!USAGE_ON || ok !== undefined || !started) return null
  return (
    <Notice icon="entender" title="¿Nos ayudas a mejorar Nekongo?">
      <p>Con tu permiso, veremos qué pantallas abres, qué botones tocas y cuánto tiempo usas la app, junto con tu nivel y tus ajustes. Nunca tu nombre, tu correo ni tus respuestas. Puedes cambiarlo en Ajustes cuando quieras.</p>
      <div className="btn-row">
        <button className="btn" data-cta="Permitir medir el uso" onClick={() => setUsage(true)}>Sí, de acuerdo</button>
        <button className="btn" onClick={() => setUsage(false)}>No, gracias</button>
      </div>
    </Notice>
  )
}
