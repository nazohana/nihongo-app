/** Tienda de perlas: precios y avatares que solo se consiguen en ella. */
export const PRICES = { firstPiece: 300, nextPiece: 500, streak: 500, avatar: 800, x2: 100, x3: 300, song: 200, story: 200, /** El primer intento del N5 es gratis (firstTryFree, en lib/pearls.ts) */ jlpt: { N5: 200, N4: 500 } }

/**
 * Kamis exclusivos: cada mes se venden tres, en este orden desde diciembre de 2026, y al acabar la lista vuelve a empezar.
 * Dibujo: public/avatar/<id>.webp. Su id de foto es «tienda/<id>»; no cambiarlo, porque la compra se guarda con él.
 * Son kamis de objetos (tsukumogami): unos acogedores, otros místicos y otros con la energía desatada. Los ids son de los dibujos anteriores. Se cortan con scripts/cortar_avatares.py.
 * Para que un mes tenga más de tres, EXTRA_AVATARS.
 * Añádelos de tres en tres, siempre al final y antes de que la lista dé la vuelta (si no, cambiarían los del mes en curso). Ponlos también en AVATARS de public/sw.js.
 */
const SHOP_AVATARS: { id: string; jp: string; es: string }[] = [
  { id: 'onigiri', jp: 'わらじの 神{かみ}さま', es: 'Kami de la sandalia' },
  { id: 'kappa', jp: 'かさの 神{かみ}さま', es: 'Kami del paraguas' },
  { id: 'taiyaki', jp: 'こたつの 神{かみ}さま', es: 'Kami del kotatsu' },
  // Enero de 2027
  { id: 'peonza', jp: 'こまの 神{かみ}さま', es: 'Kami de la peonza' },
  { id: 'kokeshi', jp: 'こけしの 神{かみ}さま', es: 'Kami de la kokeshi' },
  { id: 'espejo', jp: '鏡{かがみ}の 神{かみ}さま', es: 'Kami del espejo' },
  // Febrero
  { id: 'pincel', jp: '筆{ふで}の 神{かみ}さま', es: 'Kami del pincel' },
  { id: 'cojin', jp: 'ざぶとんの 神{かみ}さま', es: 'Kami del cojín' },
  { id: 'pergamino', jp: '巻物{まきもの}の 神{かみ}さま', es: 'Kami del pergamino' },
  // Marzo
  { id: 'abaco', jp: 'そろばんの 神{かみ}さま', es: 'Kami del ábaco' },
  { id: 'bento', jp: 'お弁当{べんとう}の 神{かみ}さま', es: 'Kami del bento' },
  { id: 'temari', jp: 'てまりの 神{かみ}さま', es: 'Kami de la temari' },
  // Abril
  { id: 'campanilla', jp: '風鈴{ふうりん}の 神{かみ}さま', es: 'Kami de la campanilla' },
  { id: 'kendama', jp: 'けん玉{だま}の 神{かみ}さま', es: 'Kami del kendama' },
  { id: 'furoshiki', jp: 'ふろしきの 神{かみ}さま', es: 'Kami del furoshiki' },
]
/** Kamis de más, después de los tres del mes: salen siempre que sale el de `with` */
const EXTRA_AVATARS = [
  { id: 'piedra', jp: '石{いし}の 神{かみ}さま', es: 'Kami de la piedra', with: 'onigiri' },
]
export const ALL_SHOP_AVATARS = [...SHOP_AVATARS, ...EXTRA_AVATARS]
const PER_MONTH = 3
const withExtras = (list: typeof SHOP_AVATARS) => [...list, ...EXTRA_AVATARS.filter((x) => list.some((a) => a.id === x.with))]
/** Meses desde diciembre de 2026 */
const monthNo = (month: string) => Math.max(0, (+month.slice(0, 4) - 2026) * 12 + +month.slice(5) - 12)
/** Los que se venden ese mes (AAAA-MM) */
export function shopAvatars(month: string) {
  const i = (monthNo(month) * PER_MONTH) % SHOP_AVATARS.length
  return withExtras(SHOP_AVATARS.slice(i, i + PER_MONTH))
}
/** Los que ya han salido a la venta: primero los de ese mes y después los demás */
export const releasedAvatars = (month: string) => [...new Set([...shopAvatars(month), ...withExtras(SHOP_AVATARS.slice(0, (monthNo(month) + 1) * PER_MONTH))])]

export interface Experience { id: string; title: string; /** Qué es, en la tarjeta */ note: string; price: number }
/**
 * Experiencias reales: cada una se puede conseguir una vez al mes y vuelve el día 1 (experienceKey, en lib/pearls.ts). No cambiar los ids: la compra se guarda con ellos.
 * Dibujos: public/shop/exp-<id>.webp y la cabecera, public/shop/cab-<grupo>.webp (scripts/cortar_experiencias.py). Ponlos también en SHOP de public/sw.js.
 */
export const EXPERIENCES: { id: string; title: string; jp: string; text: string; items: Experience[] }[] = [
  { id: 'gastronomia', title: 'Actividades gastronómicas', jp: '食{た}べ物{もの}の 体験{たいけん}', text: 'Aprende a preparar y a disfrutar la cocina japonesa.', items: [
    { id: 'soba', title: 'Taller de soba', note: 'Amasa y corta tus propios fideos', price: 20000 },
    { id: 'encurtidos', title: 'Taller de encurtidos', note: 'Prepara tsukemono, las verduras encurtidas de Japón', price: 15000 },
    { id: 'izakaya', title: 'Experiencia izakaya', note: 'Una noche de taberna japonesa, con sus platos para compartir', price: 25000 },
    { id: 'wagashi', title: 'Taller de wagashi', note: 'Dulces japoneses con forma de flores y hojas', price: 15000 },
  ] },
  { id: 'clases', title: 'Clases de japonés', jp: '日本語{にほんご}の 授業{じゅぎょう}', text: 'Practica con un profesor lo que aprendes en la app.', items: [
    { id: 'profesor', title: 'Clase de japonés con profesor', note: '1 hora', price: 15000 },
  ] },
  { id: 'cultura', title: 'Actividades culturales', jp: '日本{にほん}の 文化{ぶんか}', text: 'Artes tradicionales para hacer con tus manos.', items: [
    { id: 'pincel', title: 'Escritura a pincel', note: 'Shodō, la caligrafía japonesa', price: 20000 },
    { id: 'origami', title: 'Origami', note: 'Papiroflexia tradicional', price: 15000 },
    { id: 'kintsugi', title: 'Taller de kintsugi', note: 'Repara cerámica con oro', price: 15000 },
    { id: 'te', title: 'Ceremonia del té', note: 'Prepara y sirve matcha en un tatami', price: 20000 },
  ] },
]
/** Mientras no se sepa quién las da y cómo se reservan, se ven con «Próximamente» y no se pueden pagar. */
export const EXPERIENCES_OPEN: boolean = false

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
