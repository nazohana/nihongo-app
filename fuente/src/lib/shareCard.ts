/** Imágenes para compartir (1080×1920): el resumen del año y el resultado de un examen. Se dibujan en el dispositivo, sin conexión y sin nombre ni foto. */
import { badgeInfo, yearFrame, zodiacOf } from './badges'
import { APP_URL } from './shareLink'
import { fmtHours, monthCells, monthLabel, type YearStats } from './year'

const W = 1080, H = 1920, M = 84
const C = { bg: '#ebe2d0', card: '#f3ebdb', ink: '#463226', muted: '#684331', red: '#e76d4b', off: '#dccdb2' }
const TITLE = '"Fredoka", ui-rounded, system-ui, sans-serif'
const TEXT = 'ui-rounded, "M PLUS Rounded 1c", system-ui, "Hiragino Sans", sans-serif'
const MAX_BADGES = 12

const load = (src: string) => new Promise<HTMLImageElement | null>((ok) => {
  const i = new Image()
  i.onload = () => ok(i)
  i.onerror = () => ok(null) // sin esa imagen se comparte igual
  i.src = src
})

interface TextStyle { font?: string; color?: string; align?: CanvasTextAlign; weight?: number }

/** Lienzo con el fondo y la tarjeta, con la misma sombra dura que las de la app */
function newCard() {
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const g = canvas.getContext('2d')!
  const text = (t: string, x: number, y: number, size: number, o: TextStyle = {}) => {
    g.font = `${o.weight ?? 700} ${size}px ${o.font ?? TEXT}`
    g.fillStyle = o.color ?? C.ink
    g.textAlign = o.align ?? 'center'
    g.fillText(t, x, y)
  }
  g.fillStyle = C.bg; g.fillRect(0, 0, W, H)
  g.fillStyle = C.ink; g.beginPath(); g.roundRect(46, 46, W - 80, H - 80, 12); g.fill()
  g.fillStyle = C.card; g.strokeStyle = C.ink; g.lineWidth = 6
  g.beginPath(); g.roundRect(36, 36, W - 84, H - 84, 12); g.fill(); g.stroke()
  const file = async (name: string) => {
    const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('sin imagen'))), 'image/png'))
    return new File([blob], name, { type: 'image/png' })
  }
  return { g, text, file }
}

export async function shareCard(s: YearStats, year: string): Promise<File> {
  const shown = s.badges.slice(-MAX_BADGES)
  const z = zodiacOf(year)
  const [animal, ring, , ...art] = await Promise.all([
    s.frame ? load(`./zodiaco/${z.file}.webp`) : null, s.frame ? load(yearFrame(year, s.frame).ring) : null,
    document.fonts.load(`700 100px "Fredoka"`).catch(() => null),
    ...shown.map((id) => load(badgeInfo(id)?.img ?? '')),
  ]) as (HTMLImageElement | null)[]

  const { g, text, file } = newCard()
  const round = (img: HTMLImageElement | null, x: number, y: number, d: number) => {
    if (!img) return
    g.save(); g.beginPath(); g.arc(x + d / 2, y + d / 2, d / 2, 0, 7); g.clip(); g.drawImage(img, x, y, d, d); g.restore()
  }

  text(`Mi ${year} en Nekongo`, W / 2, 158, 84, { font: TITLE })

  // Con el marco del año, el número va a su lado; sin ella, centrado
  const top = 200
  if (s.frame) {
    const d = 380, x = M - 6
    // Entero dentro del hueco
    if (animal) { const k = d * 0.49 / Math.hypot(animal.width, animal.height), w = animal.width * k * 1.1, h = animal.height * k * 1.1; g.drawImage(animal, x + (d - w) / 2, top + (d - h) / 2, w, h) }
    if (ring) g.drawImage(ring, x, top, d, d)
    text(String(s.days.length), 745, top + 215, 230, { font: TITLE, color: C.red })
    text(s.days.length === 1 ? 'día de estudio' : 'días de estudio', 745, top + 282, 46)
    text(`Marco del ${z.es}`, 745, top + 340, 32, { color: C.muted })
  } else {
    text(String(s.days.length), W / 2, top + 235, 270, { font: TITLE, color: C.red })
    text(s.days.length === 1 ? 'día de estudio' : 'días de estudio', W / 2, top + 312, 50)
  }

  // Calendario: 4 × 3 meses
  const on = new Set(s.days), calTop = 634, gap = 34, mw = (W - 2 * M - 3 * gap) / 4, cell = mw / 7, mh = 236
  for (let m = 0; m < 12; m++) {
    const x = M + (m % 4) * (mw + gap), y = calTop + Math.floor(m / 4) * mh
    text(monthLabel(m, 'short'), x, y + 24, 28, { align: 'left' })
    monthCells(year, m).forEach((day, i) => {
      if (!day) return
      g.fillStyle = on.has(day) ? C.red : C.off
      g.beginPath(); g.arc(x + (i % 7) * cell + cell / 2, y + 54 + Math.floor(i / 7) * cell, cell * 0.4, 0, 7); g.fill()
    })
  }

  // Cifras
  const kpis = [
    [String(s.level.lv), 'nivel'], [String(s.streak.n), 'mejor racha'], [String(s.tests), s.tests === 1 ? 'test' : 'tests'],
    [s.total ? `${Math.round((s.correct / s.total) * 100)}%` : '–', 'aciertos'], [s.seconds < 3600 ? fmtHours(s.seconds) : `${Math.round(s.seconds / 3600)} h`, 'de estudio'],
  ]
  const kw = (W - 2 * M) / kpis.length, ky = 1372
  g.fillStyle = C.ink; g.fillRect(M, ky, W - 2 * M, 4)
  kpis.forEach(([v, l], i) => {
    text(v, M + kw * (i + 0.5), ky + 88, v.length > 6 ? 40 : 56, { font: TITLE })
    text(l, M + kw * (i + 0.5), ky + 130, 27, { color: C.muted })
  })
  g.fillStyle = C.ink; g.fillRect(M, ky + 164, W - 2 * M, 4)

  // Badges de la semana
  const n = shown.length
  if (n) {
    const extra = s.badges.length - n
    text(`${s.badges.length} ${s.badges.length === 1 ? 'espíritu invocado' : 'espíritus invocados'}`, W / 2, ky + 222, 36)
    const perRow = n > 6 ? Math.ceil(n / 2) : n, d = n > 6 ? 92 : 124, bg = 22
    shown.forEach((_, i) => {
      const row = Math.floor(i / perRow), inRow = row ? n - perRow : perRow
      const x = W / 2 - (inRow * d + (inRow - 1) * bg) / 2 + (i % perRow) * (d + bg), y = ky + 246 + row * (d + 12)
      round(art[i], x, y, d)
      g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.arc(x + d / 2, y + d / 2, d / 2, 0, 7); g.stroke()
    })
    if (extra > 0) text(`y ${extra} más`, W - M, ky + 222, 28, { align: 'right', color: C.muted })
  } else text('にほんご、がんばった！', W / 2, ky + 335, 60, { color: C.red })

  return file(`mi-${year}-en-nekongo.png`)
}

export interface ExamShare {
  /** Nombre del examen, con su nivel */
  title: string
  level: 'N5' | 'N4'
  /** Práctica con actividades de la app: no se aprueba ni se suspende */
  practice?: boolean
  pass: boolean
  /** La nota, en grande: «93%» o «128/180» */
  mark: string
  ok: number
  total: number
}

/** Resultado de un examen. Lo importante queda entre y = 250 y y = 1600: en las historias de Instagram, el resto lo tapan sus botones. */
export async function examCard(r: ExamShare): Promise<File> {
  const [cat] = await Promise.all([
    load(`./covers/${r.pass ? 'gato-banzai' : 'gato-bandana'}.webp`),
    document.fonts.load(`700 100px "Fredoka"`).catch(() => null),
  ])
  const { g, text, file } = newCard()

  // Rayos de sol detrás del gato, que se apoya en el borde
  const x = 39, y = 39, w = W - 90, floor = 960, cx = x + w / 2, cy = 640, rays = 14
  g.save()
  g.beginPath(); g.roundRect(x, y, w, floor - y, [9, 9, 0, 0]); g.clip()
  g.fillStyle = r.pass ? '#f2a3a5' : '#dfe3bd'; g.fillRect(x, y, w, floor - y)
  g.fillStyle = r.pass ? '#e8503a' : '#a9b86a'
  for (let i = 0; i < rays; i++) {
    const a = ((i - 0.25) / rays) * 2 * Math.PI, b = a + Math.PI / rays
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 1400 * Math.cos(a), cy + 1400 * Math.sin(a)); g.lineTo(cx + 1400 * Math.cos(b), cy + 1400 * Math.sin(b)); g.fill()
  }
  g.fillStyle = C.card; g.beginPath(); g.arc(cx, cy, 330, 0, 7); g.fill()
  g.restore()
  g.fillStyle = C.ink; g.fillRect(x, floor, w, 6)
  if (cat) { const h = 660, cw = h * cat.width / cat.height; g.drawImage(cat, cx - cw / 2, floor + 8 - h, cw, h) }

  text(r.pass ? (r.practice ? '¡Buen trabajo!' : '¡Aprobado!') : '¡A por el próximo!', cx, 1096, r.pass && !r.practice ? 128 : 104, { font: TITLE })
  text(`${r.title} de Nekongo`, cx, 1174, 52)
  text(r.mark, cx, 1370, 200, { font: TITLE, color: C.red })
  text(`${r.mark.includes('/') ? 'puntos, con ' : ''}${r.ok} de ${r.total} aciertos`, cx, 1436, 44)
  g.fillStyle = C.ink; g.fillRect(M, 1488, W - 2 * M - 12, 4)
  text('Nekongo', cx, 1586, 84, { font: TITLE })
  text('Aprende japonés en español', cx, 1642, 38, { color: C.muted })
  text(APP_URL.replace(/^https:\/\/|\/$/g, ''), cx, 1700, 38, { color: C.red })
  text('Test de práctica, no es un examen oficial', cx, 1800, 30, { color: C.muted })
  return file(`nekongo-${r.level.toLowerCase()}.png`)
}

export const canShareFiles = (file: File) => !!navigator.canShare?.({ files: [file] })

export function saveFile(file: File) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}

/** Menú de compartir del sistema o, si no lo hay, descarga. Debe llamarse justo al tocar el botón. */
export async function shareFile(file: File): Promise<'shared' | 'saved' | 'cancelled'> {
  if (canShareFiles(file)) {
    try { await navigator.share({ files: [file] }); return 'shared' } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled'
    }
  }
  saveFile(file)
  return 'saved'
}
