/* Icono de la XP: hexágono con el estilo de los demás iconos (contorno marrón, filete dorado, olas y grano).
   Desde fuente/: node scripts/icono_xp.mjs <salida.png>, y después pasarlo a public/icons/experiencia.webp (224 × 256 px) */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')

const FONT = readFileSync('public/fonts/fredoka.woff2').toString('base64')
/** Hexágono de punta arriba con las esquinas redondeadas: el trazo del mismo color hace el redondeo */
const hex = (r, round, color) => {
  const k = r - round
  const pts = Array.from({ length: 6 }, (_, i) => { const a = (i * 60 - 90) * Math.PI / 180; return `${128 + k * Math.cos(a)},${128 + k * Math.sin(a)}` }).join(' ')
  return `<polygon points="${pts}" fill="${color}" stroke="${color}" stroke-width="${round * 2}" stroke-linejoin="round"/>`
}
const wave = (x, y) => [19, 12.5, 6].map((r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
<defs>
  <pattern id="olas" width="38" height="19" patternUnits="userSpaceOnUse" x="109">
    <g fill="#e5461f" stroke="#f47a45" stroke-width="1.6">${wave(0, 9.5)}${wave(38, 9.5)}${wave(19, 19)}${wave(0, 28.5)}${wave(38, 28.5)}</g>
  </pattern>
  <filter id="grano" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .12  0 0 0 0 .05  0 0 0 .9 -.38"/><feComposite in2="SourceGraphic" operator="in"/></filter>
</defs>
${hex(126, 26, '#432818')}${hex(111, 20, '#f6bd2f')}${hex(99, 15, '#e5461f')}
<g opacity=".75">${hex(99, 15, 'url(#olas)')}</g>
<g filter="url(#grano)" opacity=".5">${hex(99, 15, '#000')}</g>
<g font-family="F" font-weight="700" font-size="112" text-anchor="middle" stroke-linejoin="round" letter-spacing="1">
  <text x="128.5" y="167" fill="#432818" stroke="#432818" stroke-width="20">XP</text>
  <text x="128.5" y="167" fill="#fff3d6" stroke="#fff3d6" stroke-width="5">XP</text>
</g></svg>`

const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 256, height: 256 }, deviceScaleFactor: 4 })
await p.setContent(`<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${FONT});font-weight:300 700}body{margin:0;background:none}svg{display:block}</style>${svg}`)
await p.evaluate(() => document.fonts.ready)
await p.screenshot({ path: process.argv[2], omitBackground: true, clip: { x: 16, y: 0, width: 224, height: 256 } })
await b.close()
