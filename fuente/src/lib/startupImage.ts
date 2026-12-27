import { mustInstall } from './install'

const BG = '#ebe2d0'

/** Lienzo del tamaño de la pantalla con el gato como en #splash (styles.css) */
function draw(art: HTMLImageElement, w: number, h: number, scale: number) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const ctx = canvas.getContext('2d')!
  ctx.scale(scale, scale)
  ctx.fillStyle = BG
  ctx.fillRect(0, 0, w, h)
  ctx.beginPath()
  ctx.arc(w / 2, h / 2, 96, 0, Math.PI * 2)
  ctx.clip()
  ctx.drawImage(art, w / 2 - 144, h / 2 - 144, 288, 288)
  return canvas.toDataURL('image/png')
}

/**
 * Pantalla de inicio de la app instalada en iPhone y iPad. El sistema la guarda al añadir la app a la pantalla de inicio y
 * exige el tamaño exacto del dispositivo, así que se dibuja aquí en vez de llevar una imagen por modelo.
 */
export function addStartupImages() {
  if (!mustInstall()) return
  const art = new Image()
  art.onload = () => {
    const short = Math.min(screen.width, screen.height), long = Math.max(screen.width, screen.height)
    for (const [orientation, w, h] of [['portrait', short, long], ['landscape', long, short]] as const) {
      const link = document.createElement('link')
      link.rel = 'apple-touch-startup-image'
      link.media = `screen and (orientation: ${orientation})`
      link.href = draw(art, w, h, devicePixelRatio)
      document.head.append(link)
    }
  }
  art.src = './iconos/splash.png'
}
