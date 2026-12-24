import { createHash } from 'node:crypto'
import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Cada dibujo que se puede poner de foto necesita su icono de la app
const missing = globSync(['20*/*.webp', 'leyenda/*.webp', 'platino/*.webp'], { cwd: 'public/badges' })
  .filter((f) => !/(omamori|puzzle)\.webp$/.test(f)).concat(globSync('*.webp', { cwd: 'public/avatar' }))
  .map((f) => f.replace(/[\\/]/g, '-').replace('.webp', '')).filter((n) => !existsSync(`public/iconos/${n}.png`))
if (missing.length) throw new Error(`Faltan iconos de la app (${missing.join(', ')}). Ejecuta: python3 scripts/iconos_app.py`)

/** Escribe en sw.js la huella de cada archivo que guarda: con ellas, al actualizar solo se baja lo que ha cambiado. Para si falta alguno. */
const swHashes = (): Plugin => ({
  name: 'sw-hashes',
  apply: 'build',
  closeBundle() {
    const sw = readFileSync('dist/sw.js', 'utf8'), mark = 'const HASHES = {}'
    if (!sw.includes(mark)) throw new Error('No está HASHES en sw.js')
    const files: string[] = new Function(`${sw.split("self.addEventListener('install'")[0]}; return FILES`)()
    const hashes = files.map((f) => [f, createHash('sha256').update(readFileSync(`dist/${f === './' ? 'index.html' : f}`)).digest('hex').slice(0, 16)])
    writeFileSync('dist/sw.js', sw.replace(mark, () => `const HASHES = ${JSON.stringify(Object.fromEntries(hashes))}`))
  },
})

export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile(), swHashes()],
})
