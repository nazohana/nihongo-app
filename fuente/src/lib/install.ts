/** Navegadores de los que se explica cómo instalar la app (components/Install.tsx) */
export type Browser = 'safari' | 'chrome-ios' | 'chrome-android'

export const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/** El navegador de ahora o, en un ordenador, null. El iPad se hace pasar por un Mac, y Chrome en iPhone y iPad se identifica como CriOS. */
export function browserNow(): Browser | null {
  if (isIos()) return /CriOS/.test(navigator.userAgent) ? 'chrome-ios' : 'safari'
  return /Android/.test(navigator.userAgent) ? 'chrome-android' : null
}

/** Abierta desde su icono, no en el navegador */
export const isInstalled = () => !!(navigator as { standalone?: boolean }).standalone || matchMedia('(display-mode: standalone)').matches

/** iPhone o iPad en el navegador: la app instalada empieza vacía, así que lo que se gane aquí no llega a ella. */
export const mustInstall = () => isIos() && !isInstalled()
