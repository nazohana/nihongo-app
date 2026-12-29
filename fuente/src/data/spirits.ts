/**
 * Espíritus: quien acompaña en la foto de perfil. Unos son kamis (divinos) y otros yokais (traviesos). Comen lo mismo (FOODS, en data/shop.ts).
 * Con dibujos propios (`art`): public/spirits/<art>/ una cara por cada ánimo (MOODS) y, si se invoca con la piedra, cuerpo (sin fondo); los crea scripts/espiritus.py. Los demás siguen con su dibujo de siempre hasta que se dibujen.
 */
export type SpiritKind = 'kami' | 'yokai'
/** Cómo puede estar, de peor a mejor, y cómo se dice. Cuándo le toca cada uno está en moodOf (lib/spirits.ts); lo que cuenta en su carta, en spiritVoices.ts */
export const MOODS = {
  desmayado: 'desmayado de hambre', enfermo: 'enfermo de hambre', triste: 'hambriento y triste', hambre: 'con hambre', tocado: 'magullado por un examen',
  receloso: 'receloso', contento: 'contento', feliz: 'muy contento', flipando: 'entusiasmado con tu racha',
}
export type Mood = keyof typeof MOODS

/** Los que tienen dibujos propios. Al añadir uno, ponlo también en SPIRITS de public/sw.js */
export const SPIRIT_ARTS = [
  'neko', 'carpa', 'daruma', 'kasa', 'tambor', 'taza', 'abanico',
  'sandalia', 'kotatsu', 'piedra', 'peonza', 'kokeshi', 'espejo',
  'pincel', 'cojin', 'pergamino', 'abaco', 'bento', 'temari', 'campanilla', 'kendama', 'furoshiki',
  'tetera', 'zorro', 'farolillo', 'armadura', 'mortero',
] as const
export type SpiritArt = (typeof SPIRIT_ARTS)[number]
/** «Contento», la cara que más se ve, tiene tres dibujos (contento-1 a 3) que se turnan: cada día uno, y no el mismo para todos */
export const CONTENTO = 3
export function moodImg(art: SpiritArt, mood: Mood = 'contento') {
  if (mood !== 'contento') return `./spirits/${art}/${mood}.webp`
  const now = new Date(), day = Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000)
  return `./spirits/${art}/contento-${((day + SPIRIT_ARTS.indexOf(art)) % CONTENTO) + 1}.webp`
}
export const bodyImg = (art: SpiritArt) => `./spirits/${art}/cuerpo.webp`

/** Los de la tienda y del camino de niveles que son yokais; el resto son kamis */
export const YOKAI = new Set(['kappa', 'onigiri', 'taiyaki', 'peonza', 'cojin', 'bento', 'kendama', 'furoshiki', 'tanuki', 'maneki', 'samurai'])
/** Los de la tienda y del camino de niveles que ya tienen dibujos propios */
export const AVATAR_ART: Record<string, SpiritArt | undefined> = {
  onigiri: 'sandalia', kappa: 'kasa', taiyaki: 'kotatsu', piedra: 'piedra', peonza: 'peonza', kokeshi: 'kokeshi', espejo: 'espejo',
  pincel: 'pincel', cojin: 'cojin', pergamino: 'pergamino', abaco: 'abaco', bento: 'bento', temari: 'temari', campanilla: 'campanilla', kendama: 'kendama', furoshiki: 'furoshiki',
  tanuki: 'tetera', kitsune: 'zorro', maneki: 'farolillo', samurai: 'armadura', usagi: 'mortero',
}

/**
 * La piedra que guarda al espíritu de una semana. No dice quién es: solo se puede entrever si es kami (entera, clara y cuidada) o yokai (rota, gastada y con musgo).
 * Con dos dibujos (public/spirits/piedras) salen muchas distintas: del revés, más ancha o más alta y de otro color.
 */
export interface StoneLook { base: SpiritKind; flip?: true; /** Ancho y alto, de 0,8 a 1 */ w?: number; h?: number; /** Filtro de CSS que cambia el color */ tone?: string }
