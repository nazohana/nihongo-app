/** Lo último que se ha buscado o tocado en el buscador de Temas, para ordenar sus chips. Se queda en el dispositivo. */

/** Para empezar, y cuando no sale nada */
export const IDEAS = ['La hora', 'Comida', 'Familia', 'Números', 'Partículas', 'Verbos', 'Viajar', 'Kanji']

const KEY = 'nihongo-busquedas'
/** El chip de lo guardado. No se confunde con quien escribe «favoritos» */
export const FAVS = '*favoritos'
/** Cuántas búsquedas propias salen y cuántos chips hay como mucho */
const OWN = 5, CHIPS = 11

type Recent = { q: string; at: number }
const same = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u0302\u0308]/g, '')
function recent(): Recent[] {
  try { const x = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(x) ? x : [] } catch { return [] }
}
export function rememberSearch(q: string) {
  const text = IDEAS.find((x) => same(x) === same(q)) ?? q.trim()
  if (!text) return
  // Los sugeridos y Favoritos no quitan sitio a las búsquedas propias
  const all = [{ q: text, at: Date.now() }, ...recent().filter((x) => same(x.q) !== same(text))], own = all.filter((x) => isOwn(x.q)).slice(0, OWN)
  try { localStorage.setItem(KEY, JSON.stringify(all.filter((x) => !isOwn(x.q) || own.includes(x)))) } catch { /* sin sitio: solo se pierde el orden */ }
}
export const forgetSearches = () => localStorage.removeItem(KEY)
export const isOwn = (q: string) => q !== FAVS && !IDEAS.includes(q)

/** Los chips: primero lo último usado; detrás, Favoritos y los sugeridos que aún no se han tocado */
export function searchChips(favs: boolean): string[] {
  const used = recent().map((x) => x.q), all = [...new Set([...used, FAVS, ...IDEAS])].filter((q) => q !== FAVS || favs), out = all.slice(0, CHIPS)
  // Favoritos no se queda fuera
  if (favs && !out.includes(FAVS)) out[CHIPS - 1] = FAVS
  return out
}
