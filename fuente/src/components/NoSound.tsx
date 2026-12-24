import { useState } from 'react'
import { hasJapaneseVoice, useSpeechFailed } from '../lib/speech'

/** Ayuda para cuando la voz no se oye. Se abre sola si la voz no ha llegado a arrancar. */
export function NoSound() {
  const failed = useSpeechFailed()
  const [open, setOpen] = useState(false)
  if (!open && !failed) return <button className="link no-sound" onClick={() => setOpen(true)}>¿No se oye?</button>
  return (
    <div className="no-sound-help" role="status">
      {failed && <p><b>La voz no ha arrancado.</b> Pulsa otra vez «Escuchar». Si sigue igual, cierra la app del todo y vuelve a abrirla.</p>}
      {!hasJapaneseVoice() && <p><b>No se ha encontrado una voz japonesa</b> en este dispositivo. Descárgala en los ajustes de voz del sistema.</p>}
      <p><b>Quita el modo silencio:</b> desliza hacia abajo desde la esquina superior derecha y toca la campana. Puede callar la voz aunque las canciones se oigan.</p>
      <p><b>Sube el volumen</b> con los botones mientras suena.</p>
    </div>
  )
}
