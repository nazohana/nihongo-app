/**
 * Badges de cada semana: un personaje y 8 dibujos en public/badges/<lunes>/1.webp … 8.webp (los 7 días y el diamante).
 * Para añadir una semana: prepara su carpeta y móntala con scripts/componer_badges.py, añade aquí su entrada
 * y pon su id en BADGE_WEEKS de public/sw.js. El platino del mes junta los personajes de las semanas que empiezan en él.
 * El fuego está reservado para el badge de leyenda: ninguna semana ni ningún mes puede usarlo.
 */
export interface BadgeWeek {
  /** Lunes de la semana, AAAA-MM-DD */
  id: string
  /** japonés con furigana | español */
  theme: string
  /** Por qué este personaje; sale en la presentación de la semana */
  promo: string
  /** japonés con furigana | español; los 7 días y el diamante */
  names: string[]
}

export const BADGE_WEEKS: BadgeWeek[] = [
  {
    id: '2026-12-21',
    theme: 'コイ|La carpa',
    promo: 'En Japón la carpa es símbolo de constancia: nada contra la corriente y, según la leyenda, la que remonta la cascada se convierte en dragón. ¡Esta semana te toca remontar a ti!',
    names: [
      '川{かわ}の 石{いし}|Piedras del río', '水草{みずくさ}|Una planta acuática', 'ハスの つぼみ|Capullo de loto', 'ハスの 花{はな}|Flor de loto',
      '青{あお}い コイ|Carpa azul', 'サンゴの 庭{にわ}|Jardín de coral', '白{しろ}い 波{なみ}|Olas blancas', '虹色{にじいろ}の コイ|Carpa arcoíris',
    ],
  },
  {
    id: '2026-12-28',
    theme: 'だるま|El daruma',
    promo: 'El daruma es el amuleto japonés de los propósitos: por mucho que lo empujes, siempre vuelve a ponerse en pie. No hay mejor compañía para empezar el año. ¡Elige tu meta y a por ella!',
    names: [
      '雪{ゆき}の 朝{あさ}|Mañana de nieve', '竹{たけ}の 庭{にわ}|Jardín de bambú', '門松{かどまつ}|Adornos de Año Nuevo', '梅{うめ}の 花{はな}|Flores de ciruelo',
      '提灯{ちょうちん}の 夜{よる}|Noche de farolillos', '赤{あか}い 鳥居{とりい}|Torii rojo', '初日{はつひ}の 出{で}|Primer amanecer del año', '七転{ななころ}び 八起{やお}き|Cae siete veces, levántate ocho',
    ],
  },
]

/** Platino de cada mes: public/badges/platino/<id>.webp. Añade también el id en BADGE_MONTHS de public/sw.js. */
export const BADGE_MONTHS: { id: string; name: string }[] = [
  { id: '2026-12', name: '満月{まんげつ}の 夜{よる}|Noche de luna llena' },
]

export const LEGEND_NAME = '伝説{でんせつ}の 炎{ほのお}|La llama legendaria'

/** Primeros badges, de cuando se ganaban por mes (hasta LEGACY_END): public/badges/2026-12/01.webp … 07.webp */
export const LEGACY_MONTH = '2026-12'
export const LEGACY_END = '2026-12-23'
export const LEGACY_NAMES = [
  '稚魚{ちぎょ}|Alevín', '小{ちい}さい コイ|Carpa pequeña', '灰色{はいいろ}の コイ|Carpa gris', '静{しず}かな 水{みず}|Aguas tranquilas',
  '小{ちい}さい 泡{あわ}|Burbujas', '川{かわ}の 石{いし}|Piedras del río', '水草{みずくさ}|Una planta acuática',
]
