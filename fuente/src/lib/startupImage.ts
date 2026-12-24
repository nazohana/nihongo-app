import { mustInstall } from './install'

const BG = '#e3d7bf', INK = '#463226'

/** Lienzo del tamaño de la pantalla con el cuadro como en #splash (styles.css) */
function draw(art: HTMLImageElement, w: number, h: number, scale: number) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const ctx = canvas.getContext('2d')!
  ctx.scale(scale, scale)
  ctx.fillStyle = BG
  ctx.fillRect(0, 0, w, h)
  const side = Math.min(w * .76, h * .6, 460), x = (w - side) / 2, y = (h - side) / 2, line = 2.5
  const box = (dx: number, inset: number, r: number) => { ctx.beginPath(); ctx.roundRect(x + dx + inset, y + dx + inset, side - inset * 2, side - inset * 2, r) }
  ctx.fillStyle = INK
  box(5, 0, 6); ctx.fill()
  box(0, 0, 6); ctx.fill()
  ctx.save()
  box(0, line, 6 - line); ctx.clip()
  ctx.drawImage(art, x + line, y + line, side - line * 2, side - line * 2)
  ctx.restore()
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
  art.src = './covers/home.webp'
}
