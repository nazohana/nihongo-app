/**
 * Espíritus: quien acompaña en la foto de perfil. Unos son kamis (divinos) y otros yokais (traviesos); de eso depende lo que comen (FOODS, en data/shop.ts).
 * Con dibujos propios (`art`): public/spirits/<art>/ cuerpo (sin fondo), triste, contento y feliz, que crea scripts/espiritus.py. Los demás siguen con su dibujo de siempre hasta que se dibujen.
 */
export type SpiritKind = 'kami' | 'yokai'
/** Hambriento y triste, contento y muy contento */
export type Mood = 'triste' | 'contento' | 'feliz'

/** Los que tienen dibujos propios. Al añadir uno, ponlo también en SPIRITS de public/sw.js */
export const SPIRIT_ARTS = ['kasa', 'daruma'] as const
export type SpiritArt = (typeof SPIRIT_ARTS)[number]
export const moodImg = (art: SpiritArt, mood: Mood = 'contento') => `./spirits/${art}/${mood}.webp`
export const bodyImg = (art: SpiritArt) => `./spirits/${art}/cuerpo.webp`

/** Los de la tienda y del camino de niveles que son yokais; el resto son kamis */
export const YOKAI = new Set(['kappa', 'onigiri', 'taiyaki', 'peonza', 'cojin', 'bento', 'kendama', 'furoshiki', 'tanuki', 'maneki', 'samurai'])
/** Los de la tienda y del camino de niveles que ya tienen dibujos propios */
export const AVATAR_ART: Record<string, SpiritArt | undefined> = { kappa: 'kasa' }

/**
 * La piedra que guarda al espíritu de una semana. No dice quién es: solo se puede entrever si es kami (entera, clara y cuidada) o yokai (rota, gastada y con musgo).
 * Con dos dibujos (public/spirits/piedras) salen muchas distintas: del revés, más ancha o más alta y de otro color.
 */
export interface StoneLook { base: SpiritKind; flip?: true; /** Ancho y alto, de 0,8 a 1 */ w?: number; h?: number; /** Filtro de CSS que cambia el color */ tone?: string }
