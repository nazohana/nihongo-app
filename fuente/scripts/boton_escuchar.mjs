/* Botón de escuchar (components/Listen.tsx) con el estilo de los demás dibujos: contorno marrón de pincel, colores planos con grano de papel, olas y filete dorado, y una sola sombra.
   Desde fuente/: node scripts/boton_escuchar.mjs <carpeta>, y después python3 scripts/icono_escuchar.py <carpeta>, que lo pasa a public/icons */
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const INK = '#4a2817'

const defs = (wave, seed, wob) => `<defs>
  <pattern id="olas" width="56" height="28" patternUnits="userSpaceOnUse"><g fill="none" stroke="${wave}" stroke-width="2.6">${[[0, 14], [56, 14], [28, 28], [0, 42], [56, 42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="27" fill="FILL"/><circle cx="${x}" cy="${y}" r="18"/><circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g></pattern>
  <filter id="pincel" x="-.1" y="-.1" width="1.2" height="1.2"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${wob}" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="grano" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .14  0 0 0 0 .06  0 0 0 1.5 -.72"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="claro" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".4" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .84  0 0 0 1.5 -.78"/><feComposite in2="SourceGraphic" operator="in"/></filter>
</defs>`
const grain = (shape, a = .55) => `<g filter="url(#grano)" opacity="${a}">${shape}</g><g filter="url(#claro)" opacity="${a * .7}">${shape}</g>`
const svg = (body, d) => `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">${d}${body}</svg>`
const disc = (r, fill, y = 300) => `<circle cx="300" cy="${y}" r="${r}" fill="${fill}"/>`

/** La base: un disco de madera con su canto y el hueco de la tapa. `w`: grosor del contorno; `in`: radio del hueco */
const base = ({ w, hole, lip }) => {
  const r = 284 - lip / 2, y = 300 - lip / 2
  const ring = `<path fill-rule="evenodd" d="M${300 - r + w},${y}a${r - w},${r - w} 0 1 0 ${2 * (r - w)},0a${r - w},${r - w} 0 1 0 ${-2 * (r - w)},0M${300 - hole},${y}a${hole},${hole} 0 1 0 ${2 * hole},0a${hole},${hole} 0 1 0 ${-2 * hole},0"/>`
  const vein = (d) => `<path d="${d}" fill="none" stroke="#8a4d2b" stroke-width="${w * .42}" stroke-linecap="round"/>`
  const edge = `<path d="M${300 - r},${y}a${r},${r} 0 0 0 ${2 * r},0v${lip}a${r},${r} 0 0 1 ${-2 * r},0z"/>`
  return svg(`<g filter="url(#pincel)">
    <g fill="${INK}">${edge}${disc(r, INK, y + lip)}</g>${disc(r - w, '#8a4d2b', y + lip)}
    ${disc(r, INK, y)}${disc(r - w, '#bd7a47', y)}
    ${vein(`M${300 - r + w * 2},${y + 30}q12,90 62,140`)}${vein(`M${300 + r - w * 2.4},${y - 40}q4,70 -22,128`)}${vein(`M160,${y + r - w * 3}q90,38 190,26`)}${vein(`M420,${y - r * .86}q44,30 66,66`)}${vein(`M96,${y - 150}q28,-40 66,-66`)}
    ${grain(ring)}${disc(hole, INK, y)}</g>`, defs('#000', 11, 9))
}
/** La tapa o, sin dibujo, su canto */
const cap = ({ w, top, low, wave, gold, seed }) => {
  const r = 288, i = r - w, g = i - gold
  // La sombra, una sola, plana, abajo a la izquierda; la luz, dos pinceladas crema arriba
  return svg(`<g filter="url(#pincel)">${disc(r, INK)}${gold ? disc(i, '#e6ae3c') : ''}${disc(g, top)}
    <clipPath id="c"><circle cx="300" cy="300" r="${g}"/></clipPath>
    <g clip-path="url(#c)">${wave ? `<circle cx="300" cy="300" r="${g}" fill="url(#olas)" opacity=".5"/>` : ''}
      <path fill-rule="evenodd" fill="${low}" d="M0,0H600V600H0zM${318 - g},274a${g},${g} 0 1 0 ${2 * g},0a${g},${g} 0 1 0 ${-2 * g},0"/></g>
    ${wave !== undefined ? `<g fill="none" stroke="#fff6e6" stroke-linecap="round" stroke-width="${gold ? 17 : 26}"><path d="M${300 + g * .2},${300 - g * .84}a${g * .86},${g * .86} 0 0 1 ${g * .38},${g * .27}"/><path d="M${300 + g * .7},${300 - g * .47}l6,10"/></g>` : ''}
    ${grain(disc(g, '#000'))}</g>`, defs(wave || '#000', seed, 9).replaceAll('FILL', top))
}
/** La tortuga, como los iconos: caparazón de olas con filete dorado y su carita */
const turtle = svg(`<g filter="url(#pincel)" stroke-linejoin="round" stroke-linecap="round">
  <g fill="${INK}" stroke="${INK}" stroke-width="58"><path d="M70,420q-30,10 -40,34q50,6 90,-24z"/><path d="M150,420h80v70h-80zM330,420h80v70h-80z"/><path d="M90,420a180,190 0 0 1 360,0z"/><circle cx="490" cy="300" r="76"/><path d="M420,420q70,0 80,-80"/></g>
  <g fill="#b9c46a"><path d="M70,420q-30,10 -40,34q50,6 90,-24z"/><rect x="150" y="410" width="80" height="84" rx="26"/><rect x="330" y="410" width="80" height="84" rx="26"/><path d="M400,424q100,6 124,-90l-70,-20z"/><circle cx="490" cy="300" r="76"/></g>
  <path d="M90,420a180,190 0 0 1 360,0z" fill="#6f8a2c" stroke="#e6ae3c" stroke-width="20"/>
  <path d="M106,412a164,172 0 0 1 328,0z" fill="url(#olas)"/>
  ${grain('<path d="M90,420a180,190 0 0 1 360,0z"/><circle cx="490" cy="300" r="76"/>')}
  <g fill="${INK}"><circle cx="474" cy="290" r="13"/><circle cx="530" cy="290" r="13"/></g><path d="M488,314q14,16 28,0" fill="none" stroke="${INK}" stroke-width="9"/>
  <g fill="#ee8f8a"><circle cx="452" cy="318" r="15"/><circle cx="546" cy="318" r="13"/></g></g>`, defs('#a3b95a', 3, 8).replaceAll('FILL', '#6f8a2c'))

const art = {
  'escuchar-base': base({ w: 11, hole: 243, lip: 26 }),
  'escuchar-tapa': cap({ w: 12, top: '#b9dfe8', low: '#93c4d3', wave: '#9fd0dc', gold: 9, seed: 5 }),
  'escuchar-canto': cap({ w: 12, top: '#4f8ba3', low: '#4f8ba3', gold: 0, seed: 5 }),
  'lento-base': base({ w: 24, hole: 232, lip: 44 }),
  'lento-tapa': cap({ w: 27, top: '#f6e8c8', low: '#e3cd9d', wave: '', gold: 0, seed: 8 }),
  'lento-canto': cap({ w: 27, top: '#b98f4e', low: '#b98f4e', gold: 0, seed: 8 }),
  tortuga: turtle,
}
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 600, height: 600 } })
for (const [name, x] of Object.entries(art)) {
  await p.setContent(`<style>body{margin:0;background:none}svg{display:block}</style>${x}`)
  await p.screenshot({ path: `${process.argv[2]}/${name}.png`, omitBackground: true })
}
await b.close()
