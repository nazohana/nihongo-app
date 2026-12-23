import { addGift } from './store'

/**
 * Regalos que se activan escribiendo un código como nombre del perfil. El código es personal y no está aquí:
 * solo su huella SHA-256, en minúsculas y sin espacios ni guiones. No cambian los días de estudio ni la racha.
 */
export const LEGENDS_GIFT = 'leyendas'
const GIFTS: Record<string, string> = {
  '4bb0f38ea59e0e0c1d2b18ac37012b715d649663061a353528e0d41a8426f28a': LEGENDS_GIFT,
}

/** Activa el regalo si el texto es un código. */
export async function redeem(text: string): Promise<boolean> {
  if (!crypto.subtle) return false
  const code = text.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g, '')
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)))
  const gift = GIFTS[[...hash].map((b) => b.toString(16).padStart(2, '0')).join('')]
  if (gift) addGift(gift)
  return !!gift
}
