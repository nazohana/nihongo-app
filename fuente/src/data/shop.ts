/** Tienda de perlas: precios y espíritus que solo se consiguen en ella. */
import type { SpiritKind } from './spirits'

export const PRICES = { firstPiece: 300, nextPiece: 500, streak: 500, avatar: 800, x2: 100, x3: 300, song: 200, story: 200, /** Otras tres misiones semanales (lib/missions.ts) */ missions: 100, /** Una lección suelta a la que aún no se ha llegado (lib/locks.ts) */ lesson: 25, /** Si es de la ruta en la que se está */ lessonHere: 10, /** El primer intento del N5 es gratis (firstTryFree, en lib/pearls.ts) */ jlpt: { N5: 200, N4: 500 } }

/** Packs de perlas con dinero real (usuario, 2026-12-31). Aún no se cobran: el botón solo avisa (PearlPacks, en Shop.tsx). Dibujo: public/shop/perlas-<n>.webp (scripts/productos.py) */
export const PACKS = [{ n: 50, eur: .99 }, { n: 150, eur: 2.59 }, { n: 500, eur: 4.89 }, { n: 2000, eur: 14.99 }] as const

export interface Food { id: string; name: string; price: number; /** De quién es la comida favorita: solo es la etiqueta de su carta */ kind: SpiritKind }
/** Comida de los espíritus (lib/spirits.ts): cualquiera vale para todos y alimenta un día. Dibujo: public/shop/<id>.webp y, sin fondo, public/spirits/comida/<id>.webp (scripts/productos.py). No cambiar los ids: la compra se guarda con ellos. */
export const FOODS: Food[] = [
  { id: 'onigiri', name: 'Onigiri', price: 10, kind: 'kami' },
  { id: 'dango', name: 'Dango', price: 10, kind: 'yokai' },
]

/**
 * Espíritus exclusivos: cada mes se venden tres, en este orden desde diciembre de 2026, y al acabar la lista vuelve a empezar.
 * Dibujo: public/avatar/<id>.webp. Su id de foto es «tienda/<id>»; no cambiarlo, porque la compra se guarda con él.
 * Son espíritus de objetos (tsukumogami): kamis y yokais (YOKAI, en data/spirits.ts): unos acogedores, otros místicos y otros con la energía desatada. Los ids son de los dibujos anteriores. Se cortan con scripts/cortar_avatares.py.
 * Para que un mes tenga más de tres, EXTRA_AVATARS.
 * Añádelos de tres en tres, siempre al final y antes de que la lista dé la vuelta (si no, cambiarían los del mes en curso). Ponlos también en AVATARS de public/sw.js.
 */
const SHOP_AVATARS: { id: string; jp: string; es: string }[] = [
  { id: 'onigiri', jp: 'わらじの おばけ', es: 'Yokai de la sandalia' },
  { id: 'kappa', jp: 'かさの おばけ', es: 'Yokai del paraguas' },
  { id: 'taiyaki', jp: 'こたつの おばけ', es: 'Yokai del kotatsu' },
  // Enero de 2027
  { id: 'peonza', jp: 'こまの おばけ', es: 'Yokai de la peonza' },
  { id: 'kokeshi', jp: 'こけしの 神{かみ}さま', es: 'Kami de la kokeshi' },
  { id: 'espejo', jp: '鏡{かがみ}の 神{かみ}さま', es: 'Kami del espejo' },
  // Febrero
  { id: 'pincel', jp: '筆{ふで}の 神{かみ}さま', es: 'Kami del pincel' },
  { id: 'cojin', jp: 'ざぶとんの おばけ', es: 'Yokai del cojín' },
  { id: 'pergamino', jp: '巻物{まきもの}の 神{かみ}さま', es: 'Kami del pergamino' },
  // Marzo
  { id: 'abaco', jp: 'そろばんの 神{かみ}さま', es: 'Kami del ábaco' },
  { id: 'bento', jp: 'お弁当{べんとう}の おばけ', es: 'Yokai del bento' },
  { id: 'temari', jp: 'てまりの 神{かみ}さま', es: 'Kami de la temari' },
  // Abril
  { id: 'campanilla', jp: '風鈴{ふうりん}の 神{かみ}さま', es: 'Kami de la campanilla' },
  { id: 'kendama', jp: 'けん玉{だま}の おばけ', es: 'Yokai del kendama' },
  { id: 'furoshiki', jp: 'ふろしきの おばけ', es: 'Yokai del furoshiki' },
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
/** Mientras no se sepa quién las da y cómo se reservan, se ven con «Próximamente», tras el banner del final de la tienda, y no se pueden pagar. */
export const EXPERIENCES_OPEN: boolean = false

export interface Promo { id: string; title: string; note: string; /** Lo que dice su botón */ offer: string; /** Página en la que se consigue. Sin ella, sale con «Próximamente» y no se puede usar. */ url?: string; /** Código para canjearla, si lo tiene: se enseña en la tarjeta */ code?: string }
/**
 * Promociones amigas: ventajas que dan otras personas o empresas. No se pagan con perlas.
 * Para abrir una, ponle `url` y, si hace falta, `code`. Dibujos: public/shop/promo-<id>.webp y cab-promociones.webp (scripts/cortar_promociones.py), también en SHOP de public/sw.js.
 */
export const PROMOS: Promo[] = [
  { id: 'viaje', title: 'Prepara tu viaje a Japón', note: 'Descuento para organizar tu viaje', offer: '5 % de descuento' },
  { id: 'merienda', title: 'Merienda japonesa', note: 'Descuento en una merienda con sabores de Japón', offer: '5 % de descuento' },
  { id: 'ainu', title: 'Charla sobre el pueblo ainu', note: 'Conoce al pueblo indígena de Hokkaidō, su lengua y su cultura', offer: 'Gratis' },
]

/** Avatares que solo se consiguen en el camino de niveles, en este orden. Su id de foto es «nivel/<id>». Se añaden igual que los de la tienda, siempre al final. */
export const LEVEL_AVATARS: { id: string; jp: string; es: string }[] = [
  { id: 'tanuki', jp: '茶釜{ちゃがま}の おばけ', es: 'Yokai de la tetera' },
  { id: 'kitsune', jp: 'きつね面{めん}の 神{かみ}さま', es: 'Kami de la máscara de zorro' },
  { id: 'maneki', jp: '提灯{ちょうちん}の おばけ', es: 'Yokai del farolillo' },
  { id: 'samurai', jp: '鎧{よろい}の おばけ', es: 'Yokai de la armadura' },
  { id: 'usagi', jp: '臼{うす}の 神{かみ}さま', es: 'Kami del mortero de mochi' },
]

/** Oraciones del omamori: japonés con furigana | español */
export const PRAYERS = [
  'よい 一日{いちにち}は、静{しず}かに 始{はじ}まります。 今日{きょう}の 小{ちい}さな 幸{しあわ}せに 気{き}づけますように。|Los días buenos empiezan en silencio. Que sepas ver las pequeñas alegrías de hoy.',
  '急{いそ}がなくても いいのです。 ゆっくり 歩{ある}く 人{ひと}には、道{みち}の 花{はな}が 見{み}えます。 あなたの 歩{あゆ}みが 守{まも}られますように。|No hace falta correr. Quien camina despacio ve las flores del camino. Que tus pasos estén protegidos.',
  '失敗{しっぱい}は 成功{せいこう}の もと。 今日{きょう}の まちがいは、明日{あした}の あなたを 育{そだ}てます。 恐{おそ}れずに 学{まな}び 続{つづ}けられますように。|Del fracaso nace el éxito. El error de hoy hace crecer a quien serás mañana. Que puedas seguir aprendiendo sin miedo.',
  '明日{あした}は 明日{あした}の 風{かぜ}が 吹{ふ}く。 まだ 来{こ}ない 日{ひ}の 心配{しんぱい}は、ここに 置{お}いて いきましょう。 今夜{こんや}、安{やす}らかに 眠{ねむ}れますように。|Mañana soplará el viento de mañana. Deja aquí la preocupación por los días que aún no han llegado. Que esta noche duermas en paz.',
  '石{いし}の 上{うえ}にも 三年{さんねん}。 冷{つめ}たい 石{いし}も、座{すわ}り 続{つづ}ければ 温{あたた}かく なります。 あなたの 努力{どりょく}が 実{みの}りますように。|Tres años sobre una piedra. Hasta la piedra más fría se calienta si sigues ahí. Que tu esfuerzo dé fruto.',
  '待{ま}っている 知{し}らせは、ちょうど よい 時{とき}に 届{とど}きます。 心{こころ}を 静{しず}かに して お待{ま}ちください。 よい 知{し}らせで ありますように。|La noticia que esperas llegará en su momento. Aguárdala con el corazón en calma. Que sea una buena noticia.',
  '口{くち}に 出{だ}せない 願{ねが}いも、神{かみ}さまには 届{とど}いています。 その 願{ねが}いを 大切{たいせつ}に 守{まも}ってください。 いつか 叶{かな}いますように。|También el deseo que no te atreves a decir ha llegado a los dioses. Guárdalo con cuidado. Que un día se cumpla.',
  '人{ひと}と 人{ひと}は、見{み}えない 糸{いと}で 結{むす}ばれています。 今日{きょう} 会{あ}う 人{ひと}を 大切{たいせつ}に。 よい ご縁{えん}が ありますように。|Un hilo invisible une a las personas. Cuida a quien encuentres hoy. Que ese hilo te lleve a buenos encuentros.',
  '笑{わら}う 門{かど}には 福{ふく} 来{きた}る。 つらい 日{ひ}にも、小{ちい}さな 笑顔{えがお}を 忘{わす}れずに。 あなたの 家{いえ}に 福{ふく}が 訪{おとず}れますように。|La fortuna entra en la casa donde se ríe. Tampoco en los días difíciles olvides una pequeña sonrisa. Que la fortuna visite tu hogar.',
  '体{からだ}は、心{こころ}の 家{いえ}です。 よく 食{た}べ、よく 眠{ねむ}り、疲{つか}れた 日{ひ}は 休{やす}みましょう。 毎日{まいにち}を 元気{げんき}に 過{す}ごせますように。|El cuerpo es la casa del corazón. Come bien, duerme bien y descansa los días en que te pese el cansancio. Que vivas cada día con salud.',
  '止{や}まない 雨{あめ}は ありません。 雨{あめ}の 日{ひ}にも、花{はな}は 静{しず}かに 根{ね}を 伸{の}ばしています。 空{そら}が 晴{は}れる 日{ひ}まで、守{まも}られますように。|No hay lluvia que no cese. También en los días de lluvia las flores extienden sus raíces en silencio. Que estés a salvo hasta que se abra el cielo.',
  '旅{たび}は、帰{かえ}る 場所{ばしょ}が あるから 楽{たの}しいのです。 行{い}く 道{みち}も 帰{かえ}る 道{みち}も、安全{あんぜん}で ありますように。|Viajar es hermoso porque hay un lugar al que volver. Que sean seguros el camino de ida y el de vuelta.',
  'なくした 物{もの}は、忘{わす}れた ころに 見{み}つかります。 見{み}つからない 時{とき}は、新{あたら}しい 物{もの}が 入{はい}る 場所{ばしょ}が できたのです。 失{うしな}った 後{あと}に、よい ことが ありますように。|Lo perdido aparece cuando ya lo habías olvidado. Y si no aparece, ha dejado sitio para algo nuevo. Que después de la pérdida llegue algo bueno.',
  '千里{せんり}の 道{みち}も 一歩{いっぽ}から。 遠{とお}くを 見{み}て 疲{つか}れたら、足元{あしもと}を 見{み}てください。 今日{きょう}の 一歩{いっぽ}が、あなたを 遠{とお}くまで 運{はこ}びますように。|Un viaje de mil leguas empieza con un paso. Si te cansa mirar tan lejos, mira tus pies. Que el paso de hoy te lleve lejos.',
]
/** La suerte que da cada mensaje en su omikuji, en el mismo orden que PRAYERS. Solo buenas: es un regalo */
const DAI = ['大吉{だいきち}', 'Gran fortuna'], KICHI = ['吉{きち}', 'Buena fortuna'], CHU = ['中吉{ちゅうきち}', 'Fortuna media'], SHO = ['小吉{しょうきち}', 'Pequeña fortuna'], SUE = ['末吉{すえきち}', 'Fortuna por llegar']
export const LUCK = [KICHI, SHO, SUE, SUE, CHU, KICHI, DAI, KICHI, DAI, CHU, SUE, CHU, SHO, DAI]
