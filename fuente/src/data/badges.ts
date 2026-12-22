/**
 * Badges de cada mes: 31 dibujos con el mismo personaje, del más sencillo al más espectacular, en public/badges/<id>/01.webp … 31.webp.
 * Para añadir un mes: prepara su personaje, sus fondos y su paleta y móntalo con scripts/componer_badges.py, añade aquí su entrada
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
    theme: 'Carpas',
    names: [
      '稚魚{ちぎょ}|Alevín', '小{ちい}さい コイ|Carpa pequeña', '灰色{はいいろ}の コイ|Carpa gris', '静{しず}かな 水{みず}|Aguas tranquilas',
      '小{ちい}さい 泡{あわ}|Burbujas', '川{かわ}の 石{いし}|Piedras del río', '水草{みずくさ}|Una planta acuática', '黄色{きいろ}い コイ|Carpa amarilla',
      '砂{すな}の 上{うえ}|Sobre la arena', 'ハスの 葉{は}|Hoja de loto', '二枚{にまい}の 葉{は}|Dos hojas de loto', 'ハスの つぼみ|Capullo de loto',
      'ハスの 花{はな}|Flor de loto', '日{ひ}の 光{ひかり}|Rayos de sol', '緑{みどり}の 岩{いわ}|Rocas con musgo', '深{ふか}い 池{いけ}|Estanque profundo',
      '赤{あか}い コイ|Carpa roja', '青{あお}い コイ|Carpa azul', 'サンゴの 庭{にわ}|Jardín de coral', '黒{くろ}い コイ|Carpa negra',
      '石{いし}の 灯籠{とうろう}|Farol de piedra', '雪{ゆき}の 松{まつ}|Pino nevado', '赤{あか}い 橋{はし}|Puente rojo', '雪{ゆき}の 夜{よる}|Noche de nieve',
      '白{しろ}い 波{なみ}|Olas blancas', '大{おお}きい 波{なみ}|Grandes olas', '富士山{ふじさん}|Monte Fuji', '冬{ふゆ}の 椿{つばき}|Camelias de invierno',
      '赤{あか}い 太陽{たいよう}|Sol rojo', '金色{きんいろ}の コイ|Carpa dorada', '虹色{にじいろ}の コイ|Carpa arcoíris',
    ],
  },
]
