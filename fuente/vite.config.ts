import { existsSync, globSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Cada dibujo que se puede poner de foto necesita su icono de la app
const missing = ['leyenda.webp', ...globSync(['20*/*.webp', 'platino/*.webp'], { cwd: 'public/badges' })]
  .map((f) => f.replace(/[\\/]/g, '-').replace('.webp', '')).filter((n) => !existsSync(`public/iconos/${n}.png`))
if (missing.length) throw new Error(`Faltan iconos de la app (${missing.join(', ')}). Ejecuta: python3 scripts/iconos_app.py`)

export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
})
