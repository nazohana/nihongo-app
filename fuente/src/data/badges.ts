/**
 * Badges de cada mes: 31 dibujos, del más sencillo al más espectacular, en public/badges/<id>/01.webp … 31.webp.
 * Para añadir un mes: genera sus láminas, recórtalas con scripts/cut_badges.py, añade aquí su entrada
 * y pon su id en BADGE_MONTHS de public/sw.js.
 */
export interface BadgeMonth {
  /** AAAA-MM */
  id: string
  theme: string
  /** japonés con furigana | español; uno por badge */
  names: string[]
}

export const BADGE_MONTHS: BadgeMonth[] = [
  {
    id: '2026-12',
    theme: 'Peces',
    names: [
      '稚魚{ちぎょ}|Alevín', 'メダカ|Medaka', 'イワシ|Sardina', 'ドジョウ|Locha', 'アユ|Ayu',
      'カワハギ|Pez lija', 'タイ|Besugo japonés', 'フグ|Pez globo', '二匹{にひき}の メダカ|Dos medakas', '金魚{きんぎょ}|Pez dorado',
      '二匹{にひき}の 金魚{きんぎょ}|Dos peces dorados', '三匹{さんびき}の イワシ|Tres sardinas', 'クマノミ|Pez payaso', 'コイ|Carpa koi', '三匹{さんびき}の 金魚{きんぎょ}|Tres peces dorados',
      'イカ|Calamar', '赤{あか}い タイ|Besugo rojo', '二匹{にひき}の コイ|Dos carpas', '二匹{にひき}の クマノミ|Dos peces payaso', '大{おお}きい フグ|Gran pez globo',
      'サンゴの 海{うみ}|Mar de coral', '橋{はし}の 下{した}の コイ|Carpas bajo el puente', '波{なみ}と タイ|Besugo entre las olas', '雪{ゆき}の 池{いけ}|Estanque nevado', 'マグロ|Atún',
      '金魚{きんぎょ}と 椿{つばき}|Peces dorados y camelias', '雪{ゆき}と コイ|Carpa en la nieve', '七匹{ななひき}の コイ|Siete carpas', '富士山{ふじさん}と タイ|Besugo y monte Fuji', '滝{たき}を のぼる コイ|Carpa que sube la cascada',
      '竜{りゅう}に なる コイ|La carpa que se vuelve dragón',
    ],
  },
]
