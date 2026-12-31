/**
 * Regalo retirado: un código personal, escrito como nombre del perfil, daba las doce leyendas de una vez. Ya no da nada: las leyendas se ganan con la racha de cada año.
 * El código no está aquí, solo su huella SHA-256, en minúsculas y sin espacios ni guiones: se sigue reconociendo para que nunca salga como nombre.
 */
const OLD_CODES = ['4bb0f38ea59e0e0c1d2b18ac37012b715d649663061a353528e0d41a8426f28a']

export async function isGiftCode(text: string): Promise<boolean> {
  if (!crypto.subtle) return false
  const code = text.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g, '')
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)))
  return OLD_CODES.includes([...hash].map((b) => b.toString(16).padStart(2, '0')).join(''))
}
