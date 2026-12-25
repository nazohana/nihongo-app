/** Dirección pública de la app */
export const APP_URL = 'https://nazohana.github.io/nihongo-app/'

export const canShareLink = () => !!navigator.share

export async function copyLink(what = APP_URL): Promise<'copied' | 'failed'> {
  try { await navigator.clipboard.writeText(what); return 'copied' } catch { return 'failed' }
}

/** Menú de compartir del dispositivo o, si no lo hay, copia el enlace. Con url vacía, solo el texto. Debe llamarse justo al tocar el botón. */
export async function shareLink({ text, url = APP_URL }: { text: string; url?: string }): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  if (canShareLink()) {
    try { await navigator.share({ title: 'Nekongo', text, ...(url && { url }) }); return 'shared' } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled'
    }
  }
  return copyLink(url || text)
}

const known = new Set<string>()
let queue = Promise.resolve()
/**
 * Android: el menú de compartir enseña el icono que Chrome tiene guardado para esa dirección exacta y, si no tiene ninguno, el de otra web
 * del mismo dominio (nazohana.github.io). Chrome lo guarda si la dirección está puesta un momento con la app abierta: se pone y se quita, sin recargar.
 */
export function learnIcon(url = APP_URL) {
  if (!/Android/.test(navigator.userAgent) || !url.startsWith(location.origin + '/') || known.has(url)) return
  known.add(url)
  queue = queue.then(async () => {
    const page = location.href
    // Con una invitación o un acceso a medias en la dirección, no se toca
    if (page === url || location.search || location.hash) return
    const back = () => { if (location.href === url) history.replaceState(history.state, '', page) }
    history.replaceState(history.state, '', url)
    // Si justo entonces se abre otra pantalla, al volver de ella la dirección seguiría cambiada
    addEventListener('popstate', back)
    await new Promise((r) => setTimeout(r, 2000))
    back()
  })
}
