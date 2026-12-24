/** Tienda de perlas: precios y avatares que solo se consiguen en ella. */
export const PRICES = { firstPiece: 200, nextPiece: 400, streak: 500, avatar: 800, x2: 100, song: 200, story: 200, jlpt: 300 }

/**
 * Avatares exclusivos: public/avatar/<id>.webp. Su id de foto es «tienda/<id>»; no cambiarlo, porque la compra se guarda con él.
 * Al añadir uno: ponlo también en AVATARS de public/sw.js y ejecuta scripts/iconos_app.py.
 */
export const SHOP_AVATARS: { id: string; jp: string; es: string }[] = [
  { id: 'onigiri', jp: 'おにぎり 忍者{にんじゃ}', es: 'Onigiri ninja' },
  { id: 'kappa', jp: '温泉{おんせん}の かっぱ', es: 'Kappa en el onsen' },
  { id: 'taiyaki', jp: 'たいやき 犬{いぬ}', es: 'Shiba taiyaki' },
]

/** Avatares que solo se consiguen en el camino de niveles, en este orden. Su id de foto es «nivel/<id>». Se añaden igual que los de la tienda, siempre al final. */
export const LEVEL_AVATARS: { id: string; es: string }[] = [
  { id: 'tanuki', es: 'Tanuki sumo' },
  { id: 'kitsune', es: 'Zorro del santuario' },
  { id: 'maneki', es: 'Gato de la suerte astronauta' },
  { id: 'samurai', es: 'Shiba samurái' },
  { id: 'usagi', es: 'Conejo mochi' },
]

/** Oraciones del omamori: japonés con furigana | español */
export const PRAYERS = [
  'きっと いい 日{ひ}が 来{き}ます。|Seguro que se acerca un buen día.',
  'ゆっくり 行{い}けば、遠{とお}くまで 行{い}けます。|Quien va despacio llega lejos.',
  '失敗{しっぱい}は 成功{せいこう}の もと。|El fracaso es el origen del éxito.',
  '明日{あした}は 明日{あした}の 風{かぜ}が 吹{ふ}く。|Mañana soplará el viento de mañana: no te preocupes antes de tiempo.',
  '石{いし}の 上{うえ}にも 三年{さんねん}。|Tres años sobre una piedra y hasta ella se calienta: la paciencia da fruto.',
  'もうすぐ うれしい 知{し}らせが あります。|Pronto recibirás una buena noticia.',
  'あなたの 願{ねが}いが かないますように。|Que se cumpla tu deseo.',
  '新{あたら}しい 出会{であ}いが あなたを 待{ま}っています。|Te espera un nuevo encuentro.',
  '笑{わら}う 門{かど}には 福{ふく} 来{きた}る。|La suerte llega a la casa donde se ríe.',
  '元気{げんき}で 楽{たの}しい 毎日{まいにち}で ありますように。|Que tengas días alegres y con salud.',
  '雨{あめ}の 後{あと}は、空{そら}が きれいです。|Después de la lluvia, el cielo está precioso.',
  '小{ちい}さい 一歩{いっぽ}が、大{おお}きい 道{みち}に なります。|Un paso pequeño se convierte en un gran camino.',
  'なくした 物{もの}が 見{み}つかるでしょう。|Encontrarás algo que habías perdido.',
  '千里{せんり}の 道{みち}も 一歩{いっぽ}から。|Hasta el viaje más largo empieza con un paso.',
]
