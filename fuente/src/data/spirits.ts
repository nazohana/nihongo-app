/**
 * Espíritus: quien acompaña en la foto de perfil. Unos son kamis (divinos) y otros yokais (traviesos). Comen lo mismo (FOODS, en data/shop.ts).
 * Con dibujos propios (`art`): public/spirits/<art>/ dos dibujos por cada ánimo (MOODS), uno suelto y otro con fondo (scripts/espiritus_sueltos.py), y cuerpo (entero y sin fondo), para cuando se consigue; el cuerpo lo crea scripts/espiritus.py. Los demás siguen con su dibujo de siempre hasta que se dibujen.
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
/** El fondo de su círculo: el mismo en todos sus ánimos */
export const SPIRIT_BG: Record<SpiritArt, string> = {
  neko: '#c4604c', carpa: '#628f94', daruma: '#88a694', kasa: '#ceaa68', tambor: '#cfa54b', taza: '#7e9e92', abanico: '#709192',
  sandalia: '#c57963', kotatsu: '#709192', piedra: '#d29588', peonza: '#cfa54b', kokeshi: '#7e9e92', espejo: '#d3b177',
  pincel: '#d3b177', cojin: '#7e9e92', pergamino: '#709192', abaco: '#7e9e92', bento: '#d29588', temari: '#709192', campanilla: '#cfa54b', kendama: '#628f94', furoshiki: '#c57963',
  tetera: '#b2a470', zorro: '#bf6951', farolillo: '#547981', armadura: '#d29588', mortero: '#709192',
}
/** Lo que se ve de un ánimo dentro del círculo, cuadrado y con su fondo: para avisos, premios y demás sitios sin marco */
export const moodImg = (art: SpiritArt, mood: Mood = 'contento') => `./spirits/${art}/${mood}.webp`
/** El mismo ánimo sin fondo y entero, con lo que se sale del círculo (components/Face.tsx) */
export const looseImg = (art: SpiritArt, mood: Mood = 'contento') => `./spirits/${art}/suelto/${mood}.webp`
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
