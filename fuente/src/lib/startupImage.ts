import { mustInstall } from './install'

const BG = '#ebe2d0'

/** Lienzo del tamaño de la pantalla, solo con el fondo de la app */
function draw(w: number, h: number, scale: number) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = BG
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}

/**
 * Pantalla de inicio de la app instalada en iPhone y iPad: vacía, para que lo único que se vea sea el avatar de la portada
 * (lib/splash.ts). El sistema la guarda al añadir la app a la pantalla de inicio, así que un avatar aquí se quedaría viejo, y
 * exige el tamaño exacto del dispositivo, así que se dibuja en vez de llevar una imagen por modelo.
 */
export function addStartupImages() {
  if (!mustInstall()) return
  const short = Math.min(screen.width, screen.height), long = Math.max(screen.width, screen.height)
  for (const [orientation, w, h] of [['portrait', short, long], ['landscape', long, short]] as const) {
    const link = document.createElement('link')
    link.rel = 'apple-touch-startup-image'
    link.media = `screen and (orientation: ${orientation})`
    link.href = draw(w, h, devicePixelRatio)
    document.head.append(link)
  }
}
