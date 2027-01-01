import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** La versión, como se llama en sw.js */
const VERSION = /const CACHE = '(.+)'/.exec(readFileSync('public/sw.js', 'utf8'))![1]

/** Escribe en sw.js la huella de cada archivo que guarda: con ellas, al actualizar solo se baja lo que ha cambiado. Para si falta alguno. Aparte, la versión, para saber sin bajar nada más si hay otra (src/lib/updates.ts). */
const swHashes = (): Plugin => ({
  name: 'sw-hashes',
  apply: 'build',
  closeBundle() {
    const sw = readFileSync('dist/sw.js', 'utf8'), mark = 'const HASHES = {}'
    if (!sw.includes(mark)) throw new Error('No está HASHES en sw.js')
    const files: string[] = new Function(`${sw.split("self.addEventListener('install'")[0]}; return [...FILES, ...SIDES]`)()
    const hashes = files.map((f) => [f, createHash('sha256').update(readFileSync(`dist/${f === './' ? 'index.html' : f}`)).digest('hex').slice(0, 16)])
    writeFileSync('dist/sw.js', sw.replace(mark, () => `const HASHES = ${JSON.stringify(Object.fromEntries(hashes))}`))
    writeFileSync('dist/version.txt', VERSION)
  },
})

/** La página se lee de arriba abajo y el código pesa casi 3 MB: va al final, detrás de la portada, para que el avatar se vea mientras llega. */
const splashFirst = (): Plugin => ({
  name: 'splash-first',
  apply: 'build',
  enforce: 'post',
  // Detrás de viteSingleFile, que también es «post»
  generateBundle: { order: 'post', handler(_, bundle) {
    const page = bundle['index.html']
    if (page?.type !== 'asset') throw new Error('No está index.html')
    let html = String(page.source)
    const take = (open: string, close: string) => {
      const from = html.indexOf(open), to = html.indexOf(close, from) + close.length
      if (from < 0 || to < close.length) throw new Error(`No está ${open} en index.html`)
      const part = html.slice(from, to)
      html = html.slice(0, from) + html.slice(to)
      return part
    }
    const js = take('<script type="module"', '</script>'), css = take('<style rel="stylesheet"', '</style>')
    const root = '<div id="root"></div>', at = html.indexOf(root)
    if (at < 0) throw new Error('No está #root en index.html')
    page.source = `${html.slice(0, at)}${css}\n${root}\n${js}${html.slice(at + root.length)}`
  } },
})

export default defineConfig({
  base: './',
  define: { __VERSION__: JSON.stringify(VERSION) },
  plugins: [react(), viteSingleFile(), splashFirst(), swHashes()],
})
