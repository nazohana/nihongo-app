/**
 * Badge de cada semana: un dibujo, public/badges/<lunes>/8.webp, que se consigue completando su puzzle de 5 piezas (puzzle.webp, el mismo dibujo más grande).
 * Para añadir una semana: prepara su carpeta y móntala con «scripts/componer_badges.py puzzle», añade aquí su entrada
 * y pon su id en BADGE_WEEKS de public/sw.js. Después, scripts/iconos_app.py crea su icono de la app.
 * El fuego está reservado para el badge de leyenda: ninguna semana puede usarlo.
 */
export interface BadgeWeek {
  /** Lunes de la semana, AAAA-MM-DD */
  id: string
  /** japonés con furigana | español */
  theme: string
  /** Por qué este personaje; sale en la presentación de la semana */
  promo: string
  /** japonés con furigana | español. El badge es el 8; los otros siete, solo de las dos primeras semanas, eran los de cada día. */
  names: Record<number, string>
}

export const BADGE_WEEKS: BadgeWeek[] = [
  {
    id: '2026-12-21',
    theme: 'コイ|La carpa',
    promo: 'En Japón la carpa es símbolo de constancia: nada contra la corriente y, según la leyenda, la que remonta la cascada se convierte en dragón. ¡Esta semana te toca remontar a ti!',
    names: {
      1: '川{かわ}の 石{いし}|Piedras del río', 2: '水草{みずくさ}|Una planta acuática', 3: 'ハスの つぼみ|Capullo de loto', 4: 'ハスの 花{はな}|Flor de loto',
      5: '青{あお}い コイ|Carpa azul', 6: 'サンゴの 庭{にわ}|Jardín de coral', 7: '白{しろ}い 波{なみ}|Olas blancas', 8: '虹色{にじいろ}の コイ|Carpa arcoíris',
    },
  },
  {
    id: '2026-12-28',
    theme: 'だるま|El daruma',
    promo: 'El daruma es el amuleto japonés de los propósitos: por mucho que lo empujes, siempre vuelve a ponerse en pie. No hay mejor compañía para empezar el año. ¡Elige tu meta y a por ella!',
    names: {
      1: '雪{ゆき}の 朝{あさ}|Mañana de nieve', 2: '竹{たけ}の 庭{にわ}|Jardín de bambú', 3: '門松{かどまつ}|Adornos de Año Nuevo', 4: '梅{うめ}の 花{はな}|Flores de ciruelo',
      5: '提灯{ちょうちん}の 夜{よる}|Noche de farolillos', 6: '赤{あか}い 鳥居{とりい}|Torii rojo', 7: '初日{はつひ}の 出{で}|Primer amanecer del año', 8: '七転{ななころ}び 八起{やお}き|Cae siete veces, levántate ocho',
    },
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
