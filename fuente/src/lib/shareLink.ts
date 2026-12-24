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
