/**
 * La barra de arriba deja ver lo que pasa por debajo: cada elemento mira lo que tiene debajo y, si es oscuro, se pone en claro (data-tone="dark", en shop.css).
 * Se mira al deslizar y, por si ha cambiado otra cosa (pestaña, página, una imagen que llega), dos veces por segundo.
 */
const EVERY = 500
/** Con esta luminosidad se leen igual la tinta y el blanco. El margen evita que parpadee en el límite */
const EVEN = .23, SLACK = .03
/** Lado de la miniatura con la que se mira cada imagen */
const SIZE = 24

type Rgba = [number, number, number, number]
const lin = (v: number) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
/** El velo beige de la barra (.topbar, en shop.css) */
const VEIL = .1
const veiled = (v: number, i: number) => lin(v + (PAPER[i] - v) * VEIL)
/** Luminosidad de un color visto a través de la barra */
const light = ([r, g, b]: Rgba) => .2126 * veiled(r, 0) + .7152 * veiled(g, 1) + .0722 * veiled(b, 2)

const colors = new Map<string, Rgba>()
/** Un color de getComputedStyle: rgb(), rgba() o color(srgb …) */
function parse(css: string): Rgba {
  let c = colors.get(css)
  if (!c) {
    const n = (css.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number), k = css.startsWith('color(') ? 255 : 1
    colors.set(css, c = n.length < 3 ? [0, 0, 0, 0] : [n[0] * k, n[1] * k, n[2] * k, n[3] ?? 1])
  }
  return c
}

const minis = new Map<string, Uint8ClampedArray | null>()
function mini(img: HTMLImageElement) {
  const key = img.currentSrc
  if (!minis.has(key)) {
    let data: Uint8ClampedArray | null = null
    try {
      const c = document.createElement('canvas')
      c.width = c.height = SIZE
      const ctx = c.getContext('2d', { willReadFrequently: true })!
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, SIZE, SIZE)
      data = ctx.getImageData(0, 0, SIZE, SIZE).data
    } catch { /* no se puede leer: cuenta lo que haya detrás */ }
    minis.set(key, data)
  }
  return minis.get(key)!
}

/** Color de la imagen en ese punto de la pantalla, según cómo está encajada */
function pixel(img: HTMLImageElement, x: number, y: number): Rgba | undefined {
  if (!img.complete || !img.naturalWidth) return
  const box = img.getBoundingClientRect(), { objectFit, objectPosition } = getComputedStyle(img), data = mini(img)
  if (!data || !box.width || !box.height) return
  const { naturalWidth: w, naturalHeight: h } = img
  const k = objectFit === 'cover' ? Math.max(box.width / w, box.height / h) : objectFit === 'contain' ? Math.min(box.width / w, box.height / h) : 0
  const wide = k ? w * k : box.width, high = k ? h * k : box.height
  const [px, py] = objectPosition.split(' ').map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : .5))
  const u = (x - box.left - (box.width - wide) * px) / wide, v = (y - box.top - (box.height - high) * py) / high
  if (u < 0 || u >= 1 || v < 0 || v >= 1) return
  // La media de alrededor, como la deja el desenfoque: una letra clara en una foto oscura no cuenta
  const col = Math.floor(u * SIZE), row = Math.floor(v * SIZE), sum = [0, 0, 0, 0]
  for (let r = Math.max(0, row - 1); r <= Math.min(SIZE - 1, row + 1); r++) for (let c = Math.max(0, col - 1); c <= Math.min(SIZE - 1, col + 1); c++) {
    const i = (r * SIZE + c) * 4, a = data[i + 3]
    sum[0] += data[i] * a; sum[1] += data[i + 1] * a; sum[2] += data[i + 2] * a; sum[3] += a
  }
  const a = sum[3] || 1
  return [sum[0] / a, sum[1] / a, sum[2] / a, data[(row * SIZE + col) * 4 + 3] / 255]
}

const PAPER: Rgba = [232, 223, 204, 1]

/** Luminosidad de lo que se ve en ese punto, por debajo de la barra */
function under(x: number, y: number, bar: Element) {
  for (const el of document.elementsFromPoint(x, y)) {
    if (bar.contains(el)) continue
    const head = el.closest('.hero-head'), fixed = head?.previousElementSibling
    if (el.closest('.hero-bar.solid, .page-head.pinned.solid') || fixed?.matches('.hero-bar.solid')) return light(PAPER)
    if (head) {
      const box = head.getBoundingClientRect()
      // Abajo empieza ya la página, con sus esquinas redondeadas
      if (!head.matches('.hero-sec') && y > box.bottom - 24) return light(PAPER)
      // Con la barra del ‹, su sombra oscurece el dibujo
      if (fixed?.matches('.hero-bar')) return 0
      // En pantallas anchas, el lado izquierdo del dibujo se funde con el color de la cabecera
      if (el.matches('.hero-head > img') && innerWidth >= 460) { const pic = el.getBoundingClientRect(); if (x < pic.left + pic.width * .2) continue }
    }
    // Los módulos de Temas llevan su color en ::before, que empieza algo más abajo; sus dibujos se funden con él por la izquierda
    if (el.matches('.weekly')) {
      const back = getComputedStyle(el, '::before'), color = back.backgroundColor === 'rgba(0, 0, 0, 0)' ? back.getPropertyValue('--bg-top') : back.backgroundColor
      if (y > el.getBoundingClientRect().top + parseFloat(back.top) && color) return light(parse(color))
      continue
    }
    if (innerWidth >= 460 && el.matches('.weekly-top > img, .weekly-fill img')) { const pic = el.getBoundingClientRect(); if (x < pic.left + pic.width * .18) continue }
    const color = el instanceof HTMLImageElement ? pixel(el, x, y) : parse(getComputedStyle(el).backgroundColor)
    if (color && color[3] > .5) return light(color)
  }
  return light(PAPER)
}

/** Empieza a mirar. Devuelve cómo parar */
export function watchTopTone(bar: HTMLElement) {
  let frame = 0
  const check = () => {
    frame = 0
    if (document.hidden) return
    for (const chip of bar.querySelectorAll<HTMLElement>('.level-chip, .streak-chip, .review-chip, .pearl-chip')) {
      const box = chip.getBoundingClientRect(), y = box.top + box.height / 2
      if (!box.width) continue
      // El de en medio de tres puntos: un detalle suelto no cuenta
      const tone = [.1, .5, .9].map((at) => under(box.left + box.width * at, y, bar)).sort((a, b) => a - b)[1]
      const dark = chip.dataset.tone === 'dark', next = tone < EVEN + (dark ? SLACK : -SLACK)
      if (next !== dark) { if (next) chip.dataset.tone = 'dark'; else delete chip.dataset.tone }
    }
  }
  const soon = () => { frame ||= requestAnimationFrame(check) }
  soon()
  const every = setInterval(soon, EVERY)
  // El scroll no sube por la página: se escucha al bajar
  document.addEventListener('scroll', soon, { capture: true, passive: true })
  addEventListener('resize', soon)
  return () => { cancelAnimationFrame(frame); clearInterval(every); document.removeEventListener('scroll', soon, { capture: true }); removeEventListener('resize', soon) }
}
