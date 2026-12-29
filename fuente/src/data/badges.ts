import type { SpiritArt, SpiritKind, StoneLook } from './spirits'
import type { StoneKanji } from './stoneKanji'

/**
 * Espíritu de cada semana (en el código, badge): se consigue juntando las 4 piezas de la piedra que lo guarda (components/Stone.tsx).
 * Para añadir una semana: dibuja su espíritu y recórtalo con «scripts/espiritus.py» (caras y cuerpos), ponlo en SPIRIT_ARTS (data/spirits.ts) y en SPIRITS de public/sw.js,
 * y añade aquí su entrada. Las dos primeras semanas son anteriores y tienen además su dibujo en public/badges/<lunes>/.
 * El fuego está reservado para el badge de leyenda: ninguna semana puede usarlo.
 */
export interface BadgeWeek {
  /** Lunes de la semana, AAAA-MM-DD */
  id: string
  /** japonés con furigana | español */
  theme: string
  /** Quién es; sale al invocarlo */
  promo: string
  kind: SpiritKind
  /** Sus dibujos propios; sin ellos, public/badges/<lunes>/8.webp */
  art?: SpiritArt
  stone: StoneLook
  /** Al completar la piedra se enciende en ella un kanji suyo (scripts/kanji_piedra.py) con luz de su color. Antes no se ve, porque descubriría quién es */
  glow: { kanji: StoneKanji; color: string }
  /** Tiene omamoris con su dibujo (public/badges/<lunes>/omamori-*.webp) */
  omamori?: true
  /** japonés con furigana | español. El badge es el 8; los otros siete, solo de las dos primeras semanas, eran los de cada día. */
  names: Record<number, string>
  /** Nombre corto para la etiqueta de Perfil, si el suyo, hasta la coma, es largo */
  short?: string
}

export const BADGE_WEEKS: BadgeWeek[] = [
  {
    id: '2026-12-21',
    theme: 'コイ|La carpa',
    promo: 'En Japón la carpa es símbolo de constancia: nada contra la corriente y, según la leyenda, la que remonta la cascada se convierte en dragón.',
    kind: 'kami', art: 'carpa', stone: { base: 'kami', flip: true, tone: 'hue-rotate(150deg) saturate(.7)' }, glow: { kanji: '鯉', color: '#2fd0b5' }, omamori: true,
    short: 'Kami de la carpa',
    names: {
      1: '川{かわ}の 石{いし}|Piedras del río', 2: '水草{みずくさ}|Una planta acuática', 3: 'ハスの つぼみ|Capullo de loto', 4: 'ハスの 花{はな}|Flor de loto',
      5: '青{あお}い コイ|Carpa azul', 6: 'サンゴの 庭{にわ}|Jardín de coral', 7: '白{しろ}い 波{なみ}|Olas blancas', 8: '滝{たき}を 登{のぼ}る コイ|Carpa que remonta la cascada',
    },
  },
  {
    id: '2026-12-28',
    theme: 'だるま|Daruma',
    promo: 'El daruma es el amuleto japonés de los propósitos: por mucho que lo empujes, siempre vuelve a ponerse en pie. No hay mejor compañía para empezar el año: elige tu meta y a por ella.',
    kind: 'kami', art: 'daruma', stone: { base: 'kami' }, glow: { kanji: '福', color: '#ffb31f' }, omamori: true,
    names: {
      1: '雪{ゆき}の 朝{あさ}|Mañana de nieve', 2: '竹{たけ}の 庭{にわ}|Jardín de bambú', 3: '門松{かどまつ}|Adornos de Año Nuevo', 4: '梅{うめ}の 花{はな}|Flores de ciruelo',
      5: '提灯{ちょうちん}の 夜{よる}|Noche de farolillos', 6: '赤{あか}い 鳥居{とりい}|Torii rojo', 7: '初日{はつひ}の 出{で}|Primer amanecer del año', 8: 'だるま|Daruma, el que siempre se levanta',
    },
  },
  {
    id: '2027-01-04',
    theme: 'かさおばけ|Kasa-obake',
    promo: 'En Japón se cuenta que los objetos que cumplen cien años despiertan. Este viejo paraguas se despertó con un solo ojo, un solo pie y muchas ganas de reír.',
    kind: 'yokai', art: 'kasa', stone: { base: 'yokai' }, glow: { kanji: '傘', color: '#35b4ff' },
    names: { 8: 'かさおばけ|Kasa-obake, el paraguas travieso' },
  },
  {
    id: '2027-01-11',
    theme: '太鼓{たいこ}の 神{かみ}さま|El kami del tambor',
    promo: 'El taiko anima las fiestas de todo Japón y, según la tradición, su voz llega hasta los dioses. Este se despierta con el primer golpe y ya no hay quien lo pare.',
    kind: 'kami', art: 'tambor', stone: { base: 'kami', w: .92, tone: 'hue-rotate(-20deg) saturate(1.2)' }, glow: { kanji: '鼓', color: '#ff7a4d' },
    names: { 8: '太鼓{たいこ}の 神{かみ}さま|Kami del tambor, el que nunca baja el ritmo' },
  },
  {
    id: '2027-01-18',
    theme: '茶{ちゃ}わんの おばけ|El yokai de la taza',
    promo: 'En Japón, lo que se rompe se puede reparar con oro y queda aún más bonito. Esta vieja taza de té lleva su cicatriz con orgullo, y siempre tiene algo que contar.',
    kind: 'yokai', art: 'taza', stone: { base: 'yokai', flip: true, h: .92, tone: 'hue-rotate(35deg) saturate(.8)' }, glow: { kanji: '茶', color: '#8fd14f' },
    names: { 8: '茶{ちゃ}わんの おばけ|Yokai de la taza, la de la cicatriz de oro' },
  },
  {
    id: '2027-01-25',
    theme: '扇子{せんす}の 神{かみ}さま|El kami del abanico',
    promo: 'El abanico se abre hacia fuera, como un futuro que se ensancha: por eso en Japón trae buena suerte. Este baila cada vez que aprendes una palabra.',
    kind: 'kami', art: 'abanico', stone: { base: 'kami', flip: true, h: .94, tone: 'hue-rotate(-45deg) saturate(.9)' }, glow: { kanji: '扇', color: '#ff8fb0' },
    names: { 8: '扇子{せんす}の 神{かみ}さま|Kami del abanico, la que baila con la suerte' },
  },
]

/** Platinos, que ya no se ganan: solo por si alguno sigue de foto. */
export const BADGE_MONTHS: { id: string; name: string }[] = [
  { id: '2026-12', name: '満月{まんげつ}の 夜{よる}|Noche de luna llena' },
]

export const LEGEND_NAME = '伝説{でんせつ}の 炎{ほのお}|La llama legendaria'

/** Zodiaco japonés, desde el año de la rata (2020): marco de la leyenda (public/badges/leyenda/<file>.webp), nombre del año y animales */
export const ZODIAC: { file: string; jp: string; es: string; pair: string }[] = [
  { file: 'rata', jp: '子年{ねどし}', es: 'año de la rata', pair: 'dos ratas' },
  { file: 'buey', jp: '丑年{うしどし}', es: 'año del buey', pair: 'dos bueyes' },
  { file: 'tigre', jp: '寅年{とらどし}', es: 'año del tigre', pair: 'dos tigres' },
  { file: 'conejo', jp: '卯年{うどし}', es: 'año del conejo', pair: 'dos conejos' },
  { file: 'dragon', jp: '辰年{たつどし}', es: 'año del dragón', pair: 'dos dragones' },
  { file: 'serpiente', jp: '巳年{みどし}', es: 'año de la serpiente', pair: 'dos serpientes' },
  { file: 'caballo', jp: '午年{うまどし}', es: 'año del caballo', pair: 'dos caballos' },
  { file: 'oveja', jp: '未年{ひつじどし}', es: 'año de la oveja', pair: 'dos ovejas' },
  { file: 'mono', jp: '申年{さるどし}', es: 'año del mono', pair: 'dos monos' },
  { file: 'gallo', jp: '酉年{とりどし}', es: 'año del gallo', pair: 'dos gallos' },
  { file: 'perro', jp: '戌年{いぬどし}', es: 'año del perro', pair: 'dos perros' },
  { file: 'jabali', jp: '亥年{いどし}', es: 'año del jabalí', pair: 'dos jabalíes' },
]

/** Primeros badges, que ya no se ganan: public/badges/2026-12/01.webp … 07.webp */
export const LEGACY_MONTH = '2026-12'
export const LEGACY_NAMES = [
  '稚魚{ちぎょ}|Alevín', '小{ちい}さい コイ|Carpa pequeña', '灰色{はいいろ}の コイ|Carpa gris', '静{しず}かな 水{みず}|Aguas tranquilas',
  '小{ちい}さい 泡{あわ}|Burbujas', '川{かわ}の 石{いし}|Piedras del río', '水草{みずくさ}|Una planta acuática',
]
