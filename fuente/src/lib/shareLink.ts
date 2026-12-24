/** Dirección pública de la app */
export const APP_URL = 'https://nazohana.github.io/nihongo-app/'

/** Menú de compartir del dispositivo o, si no lo hay, copia al portapapeles. Con url vacía va solo el texto. Debe llamarse justo al tocar el botón. */
export async function shareLink({ text, url = APP_URL }: { text: string; url?: string }): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  if (navigator.share) {
    try { await navigator.share(url ? { text, url } : { text }); return 'shared' } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled'
    }
  }
  try { await navigator.clipboard.writeText([text, url].filter(Boolean).join(' ')); return 'copied' } catch { return 'failed' }
}
