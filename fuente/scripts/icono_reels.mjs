// Icono de la pestaña Reels: una carta vertical con el triángulo de reproducir y la carita, y otra detrás. Dibujado aquí, con el estilo de los demás (olas, filete dorado y contorno marrón).
// Desde fuente/: node scripts/icono_reels.mjs  (necesita Playwright)
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright')
const waves = (id, back, line) => `<pattern id="${id}" width="36" height="18" patternUnits="userSpaceOnUse"><rect width="36" height="18" fill="${back}"/><g fill="${back}" stroke="${line}" stroke-width="2.4">${[[0, 9], [36, 9], [18, 18], [0, 27], [36, 27]].map(([x, y]) => [17, 11, 5].map((r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')).join('')}</g></pattern>`
const card = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="#4a2a18" stroke="#4a2a18" stroke-width="14"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="24" fill="#f0b429"/><rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" rx="18" fill="url(#${fill})"/>`
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><defs>${waves('r', '#d9452f', '#e4654c')}${waves('g', '#6b8a30', '#84a045')}
<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .13  0 0 0 0 .06  0 0 0 1.1 -.5"/><feComposite in2="SourceAlpha" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter></defs>
<g filter="url(#n)"><g transform="rotate(11 160 140)">${card(92, 30, 126, 196, 'g')}</g><g transform="rotate(-4 110 128)">${card(40, 17, 144, 220, 'r')}
<path d="M88 64v66q0 9 8 4.500l54-32q7-4.500 0-9L96 60q-8-4.500-8 4z" fill="#fbe8c4" stroke="#4a2a18" stroke-width="9" stroke-linejoin="round"/>
<g fill="#4a2a18"><circle cx="85" cy="178" r="9"/><circle cx="139" cy="178" r="9"/></g><g fill="#f58f8f"><circle cx="69" cy="195" r="10"/><circle cx="155" cy="195" r="10"/></g><path d="M100 187q12 13 24 0" fill="none" stroke="#4a2a18" stroke-width="7" stroke-linecap="round"/></g></g></svg>`
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 256, height: 256 } })
await p.setContent(`<style>body{margin:0}</style>${svg}`)
const url = await p.evaluate(async () => {
  const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(document.querySelector('svg').outerHTML); await img.decode()
  const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(img, 0, 0)
  return c.toDataURL('image/webp', .92)
})
writeFileSync('public/icons/reels.webp', Buffer.from(url.split(',')[1], 'base64'))
await b.close()
