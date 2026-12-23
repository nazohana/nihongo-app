/** Imagen del resumen del año para compartir (1080×1920). Se dibuja en el dispositivo, sin conexión y sin nombre ni foto. */
import { badgeInfo } from './badges'
import { fmtHours, monthCells, monthLabel, type YearStats } from './year'

const W = 1080, H = 1920, M = 84
const C = { bg: '#e3d7bf', card: '#f3ebdb', ink: '#463226', muted: '#684331', red: '#e76d4b', off: '#dccdb2' }
const TITLE = '"Fredoka", "Hiragino Maru Gothic ProN", sans-serif'
const TEXT = '"Hiragino Maru Gothic ProN", "M PLUS Rounded 1c", "Arial Rounded MT Bold", system-ui, sans-serif'
const MAX_BADGES = 12

const load = (src: string) => new Promise<HTMLImageElement | null>((ok) => {
  const i = new Image()
  i.onload = () => ok(i)
  i.onerror = () => ok(null) // sin esa imagen se comparte igual
  i.src = src
})

export async function shareCard(s: YearStats, year: string): Promise<File> {
  const shown = s.badges.slice(-MAX_BADGES)
  const legend = s.legend ? badgeInfo(s.legend) : undefined
  const [flame, ring, , ...art] = await Promise.all([
    legend ? load(legend.img) : null, legend?.ring ? load(legend.ring) : null,
    document.fonts.load(`700 100px "Fredoka"`).catch(() => null),
    ...shown.map((id) => load(badgeInfo(id)?.img ?? '')),
  ]) as (HTMLImageElement | null)[]

  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const g = canvas.getContext('2d')!
  const text = (t: string, x: number, y: number, size: number, o: { font?: string; color?: string; align?: CanvasTextAlign; weight?: number } = {}) => {
    g.font = `${o.weight ?? 700} ${size}px ${o.font ?? TEXT}`
    g.fillStyle = o.color ?? C.ink
    g.textAlign = o.align ?? 'center'
    g.fillText(t, x, y)
  }
  const round = (img: HTMLImageElement | null, x: number, y: number, d: number) => {
    if (!img) return
    g.save(); g.beginPath(); g.arc(x + d / 2, y + d / 2, d / 2, 0, 7); g.clip(); g.drawImage(img, x, y, d, d); g.restore()
  }

  // Tarjeta con la misma sombra dura que las de la app
  g.fillStyle = C.bg; g.fillRect(0, 0, W, H)
  g.fillStyle = C.ink; g.beginPath(); g.roundRect(46, 46, W - 80, H - 80, 12); g.fill()
  g.fillStyle = C.card; g.strokeStyle = C.ink; g.lineWidth = 6
  g.beginPath(); g.roundRect(36, 36, W - 84, H - 84, 12); g.fill(); g.stroke()

  text(`Mi ${year} en japonés`, W / 2, 158, 84, { font: TITLE })

  // Con leyenda, el número va a su lado; sin ella, centrado
  const top = 200
  if (legend) {
    const d = 380, x = M - 6
    round(flame, x + d * 0.08, top + d * 0.08, d * 0.84)
    if (ring) g.drawImage(ring, x, top, d, d)
    text(String(s.days.length), 745, top + 215, 230, { font: TITLE, color: C.red })
    text(s.days.length === 1 ? 'día de estudio' : 'días de estudio', 745, top + 282, 46)
    text(`Leyenda, ${legend.label.replace(/ \(.*/, '')}`, 745, top + 340, 32, { color: C.muted })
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
    [String(s.level.lv), 'nivel más alto'], [String(s.streak.n), 'mejor racha'], [String(s.tests), s.tests === 1 ? 'test' : 'tests'],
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
    text(`${s.badges.length} ${s.badges.length === 1 ? 'badge semanal' : 'badges semanales'}`, W / 2, ky + 222, 36)
    const perRow = n > 6 ? Math.ceil(n / 2) : n, d = n > 6 ? 92 : 124, bg = 22
    shown.forEach((_, i) => {
      const row = Math.floor(i / perRow), inRow = row ? n - perRow : perRow
      const x = W / 2 - (inRow * d + (inRow - 1) * bg) / 2 + (i % perRow) * (d + bg), y = ky + 246 + row * (d + 12)
      round(art[i], x, y, d)
      g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.arc(x + d / 2, y + d / 2, d / 2, 0, 7); g.stroke()
    })
    if (extra > 0) text(`y ${extra} más`, W - M, ky + 222, 28, { align: 'right', color: C.muted })
  } else text('にほんご、がんばった！', W / 2, ky + 335, 60, { color: C.red })

  const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('sin imagen'))), 'image/png'))
  return new File([blob], `mi-${year}-en-japones.png`, { type: 'image/png' })
}

/** Menú de compartir del sistema o, si no lo hay, descarga. Debe llamarse justo al tocar el botón. */
export async function shareFile(file: File): Promise<'shared' | 'saved' | 'cancelled'> {
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return 'shared' } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled'
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
  return 'saved'
}
