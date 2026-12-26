// Imagen de la vista previa al compartir un enlace (WhatsApp y demás): public/iconos/compartir.jpg, 1200 x 630 y menos de 300 KB.
// Uso, desde fuente/: node scripts/imagen_compartir.cjs (necesita playwright)
const { chromium } = require('playwright'), fs = require('fs')
const b64 = (f) => fs.readFileSync('public/' + f).toString('base64')
const html = `<style>
@font-face { font-family: Fredoka; src: url(data:font/woff2;base64,${b64('fonts/fredoka.woff2')}); font-weight: 300 700; }
body { margin: 0; width: 1200px; height: 630px; background: #e3d7bf; display: flex; align-items: center; justify-content: center; gap: 56px; font-family: Fredoka; color: #463226; }
.cat { position: relative; isolation: isolate; }
.cat::before { content: ''; position: absolute; z-index: -1; left: 50%; top: 50%; width: 470px; height: 470px; translate: -50% -50%; border-radius: 50%; background: #f2a3a5; }
.cat img { display: block; height: 540px; }
h1 { margin: 0; font-size: 104px; line-height: 1.02; font-weight: 700; }
h1 b { color: #e86c4a; font-weight: 700; }
</style><div class="cat"><img src="data:image/webp;base64,${b64('covers/gato-pulgar.webp')}"></div><h1>Aprende<br>japonés<br>con <b>Nekongo</b></h1>`
;(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } })
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300)
  await p.screenshot({ path: 'public/iconos/compartir.jpg', type: 'jpeg', quality: 86 }); await b.close()
  console.log(Math.round(fs.statSync('public/iconos/compartir.jpg').size / 1024), 'KB')
})()
