/** Tienda de perlas: precios y avatares que solo se consiguen en ella. */
export const PRICES = { firstPiece: 300, nextPiece: 500, streak: 500, avatar: 800, x2: 100, x3: 300, song: 200, story: 200, jlpt: { N5: 300, N4: 500 } }

/**
 * Avatares exclusivos: public/avatar/<id>.webp. Su id de foto es «tienda/<id>»; no cambiarlo, porque la compra se guarda con él.
 * Son kamis de objetos (tsukumogami): unos acogedores, otros místicos y otros con la energía desatada. Los ids son de los dibujos anteriores. Se cortan con scripts/cortar_avatares.py.
 * Al añadir uno: ponlo también en AVATARS de public/sw.js.
 */
export const SHOP_AVATARS: { id: string; jp: string; es: string }[] = [
  { id: 'onigiri', jp: 'わらじの 神{かみ}さま', es: 'Kami de la sandalia' },
  { id: 'kappa', jp: 'かさの 神{かみ}さま', es: 'Kami del paraguas' },
  { id: 'taiyaki', jp: 'こたつの 神{かみ}さま', es: 'Kami del kotatsu' },
]

/** Avatares que solo se consiguen en el camino de niveles, en este orden. Su id de foto es «nivel/<id>». Se añaden igual que los de la tienda, siempre al final. */
export const LEVEL_AVATARS: { id: string; es: string }[] = [
  { id: 'tanuki', es: 'Kami de la tetera' },
  { id: 'kitsune', es: 'Kami de la máscara de zorro' },
  { id: 'maneki', es: 'Kami del farolillo' },
  { id: 'samurai', es: 'Kami de la armadura' },
  { id: 'usagi', es: 'Kami del mortero de mochi' },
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
