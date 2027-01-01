// Minijuegos con dibujos y gestos (components/GameAct.tsx): la instrucción va en japonés y hay que hacer lo que dice.
// Seis mecánicas: tocar algo dentro de un dibujo, meter cosas en un recipiente (en orden o no), repartirlas entre varios sitios o personas, dejar una habitación como se pide, poner la hora y marcar un día. Pagar es meter monedas en la bandeja.
// Unos dos por subtema. Al añadir, siempre al final de su subtema: Repaso los recuerda por su posición. Se comprueban con `node scripts/revisar_juegos.mjs`.
import type { GameItem, Play } from '../lib/types'

/** Dibujo sin fondo (public/games) */
const g = (id: string) => `games/${id}`
/** Viñeta (public/scenes): se ve en un círculo */
const s = (id: string) => `scenes/${id}`

/** Todo lo que se arrastra: dibujo, nombre en japonés y en español */
export const THINGS: Record<string, [img: string, jp: string, es: string]> = {
  fideos: [g('fideos'), 'めん', 'fideos'], huevo: [g('huevo-cocido'), '卵{たまご}', 'huevo'], nori: [g('nori'), 'のり', 'alga nori'], chashu: [g('chashu'), 'チャーシュー', 'cerdo asado'], cebolleta: [g('cebolleta'), 'ねぎ', 'cebolleta'],
  maiz: [g('maiz'), 'とうもろこし', 'maíz'], onigiri: [g('onigiri'), 'おにぎり', 'onigiri'], pescado: [g('salmon'), '魚{さかな}', 'pescado'], fresa: [g('fresa'), 'いちご', 'fresa'], seta: [g('seta'), 'きのこ', 'seta'], zanahoria: [g('zanahoria'), 'にんじん', 'zanahoria'],
  agua: [g('agua'), '水{みず}', 'agua'], hielo: [g('hielo'), '氷{こおり}', 'hielo'], arroz: [g('v-arroz'), 'ご飯{はん}', 'arroz'], pan: [g('v-pan'), 'パン', 'pan'], carne: [g('v-carne'), '肉{にく}', 'carne'], te: [g('v-te'), 'お茶{ちゃ}', 'té'], leche: [g('v-leche'), '牛乳{ぎゅうにゅう}', 'leche'],
  cafe: [g('v-cafe'), 'コーヒー', 'café'], cerveza: [g('v-cerveza'), 'ビール', 'cerveza'], ramen: [g('v-ramen'), 'ラーメン', 'ramen'], curry: [g('v-curry'), 'カレー', 'curry'], sushi: [g('v-sushi'), 'すし', 'sushi'], verdura: [g('v-verdura'), '野菜{やさい}', 'verdura'], jamon: [g('v-jamon'), 'ハム', 'jamón'],
  manzana: [g('v-manzana'), 'りんご', 'manzana'], platano: [g('v-platano'), 'バナナ', 'plátano'], mandarina: [g('v-mandarina'), 'みかん', 'mandarina'], limon: [g('v-limon'), 'レモン', 'limón'], melon: [g('v-melon'), 'メロン', 'melón'], tomate: [g('v-tomate'), 'トマト', 'tomate'], patata: [g('v-patata'), 'じゃがいも', 'patata'],
  chocolate: [g('v-chocolate'), 'チョコレート', 'chocolate'], tarta: [g('v-tarta'), 'ケーキ', 'tarta'], helado: [g('v-helado'), 'アイス', 'helado'], zumo: [g('v-zumo'), 'ジュース', 'zumo'], hamburguesa: [g('v-hamburguesa'), 'ハンバーガー', 'hamburguesa'], vino: [g('v-vino'), 'ワイン', 'vino'], caramelo: [g('v-caramelo'), 'あめ', 'caramelo'],
  libro: [g('v-libro'), '本{ほん}', 'libro'], bolso: [g('v-bolso'), 'かばん', 'bolso'], llave: [g('v-llave'), 'かぎ', 'llave'], reloj: [g('v-reloj'), '時計{とけい}', 'reloj'], camisa: [g('v-camisa'), 'シャツ', 'camisa'], zapatos: [g('v-zapatos'), 'くつ', 'zapatos'], sombrero: [g('v-sombrero'), 'ぼうし', 'sombrero'],
  gafas: [g('v-gafas'), 'めがね', 'gafas'], paraguas: [g('v-paraguas'), 'かさ', 'paraguas'], regalo: [g('v-regalo'), 'プレゼント', 'regalo'], lapiz: [g('v-lapiz'), '鉛筆{えんぴつ}', 'lápiz'], guitarra: [g('v-guitarra'), 'ギター', 'guitarra'], flor: [g('v-flor'), '花{はな}', 'flor'], camara: [g('v-camara'), 'カメラ', 'cámara'],
  corbata: [g('v-corbata'), 'ネクタイ', 'corbata'], abrigo: [g('v-abrigo'), 'コート', 'abrigo'], carta: [g('v-carta'), '手紙{てがみ}', 'carta'], mapa: [g('v-mapa'), '地図{ちず}', 'mapa'], billete: [g('v-billete'), '切符{きっぷ}', 'billete'], pantalon: [g('k-pantalon'), 'ズボン', 'pantalón'], gafasSol: [g('k-gafas-sol'), 'サングラス', 'gafas de sol'],
  cuaderno: [g('k-cuaderno'), 'ノート', 'cuaderno'], boli: [g('k-boli'), 'ペン', 'boli'], panuelos: [g('k-panuelos'), 'ティッシュ', 'pañuelos'], revista: [g('k-revista'), '雑誌{ざっし}', 'revista'], pasaporte: [g('k-pasaporte'), 'パスポート', 'pasaporte'], diccionario: [g('k-diccionario'), '辞書{じしょ}', 'diccionario'],
  mascarilla: [g('k-mascarilla'), 'マスク', 'mascarilla'], toalla: [g('k-toalla'), 'タオル', 'toalla'], calendario: [g('k-calendario'), 'カレンダー', 'calendario'],
  perro: [g('v-perro'), '犬{いぬ}', 'perro'], gato: [g('v-gato'), 'ねこ', 'gato'], conejo: [g('v-conejo'), 'うさぎ', 'conejo'],
  yo: [s('k-yo'), 'クコさん', 'Cuco'], madre: [s('v-madre'), 'お母{かあ}さん', 'la madre'], padre: [s('v-padre'), 'お父{とう}さん', 'el padre'], nino: [s('v-nino'), '子{こ}ども', 'el niño'], mujer: [s('v-mujer'), '女{おんな}の 人{ひと}', 'la mujer'], hombre: [s('v-hombre'), '男{おとこ}の 人{ひと}', 'el hombre'],
  profesora: [s('v-profesora'), '先生{せんせい}', 'la profesora'], medico: [s('v-medico'), '医者{いしゃ}', 'el médico'], oficinista: [s('k-oficinista'), '会社員{かいしゃいん}', 'el oficinista'],
  escuela: [s('v-escuela'), '学校{がっこう}', 'la escuela'], super: [s('v-super'), 'スーパー', 'el supermercado'], casa: [s('v-casa'), '家{いえ}', 'la casa'], hospital: [s('v-hospital'), '病院{びょういん}', 'el hospital'], banco: [s('v-banco'), '銀行{ぎんこう}', 'el banco'],
  silla: [g('v-silla'), 'いす', 'silla'],
  frio: [s('v-frio'), '寒{さむ}い', 'frío'], calor: [s('v-calor'), '暑{あつ}い', 'calor'], lluvia: [s('v-lluvia'), '雨{あめ}', 'lluvia'], caballo: [s('v-caballo'), '馬{うま}', 'caballo'], avion: [s('v-avion'), '飛行機{ひこうき}', 'avión'], barco: [s('v-barco'), '船{ふね}', 'barco'], bici: [s('v-bici'), '自転車{じてんしゃ}', 'bicicleta'],
  montana: [s('v-montana'), '山{やま}', 'montaña'], mar: [s('v-mar'), '海{うみ}', 'mar'], luna: [s('v-luna'), '月{つき}', 'luna'], acampar: [s('k-acampada'), 'キャンプ', 'acampada'],
  dientes: [s('dientes'), '歯{は}を 磨{みが}きます', 'cepillarse los dientes'], leer: [s('leer'), '本{ほん}を 読{よ}みます', 'leer'], dormir: [s('dormir'), '寝{ね}ます', 'dormir'], manos: [s('aso-manos'), '手{て}を 洗{あら}います', 'lavarse las manos'], comer: [s('comer'), 'ご飯{はん}を 食{た}べます', 'comer'],
  platos: [s('platos'), 'お皿{さら}を 洗{あら}います', 'lavar los platos'], musica: [s('musica'), '音楽{おんがく}を 聞{き}きます', 'escuchar música'], tele: [s('tele'), 'テレビを 見{み}ます', 'ver la tele'], futbol: [s('futbol'), 'サッカーを します', 'jugar al fútbol'], correr: [s('correr'), '走{はし}ります', 'correr'],
  foto: [s('foto'), '写真{しゃしん}を 撮{と}ります', 'hacer fotos'], nadar: [s('nadar'), '泳{およ}ぎます', 'nadar'],
}
/** Recipientes: dibujo, nombre, y la boca, en % de su dibujo (izquierda, arriba, ancho, alto), que es donde caen las cosas */
export const BOXES: Record<string, { img: string; es: string; mouth: [number, number, number, number] }> = {
  bol: { img: g('bol'), es: 'el bol', mouth: [17, 10, 66, 36] }, cesta: { img: g('cesta'), es: 'la cesta', mouth: [14, 12, 72, 50] }, maleta: { img: g('maleta'), es: 'la maleta', mouth: [12, 14, 76, 60] }, plato: { img: g('plato'), es: 'el plato', mouth: [18, 16, 64, 66] },
  caja: { img: g('caja'), es: 'la caja', mouth: [22, 14, 56, 52] }, mochila: { img: g('mochila'), es: 'la mochila', mouth: [22, 8, 56, 50] }, olla: { img: g('olla'), es: 'la olla', mouth: [20, 10, 60, 48] }, bandeja: { img: g('bandeja'), es: 'la bandeja', mouth: [12, 14, 76, 60] }, nevera: { img: g('nevera-abierta'), es: 'la nevera', mouth: [8, 12, 52, 74] },
  calendario: { img: g('calendario'), es: 'el calendario', mouth: [8, 32, 84, 62] }, ventana: { img: g('ventana-abierta'), es: 'la ventana', mouth: [26, 8, 48, 80] }, marco: { img: g('marco'), es: 'el marco de fotos', mouth: [16, 20, 68, 60] }, mapa: { img: g('v-mapa'), es: 'el mapa', mouth: [6, 12, 88, 72] },
  mundo: { img: g('mundo'), es: 'el mapa del mundo', mouth: [5, 8, 90, 84] }, habitacion: { img: g('habitacion'), es: 'la habitación', mouth: [12, 14, 76, 76] }, aparcamiento: { img: g('aparcamiento'), es: 'el aparcamiento', mouth: [14, 22, 72, 66] }, paisaje: { img: g('paisaje'), es: 'el paisaje', mouth: [5, 10, 90, 82] },
  ficha: { img: g('ficha'), es: 'la ficha del médico', mouth: [12, 28, 76, 64] }, agenda: { img: g('agenda'), es: 'la agenda', mouth: [5, 8, 90, 78] },
}
/** A dónde se arrastra cada viñeta en «Arrastra a… «ひ» y «き»» (sortGame): un sitio en el que tenga sentido. En una pregunta, todas las piezas son del mismo. Lo que no está aquí (adjetivos, «fuego», «tren»…) no sale en esos ejercicios */
const SORT: Record<string, string> = {
  caja: 'v-libro v-bolso v-llave v-reloj v-paraguas v-lapiz v-foto v-regalo v-guitarra v-camara v-muneca v-carta v-billete v-radio v-ordenador v-telefono v-oro v-palillos v-tenedor v-cuchillo c-recuerdos k-diccionario k-boli k-cuaderno k-revista k-papel k-videojuego k-calendario k-pasaporte',
  maleta: 'v-camisa v-zapatos v-sombrero v-gafas v-corbata v-abrigo v-jersey v-kimono',
  bandeja: 'v-arroz v-pan v-huevo v-carne v-pescado v-verdura v-fruta v-agua v-te v-leche v-cafe v-cerveza v-sushi v-ramen v-curry v-manzana v-chocolate v-pudin v-tarta v-helado v-zumo v-repollo v-hamburguesa v-pizza v-platano v-tomate v-limon v-melon v-galleta v-mermelada v-caramelo v-queso v-sandwich v-jamon v-mantequilla v-vino v-azucar v-sal v-soja v-patata v-mandarina v-tofu v-bento k-tempura',
  cesta: 'n-1 n-2 n-3 n-4 n-5 n-6 n-7 n-8 n-9 n-10',
  habitacion: 'v-silla v-cama v-tele v-nevera aire v-sofa v-mesa v-escritorio v-piano v-luz',
  mapa: 'v-estacion v-banco v-correos v-biblioteca v-parque v-escuela v-hospital v-templo v-cine v-super v-casa v-empresa k-universidad k-apartamento k-hotel k-almacenes k-cafeteria c-konbini c-museo matsuyama-castillo okinawa-castillo miyajima-torii rana-puente',
  mundo: 'k-espana k-eeuu k-londres k-francia k-alemania k-mexico k-brasil k-italia k-suiza k-india',
  aparcamiento: 'v-coche v-bus v-bici v-taxi',
  marco: 'v-padre v-madre v-profesora v-medico v-estudiante v-bebe v-amigos v-hombre v-mujer v-nino k-oficinista k-familia k-hermanos',
  paisaje: 'v-rio v-arbol v-montana v-bosque v-camino v-tierra v-piedra v-flor v-insecto v-perro v-gato v-pajaro v-vaca v-caballo v-cerdo v-conejo v-elefante',
  ventana: 'v-lluvia v-nieve v-nublado v-cielo v-luna v-estrella v-sol v-cometa k-viento k-tifon',
  calendario: 'v-primavera v-verano v-otono v-invierno fiesta',
  ficha: 'v-ojo v-oreja v-boca v-mano v-pie k-espalda k-garganta k-cabeza k-cara k-dedo k-rodilla fiebre pastilla',
  agenda: 'futbol v-tenis tenis k-esqui k-golf cantar bailar nadar pintar guitarra foto leer escribir tele musica dormir despertar comer beber comprar telefono descansar correr caminar cocinar limpiar platos estudiar banar k-ducha montana ayudar',
}
const HOME = new Map(Object.entries(SORT).flatMap(([box, l]) => l.split(' ').map((img) => [img, box] as const)))
/** Su viñeta es de un sitio en el que la palabra no pega: «cerezo» no es una fecha, ni «montar» un vehículo */
const NO_HOME = new Set(['桜', '乗ります', '生', '絵'])
/** Lo que se confunde dentro de un sitio, si no es lo mismo que en los demás ejercicios: aquí solo cuentan los dibujos, y la lluvia, la nieve y las nubes se distinguen */
const ALIKE: Record<string, string[][]> = {
  ventana: [['風', '台風'], ['空', 'くもり']],
  marco: [['父', 'お父さん', '男の人', '男', '会社員'], ['母', 'お母さん', '女の人', '女', '先生'], ['赤ちゃん', '子ども', '子', '兄弟'], ['友だち', '友', '学生', '兄弟'], ['家族', '父', 'お父さん'], ['家族', '母', 'お母さん'], ['家族', '兄弟'], ['家族', '子ども']],
}
export const conflictsIn = (box: string, sets: string[][]) => ALIKE[box] ?? sets
/** El sitio de una palabra o un kanji, con la viñeta que va ahí; nulo si no tiene ninguno */
export function homeOf(word: string, imgs: string[]): { box: string; img: string } | null {
  const img = NO_HOME.has(word) ? undefined : imgs.find((x) => HOME.has(x))
  return img ? { box: HOME.get(img)!, img } : null
}
/** Sitios y personas a los que se lleva algo, que no están en THINGS */
const PLACES: Record<string, [img: string, es: string]> = {
  abuela: ['akita-abuela', 'la abuela'], estudiante: ['v-estudiante', 'la estudiante'], estacion: ['v-estacion', 'la estación'], correos: ['v-correos', 'Correos'], biblioteca: ['v-biblioteca', 'la biblioteca'], parque: ['v-parque', 'el parque'], templo: ['v-templo', 'el templo'], cine: ['v-cine', 'el cine'], empresa: ['v-empresa', 'la empresa'],
  hotel: ['k-hotel', 'el hotel'], cafeteria: ['k-cafeteria', 'la cafetería'], aseo: ['v-aseo', 'el aseo'], cocina: ['v-cocina', 'la cocina'], habitacion: ['v-habitacion', 'la habitación'], mesa: ['v-mesa', 'la mesa'], silla: ['v-silla', 'la silla'], cama: ['v-cama', 'la cama'], pared: ['k-pared', 'la pared'], ventana: ['v-ventana', 'la ventana'],
  francia: ['k-francia', 'Francia'], espana: ['k-espana', 'España'], italia: ['k-italia', 'Italia'], india: ['k-india', 'India'], alemania: ['k-alemania', 'Alemania'], tokio: ['k-tokio', 'Tokio'], londres: ['k-londres', 'Londres'],
  tren: ['v-tren', 'el tren'], bus: ['v-bus', 'el autobús'], coche: ['v-coche', 'el coche'], taxi: ['v-taxi', 'el taxi'], piano: ['piano', 'tocar el piano'], cantar: ['cantar', 'cantar'], pintar: ['pintar', 'dibujar'], cocinar: ['cocinar', 'cocinar'], tenis: ['tenis', 'jugar al tenis'], esqui: ['k-esqui', 'esquiar'], tocar: ['guitarra', 'tocar la guitarra'],
  telefono: ['telefono', 'hablar por teléfono'], queso: ['v-queso', 'el queso'], mermelada: ['v-mermelada', 'la mermelada'],
  regalar: ['regalo', 'recibir un regalo'], manchar: ['g-cafe', 'manchar a alguien'], asiento: ['g-asiento', 'ceder el asiento'], comida: ['g-comer', 'antes de comer'], brindis: ['g-brindis', 'brindar'], volver: ['volver', 'volver a casa'], salir: ['salir', 'salir de casa'], mono: ['v-mono', 'algo mono'], rico: ['comer-hamburguesa', 'algo rico'], picante: ['g-picante', 'algo picante'],
}

type Rest = { why?: string; label?: string }
export interface Game { jp: string; es: string; play: Play; why?: string; label?: string }
const list = (x: string) => x.split(' ').filter(Boolean)
/** «manzana», «manzana+» y «manzana-» (grande y pequeña), «paraguas#azul» o «=texto» (con _ por espacio) */
export function itemOf(key: string): GameItem {
  if (key[0] === '=') { const text = key.slice(1).replace(/_/g, ' '); return { key, text, jp: text, es: '' } }
  if (/^\d+$/.test(key)) return { key, yen: +key, jp: `${key}円{えん}`, es: `${key} yenes` }
  const [, id, more = ''] = key.match(/^(\w+)([+-]|#\w+)?$/)!, t = THINGS[id]
  if (!t) throw new Error(`Minijuego: no existe «${id}»`)
  const [adj, adjEs] = { '+': ['大{おお}きい ', ' grande'], '-': ['小{ちい}さい ', ' pequeño'], '#azul': ['青{あお}い ', ' azul'], '#rojo': ['赤{あか}い ', ' rojo'], '': ['', ''] }[more]!
  return { key, img: t[0], jp: adj + t[1], es: t[2] + (adjEs.endsWith('o') && t[2].endsWith('a') ? adjEs.slice(0, -1) + 'a' : adjEs), ...(more === '+' || more === '-' ? { size: more } : {}), ...(more === '#azul' ? { hue: 205 } : {}) }
}
/** Un sitio: de PLACES, de THINGS, un recipiente, «=texto» o «_1», un solar vacío */
function spotOf(key: string): { key: string; img?: string; text?: string; es: string } {
  if (key[0] === '=') { const text = key.slice(1).replace(/_/g, ' '); return { key, text, es: `«${text}»` } }
  if (key[0] === '_') return { key, es: 'el hueco' }
  if (PLACES[key]) return { key, img: s(PLACES[key][0]), es: PLACES[key][1] }
  if (BOXES[key]) return { key, img: BOXES[key].img, es: BOXES[key].es }
  if (!THINGS[key]) throw new Error(`Minijuego: no existe el sitio «${key}»`)
  return { key, img: THINGS[key][0], es: THINGS[key][2] }
}
/** Meter en un recipiente; con `cook`, en ese orden */
const put = (box: string, goal: string, extra: string, jp: string, es: string, more?: Rest): Game => ({ jp, es, ...more, play: { type: 'board', box, spots: [], items: list(`${goal} ${extra}`).map(itemOf), goal: { [box]: list(goal) } } })
const cook = (box: string, goal: string, extra: string, jp: string, es: string, more?: Rest): Game => { const x = put(box, goal, extra, jp, es, more); return { ...x, play: { ...x.play, ordered: true } as Play } }
/** Repartir: `to` dice qué va a cada sitio y `spots`, todos los que se ven, en ese orden */
const give = (spots: string, to: Record<string, string>, extra: string, jp: string, es: string, more?: Rest): Game => ({ jp, es, ...more, play: { type: 'board', spots: list(spots).map(spotOf), items: list(`${Object.values(to).join(' ')} ${extra}`).map(itemOf), goal: Object.fromEntries(Object.entries(to).map(([k, v]) => [k, list(v)])) } })
/** Pagar justo con las monedas y billetes que hay */
const pay = (yen: number, coins: string, jp: string, es: string, more?: Rest): Game => ({ jp, es, label: 'Paga justo lo que cuesta', ...more, play: { type: 'board', box: 'bandeja', spots: [], items: list(coins).map(itemOf), goal: {}, yen } })
/** Habitación: cómo está cada cosa (1, abierta o encendida) y cómo tiene que quedar lo que cambia */
type Room = Partial<Record<'ventana' | 'puerta' | 'cortina' | 'nevera' | 'caja' | 'libro' | 'lampara' | 'tele' | 'ventilador', 0 | 1>>
const room = (start: Room, goal: Room, jp: string, es: string, more?: Rest): Game => ({ jp, es, ...more, play: { type: 'room', start: start as Record<string, 0 | 1>, goal: { ...start, ...goal } as Record<string, 0 | 1> } })
const clock = (start: string, goal: string, jp: string, es: string, more?: Rest): Game => { const m = (x: string) => { const [h, k] = x.split(':'); return +h * 60 + +k }; return { jp, es, label: 'Gira las agujas y pon la hora', ...more, play: { type: 'clock', start: m(start), goal: m(goal) } } }
/** `first`: en qué día de la semana cae el 1 (0, domingo) */
const day = (month: number, first: number, days: number, goal: number, jp: string, es: string, more?: Rest): Game => ({ jp, es, label: 'Marca el día en el calendario', ...more, play: { type: 'day', month, first, days, goal } })

/** Dibujos con varias cosas que se tocan: nombre y dónde está cada una, en % del dibujo (izquierda, arriba, ancho, alto). Son los de las preguntas de posición (PLACES, scenes.ts) */
type Spot = [jp: string, es: string, x: number, y: number, w: number, h: number]
export const SCENES: Record<string, Record<string, Spot>> = {
  'pos-salon': { perro: ['犬{いぬ}', 'el perro', 5, 41, 19, 15], caja: ['箱{はこ}', 'la caja', 1, 50, 28, 22], gato: ['ねこ', 'el gato', 42, 49, 18, 30], libro: ['本{ほん}', 'el libro', 42, 32, 17, 9], mesa: ['テーブル', 'la mesa', 27, 32, 45, 48], sombrero: ['ぼうし', 'el sombrero', 73, 39, 25, 16], silla: ['いす', 'la silla', 72, 25, 27, 53] },
  'pos-cuarto': { gato: ['ねこ', 'el gato', 26, 40, 20, 15], cama: ['ベッド', 'la cama', 1, 34, 64, 54], pelota: ['ボール', 'la pelota', 33, 73, 12, 13], paraguas: ['かさ', 'el paraguas', 64, 40, 7, 43], perro: ['犬{いぬ}', 'el perro', 76, 43, 21, 39], puerta: ['ドア', 'la puerta', 72, 8, 26, 66] },
  'pos-parque': { pajaro: ['鳥{とり}', 'el pájaro', 7, 1, 25, 19], arbol: ['木{き}', 'el árbol', 0, 16, 39, 82], nino: ['男{おとこ}の 子{こ}', 'el niño', 13, 64, 12, 19], bici: ['自転車{じてんしゃ}', 'la bicicleta', 25, 71, 29, 22], gato: ['ねこ', 'el gato', 73, 51, 18, 12], coche: ['車{くるま}', 'el coche', 56, 61, 44, 32], perro: ['犬{いぬ}', 'el perro', 69, 85, 21, 9] },
  'pos-cocina': { gato: ['ねこ', 'el gato', 11, 3, 24, 29], nevera: ['冷蔵庫{れいぞうこ}', 'la nevera', 4, 31, 44, 65], leche: ['牛乳{ぎゅうにゅう}', 'la leche', 14, 48, 9, 21], taza: ['カップ', 'la taza', 52, 51, 14, 10], manzana: ['りんご', 'la manzana', 67, 47, 12, 14], platano: ['バナナ', 'el plátano', 80, 49, 16, 12], mesa: ['テーブル', 'la mesa', 49, 59, 49, 41], bolsa: ['紙袋{かみぶくろ}', 'la bolsa', 64, 75, 19, 25] },
}
const find = (scene: string, goal: string, jp: string, es: string, more?: Rest): Game => ({ jp, es, label: 'Toca en el dibujo lo que dice', ...more, play: { type: 'find', scene: `pos-${scene}`, goal } })

const NAMES = 'Pon cada nombre donde toca', OWNER = 'Devuelve cada cosa a su dueño', TAKE = 'Lleva a cada uno a su sitio', ORDER = 'Ponlo en orden', SAY = 'Arrastra lo que se dice en cada situación'
const YES = '=Sí', NO = '=No'

export const GAMES: Record<string, Game[]> = {
  t01s1: [
    give('estudiante profesora medico', { profesora: '=田中{たなか}さん', medico: '=山田{やまだ}さん' }, '=森{もり}さん', '田中{たなか}さんは 先生{せんせい}です。山田{やまだ}さんは 医者{いしゃ}です。', 'Tanaka es profesora. Yamada es médico.', { label: NAMES, why: 'De 森{もり}さん no se dice nada: su nombre sobra.' }),
    give('medico estudiante oficinista', { oficinista: '=森{もり}さん', estudiante: '=林{はやし}さん' }, '', '森{もり}さんは 学生{がくせい}じゃ ありません。会社員{かいしゃいん}です。林{はやし}さんは 学生{がくせい}です。', 'Mori no es estudiante. Trabaja en una empresa. Hayashi es estudiante.', { label: NAMES, why: 'じゃ ありません es «no es».' }),
  ],
  t01s2: [
    give('medico profesora estudiante', { profesora: '=田中{たなか}さん =山田{やまだ}さん', medico: '=森{もり}さん' }, '', '田中{たなか}さんは 先生{せんせい}です。山田{やまだ}さんも 先生{せんせい}です。森{もり}さんは 医者{いしゃ}です。', 'Tanaka es profesora. Yamada también es profesora. Mori es médico.', { label: NAMES, why: 'も es «también»: Yamada va con Tanaka.' }),
    give('estudiante medico profesora', { profesora: 'libro', estudiante: 'paraguas sombrero' }, 'reloj', '本{ほん}は 先生{せんせい}のです。かさは 学生{がくせい}のです。ぼうしも 学生{がくせい}のです。', 'El libro es de la profesora. El paraguas es de la estudiante. El sombrero también es de la estudiante.', { label: OWNER, why: 'の dice de quién es algo.' }),
  ],
  t01s3: [
    give('italia francia espana india', { francia: '=ルイさん', espana: '=カルロスさん' }, '', 'ルイさんは フランス人{じん}です。カルロスさんは スペイン人{じん}です。', 'Louis es francés. Carlos es español.', { label: 'Lleva a cada persona a su país', why: 'País + 人{じん} es la nacionalidad.' }),
    give('tokio alemania espana', { alemania: '=アンナさん', tokio: '=リンさん' }, '', 'アンナさんは ドイツ語{ご}が できます。リンさんは 日本語{にほんご}が できます。', 'Anna sabe alemán. Lin sabe japonés.', { label: 'Lleva a cada persona donde se habla la lengua que sabe', why: 'País + 語{ご} es el idioma.' }),
  ],
  t01s4: [
    give('=朝{あさ} =昼{ひる} =夜{よる}', { '=朝{あさ}': '=おはようございます', '=昼{ひる}': '=こんにちは', '=夜{よる}': '=こんばんは' }, '', '朝{あさ}、昼{ひる}、夜{よる}の あいさつは 何{なん}ですか。', '¿Cuáles son los saludos de la mañana, de mediodía y de la noche?', { label: 'Pon cada saludo en su momento del día', why: 'おはようございます es «buenos días», こんにちは es «hola» o «buenas tardes» y こんばんは, «buenas noches» al llegar.' }),
    give('=1 =2 =3', { '=1': '=はじめまして。', '=2': '=クコです。', '=3': '=どうぞ_よろしく。' }, '=さようなら。', '自己紹介{じこしょうかい}を して ください。', 'Preséntate.', { label: 'Pon la presentación en orden', why: 'Se empieza con はじめまして, se dice el nombre y se acaba con どうぞ よろしく. さようなら es «adiós».' }),
  ],
  t02s1: [
    give('yo mujer montana', { yo: 'libro', mujer: 'paraguas', montana: 'gato' }, '', 'これは 本{ほん}です。それは かさです。あれは ねこです。', 'Esto es un libro. Eso es un paraguas. Aquello es un gato.', { label: 'Tú eres el chico y hablas con ella. Pon cada cosa cerca de ti, cerca de ella o lejos', why: 'これ está cerca de quien habla, それ cerca de quien escucha y あれ lejos de los dos.' }),
    give('montana yo mujer', { yo: 'gafas', mujer: 'reloj', montana: 'perro' }, '', 'この めがねは 私{わたし}のです。その 時計{とけい}は あなたのです。あの 犬{いぬ}は だれのですか。', 'Estas gafas son mías. Ese reloj es tuyo. ¿De quién es aquel perro?', { label: 'Tú eres el chico y hablas con ella. Pon cada cosa cerca de ti, cerca de ella o lejos', why: 'この va con lo que está cerca de ti, その con lo que está cerca de ella y あの con lo que está lejos.' }),
  ],
  t02s2: [
    give('habitacion aseo cocina', { cocina: 'madre', aseo: 'padre', habitacion: 'gato' }, '', 'お母{かあ}さんは 台所{だいどころ}です。お父{とう}さんは トイレです。ねこは 部屋{へや}です。', 'La madre está en la cocina. El padre, en el aseo. El gato, en la habitación.', { label: TAKE }),
    give('hospital banco escuela empresa', { escuela: 'profesora', hospital: 'medico', empresa: 'oficinista' }, '', '先生{せんせい}は 学校{がっこう}です。医者{いしゃ}は 病院{びょういん}です。会社員{かいしゃいん}は 会社{かいしゃ}です。', 'La profesora está en la escuela. El médico, en el hospital. El oficinista, en la empresa.', { label: TAKE }),
  ],
  t02s3: [
    give('estudiante medico profesora', { profesora: 'paraguas', estudiante: 'gafas', medico: 'libro' }, '', 'かさは 先生{せんせい}のです。めがねは 学生{がくせい}のです。本{ほん}も 先生{せんせい}のですか。— いいえ、ちがいます。医者{いしゃ}のです。', 'El paraguas es de la profesora. Las gafas son de la estudiante. ¿El libro también es de la profesora? — No. Es del médico.', { label: OWNER, why: 'ちがいます dice que no: el libro es del médico.' }),
    put('mochila', 'cuaderno lapiz', 'gafas reloj', 'ノートと 鉛筆{えんぴつ}は 私{わたし}のです。めがねは ちがいます。先生{せんせい}のです。時計{とけい}も 先生{せんせい}のです。', 'El cuaderno y el lápiz son míos. Las gafas no. Son de la profesora. El reloj también es de la profesora.', { label: 'Mete en tu mochila solo lo tuyo', why: '私{わたし}の es «mío».' }),
  ],
  t03s1: [
    give('abuela padre madre', { madre: 'flor', padre: 'corbata' }, 'sombrero', 'お母{かあ}さんに 花{はな}、お父{とう}さんに ネクタイです。', 'Para la madre, una flor. Para el padre, una corbata.', { label: 'Reparte los regalos' }),
    give('madre nino abuela padre', { padre: '=父{ちち}', madre: '=母{はは}', abuela: '=祖母{そぼ}', nino: '=弟{おとうと}' }, '', '私{わたし}の 家族{かぞく}です。父{ちち}と 母{はは}と 祖母{そぼ}と 弟{おとうと}です。', 'Es mi familia: mi padre, mi madre, mi abuela y mi hermano pequeño.', { label: 'Pon a cada uno su nombre', why: 'De la familia propia se dice 父{ちち}, 母{はは}, 祖母{そぼ} y 弟{おとうと}.' }),
  ],
  t03s2: [
    give('casa parque', { casa: 'nino nino' }, 'nino mujer hombre', '家{いえ}に 子{こ}どもが 二人{ふたり} います。', 'En la casa hay dos niños.', { label: 'Lleva a la casa a quien dice', why: '二人{ふたり} son dos personas.' }),
    give('nino abuela madre', { madre: '=40', nino: '=5', abuela: '=80' }, '=18', 'お母{かあ}さんは 四十歳{よんじゅっさい}です。子{こ}どもは 五歳{ごさい}です。おばあさんは 八十歳{はちじゅっさい}です。', 'La madre tiene 40 años. El niño, 5. La abuela, 80.', { label: 'Pon a cada uno su edad' }),
  ],
  t03s3: [
    give('londres tokio francia', { tokio: '=田中{たなか}さん', londres: '=アンナさん' }, '', '田中{たなか}さんは 東京{とうきょう}に 住{す}んで います。アンナさんは ロンドンに 住{す}んで います。', 'Tanaka vive en Tokio. Anna vive en Londres.', { label: 'Lleva a cada persona donde vive', why: 'El sitio donde se vive va con に.' }),
    give('escuela super parque', { super: 'yo madre', parque: 'padre perro' }, '', 'クコさんは お母{かあ}さんと スーパーへ 行{い}きます。お父{とう}さんは 犬{いぬ}と 公園{こうえん}へ 行{い}きます。', 'Cuco va al supermercado con su madre. El padre va al parque con el perro.', { label: TAKE, why: 'と dice con quién se va.' }),
  ],
  t04s1: [
    give('padre nino madre', { madre: 'sushi', nino: 'hamburguesa' }, 'curry', 'お母{かあ}さんは すしが 好{す}きです。子{こ}どもは ハンバーガーが 好{す}きです。', 'A la madre le gusta el sushi. Al niño le gustan las hamburguesas.', { label: 'Da a cada uno lo que le gusta' }),
    put('plato', 'pescado huevo', 'carne', '魚{さかな}が 好{す}きです。肉{にく}は 好{す}きじゃ ありません。卵{たまご}も 好{す}きです。', 'Me gusta el pescado. No me gusta la carne. También me gustan los huevos.', { label: 'Pon en el plato lo que le gusta', why: '好{す}きじゃ ありません es «no me gusta».' }),
  ],
  t04s2: [
    put('bandeja', 'pan leche', 'cafe arroz', 'パンを 食{た}べます。牛乳{ぎゅうにゅう}を 飲{の}みます。', 'Como pan. Bebo leche.', { label: 'Prepara el desayuno' }),
    put('bol', 'huevo nori', 'maiz seta', 'ラーメンに 卵{たまご}と のりを 入{い}れます。とうもろこしは 入{い}れません。', 'En el ramen pongo huevo y nori. No pongo maíz.', { label: 'Prepara el ramen', why: '入{い}れます es «poner dentro» y 入{い}れません, «no poner».' }),
    give('=朝{あさ} =昼{ひる} =夜{よる}', { '=朝{あさ}': 'onigiri', '=昼{ひる}': 'curry', '=夜{よる}': 'pescado' }, 'tarta', '朝{あさ} おにぎりを 食{た}べます。昼{ひる} カレーを 食{た}べます。夜{よる} 魚{さかな}を 食{た}べます。', 'Por la mañana como onigiri. A mediodía, curry. Por la noche, pescado.', { label: 'Pon cada comida en su momento' }),
  ],
  t04s3: [
    give('parque biblioteca cafeteria', { biblioteca: 'libro', cafeteria: 'cafe', parque: 'camara' }, '', '図書館{としょかん}で 本{ほん}を 読{よ}みます。喫茶店{きっさてん}で コーヒーを 飲{の}みます。公園{こうえん}で 写真{しゃしん}を 撮{と}ります。', 'En la biblioteca leo. En la cafetería bebo café. En el parque hago fotos.', { label: 'Lleva cada cosa donde se usa', why: 'で dice dónde se hace algo.' }),
    give('cine casa super', { super: 'huevo', cine: 'zumo', casa: 'tarta' }, '', 'スーパーで 卵{たまご}を 買{か}います。映画館{えいがかん}で ジュースを 飲{の}みます。家{いえ}で ケーキを 作{つく}ります。', 'Compro huevos en el supermercado. Bebo zumo en el cine. Hago una tarta en casa.', { label: 'Lleva cada cosa donde se usa' }),
  ],
  t04s4: [
    give('=Nunca =A_veces =A_menudo', { '=A_menudo': 'cafe', '=A_veces': 'te', '=Nunca': 'cerveza' }, '', 'コーヒーは よく 飲{の}みます。お茶{ちゃ}は ときどき 飲{の}みます。ビールは ぜんぜん 飲{の}みません。', 'Bebo café a menudo. Bebo té a veces. No bebo nunca cerveza.', { label: '¿Con qué frecuencia lo bebe?', why: 'よく es «a menudo», ときどき «a veces» y ぜんぜん, con el verbo en negativo, «nunca».' }),
    put('bandeja', 'arroz huevo', 'carne pescado', '毎日{まいにち} ご飯{はん}を 食{た}べます。卵{たまご}も よく 食{た}べます。肉{にく}は あまり 食{た}べません。魚{さかな}は ぜんぜん 食{た}べません。', 'Como arroz todos los días. También como huevos a menudo. No como mucha carne. No como nunca pescado.', { label: 'Pon en la bandeja solo lo que come a menudo' }),
  ],
  t05s1: [
    put('nevera', 'leche huevo', 'tarta agua', '冷蔵庫{れいぞうこ}に 牛乳{ぎゅうにゅう}と 卵{たまご}が あります。ケーキは ありません。水{みず}も ありません。', 'En la nevera hay leche y huevos. No hay tarta. Tampoco hay agua.', { label: 'Deja la nevera como dice', why: 'ありません es «no hay».' }),
    give('escuela parque habitacion', { habitacion: 'perro', parque: 'gato', escuela: 'nino' }, '', '部屋{へや}に 犬{いぬ}が います。公園{こうえん}に ねこが います。学校{がっこう}に 子{こ}どもが います。', 'En la habitación hay un perro. En el parque hay un gato. En la escuela hay un niño.', { label: TAKE, why: 'に dice dónde está algo o alguien.' }),
  ],
  t05s2: [
    give('silla mesa caja', { caja: 'gato', mesa: 'libro', silla: 'bolso' }, '', 'ねこは 箱{はこ}の 中{なか}に います。本{ほん}は テーブルの 上{うえ}に あります。かばんは いすの 上{うえ}に あります。', 'El gato está dentro de la caja. El libro está encima de la mesa. El bolso está encima de la silla.', { label: 'Pon cada cosa en su sitio' }),
    give('_1 mesa _2', { _1: 'perro', _2: 'silla' }, 'gato', 'テーブルの 右{みぎ}に いすが あります。テーブルの 左{ひだり}に 犬{いぬ}が います。', 'A la derecha de la mesa hay una silla. A la izquierda de la mesa hay un perro.', { label: 'Pon cada cosa en su sitio', why: '右{みぎ} es derecha y 左{ひだり}, izquierda.' }),
    find('salon', 'gato', 'テーブルの 下{した}に います。どれですか。', 'Está debajo de la mesa. ¿Cuál es?', { why: '下{した} es «debajo».' }),
    find('parque', 'nino', '木{き}の 後{うし}ろに います。だれですか。', 'Está detrás del árbol. ¿Quién es?', { why: '後{うし}ろ es «detrás».' }),
    find('cocina', 'leche', '冷蔵庫{れいぞうこ}の 中{なか}に あります。どれですか。', 'Está dentro de la nevera. ¿Cuál es?', { why: '中{なか} es «dentro».' }),
    find('salon', 'sombrero', 'いすの 上{うえ}に あります。どれですか。', 'Está encima de la silla. ¿Cuál es?', { why: '上{うえ} es «encima».' }),
    find('cuarto', 'perro', 'ドアの 前{まえ}に います。どれですか。', 'Está delante de la puerta. ¿Cuál es?', { why: '前{まえ} es «delante».' }),
    find('parque', 'perro', '車{くるま}の 下{した}に います。どれですか。', 'Está debajo del coche. ¿Cuál es?', { why: '下{した} es «debajo».' }),
  ],
  t05s3: [
    put('cesta', 'manzana+', 'manzana- melon-', '大{おお}きい りんごを ください。小{ちい}さい りんごじゃ ありません。', 'Una manzana grande, por favor. Pequeña no.', { why: '大{おお}きい es grande y 小{ちい}さい, pequeño.' }),
    put('cesta', 'paraguas#azul bolso-', 'paraguas#rojo bolso+', '青{あお}い かさと 小{ちい}さい かばんを ください。', 'Un paraguas azul y un bolso pequeño, por favor.', { why: '青{あお}い es azul y 赤{あか}い, rojo.' }),
  ],
  t06s1: [
    clock('5:00', '3:30', '今{いま} 三時半{さんじはん}です。', 'Ahora son las tres y media.', { why: '半{はん} es «y media».' }),
    clock('5:00', '7:15', '今{いま} 七時{しちじ} 十五分{じゅうごふん}です。', 'Ahora son las siete y cuarto.'),
    clock('6:00', '4:20', '今{いま} 四時{よじ} 二十分{にじゅっぷん}です。', 'Ahora son las cuatro y veinte.', { why: 'Las cuatro son 四時{よじ}.' }),
  ],
  t06s2: [
    give('=朝{あさ} =昼{ひる} =夜{よる}', { '=朝{あさ}': 'pan', '=昼{ひる}': 'ramen' }, 'sushi', '朝{あさ} パンを 食{た}べました。昼{ひる} ラーメンを 食{た}べました。夜{よる} 食{た}べませんでした。', 'Por la mañana comí pan. A mediodía comí ramen. Por la noche no comí.', { label: 'Pon lo que comió en cada momento', why: '食{た}べませんでした es «no comí».' }),
    put('cesta', 'manzana pan', 'tarta leche', 'りんごと パンを 買{か}いました。ケーキは 買{か}いませんでした。牛乳{ぎゅうにゅう}も 買{か}いませんでした。', 'Compré manzanas y pan. No compré tarta. Tampoco compré leche.', { label: 'Mete en la cesta lo que compró' }),
  ],
  t06s3: [
    clock('9:00', '5:00', '仕事{しごと}は 九時{くじ}から 五時{ごじ}までです。', 'El trabajo es de nueve a cinco.', { label: 'Pon la hora a la que acaba', why: 'まで es «hasta».' }),
    clock('3:00', '10:00', '銀行{ぎんこう}は 十時{じゅうじ}から 三時{さんじ}までです。', 'El banco abre de diez a tres.', { label: 'Pon la hora a la que abre', why: 'から es «desde».' }),
  ],
  t06s4: [
    day(7, 4, 31, 20, '誕生日{たんじょうび}は 七月{しちがつ} 二十日{はつか}です。', 'Mi cumpleaños es el 20 de julio.', { why: '二十日{はつか} es el día 20.' }),
    day(5, 6, 31, 8, 'パーティーは 八日{ようか}の 土曜日{どようび}です。', 'La fiesta es el sábado, día 8.', { why: '八日{ようか} es el día 8 y 四日{よっか}, el 4.' }),
  ],
  t07s1: [
    give('nadar foto cantar leer', { foto: '=田中{たなか}さん', leer: '=山田{やまだ}さん', nadar: '=森{もり}さん' }, '', '田中{たなか}さんの 趣味{しゅみ}は 写真{しゃしん}です。山田{やまだ}さんの 趣味{しゅみ}は 読書{どくしょ}です。森{もり}さんの 趣味{しゅみ}は 水泳{すいえい}です。', 'La afición de Tanaka es la fotografía. La de Yamada, leer. La de Mori, nadar.', { label: 'Pon cada nombre en su afición', why: '読書{どくしょ} es leer y 水泳{すいえい}, nadar.' }),
    give('esqui tocar tenis', { tocar: '=田中{たなか}さん', tenis: '=山田{やまだ}さん' }, '=森{もり}さん', '田中{たなか}さんは ギターが できます。山田{やまだ}さんは テニスが できます。森{もり}さんは スキーが できません。', 'Tanaka sabe tocar la guitarra. Yamada sabe jugar al tenis. Mori no sabe esquiar.', { label: 'Pon cada nombre en lo que sabe hacer', why: 'できません es «no sabe»: Mori no va en ninguno.' }),
  ],
  t07s2: [
    put('bandeja', 'cafe tarta', 'te helado', 'コーヒーを 飲{の}みませんか。— いいですね。ケーキも 食{た}べましょう。', '¿Tomamos un café? — Qué bien. ¡Comamos también tarta!', { label: 'Prepara la merienda', why: 'ませんか invita y ましょう propone.' }),
    put('mochila', 'camara onigiri', 'libro guitarra', '公園{こうえん}で おにぎりを 食{た}べましょう。写真{しゃしん}も 撮{と}りましょう。', 'Comamos onigiri en el parque. Y hagamos fotos.', { label: 'Mete en la mochila lo que hace falta' }),
  ],
  t07s3: [
    give('banco super correos', { correos: 'yo', super: 'madre' }, '', 'クコさんは 手紙{てがみ}を 出{だ}しに 行{い}きます。お母{かあ}さんは 卵{たまご}を 買{か}いに 行{い}きます。', 'Cuco va a echar una carta. La madre va a comprar huevos.', { label: TAKE, why: 'Verbo + に 行{い}きます es ir a hacer algo.' }),
    give('biblioteca hospital cine', { biblioteca: 'yo', cine: 'padre' }, '', 'クコさんは 本{ほん}を 借{か}りに 行{い}きます。お父{とう}さんは 映画{えいが}を 見{み}に 行{い}きます。', 'Cuco va a sacar un libro. El padre va a ver una película.', { label: TAKE }),
  ],
  t07s4: [
    give('hotel templo escuela', { templo: '=お祭{まつ}り', hotel: '=パーティー' }, '', 'お祭{まつ}りは お寺{てら}で あります。パーティーは ホテルで あります。', 'La fiesta tradicional es en el templo. La fiesta es en el hotel.', { label: 'Lleva cada evento donde se celebra', why: 'Los eventos se celebran en un sitio con で.' }),
    give('parque empresa escuela', { escuela: '=テスト', parque: '=コンサート', empresa: '=会議{かいぎ}' }, '', 'テストは 学校{がっこう}で あります。コンサートは 公園{こうえん}で あります。会議{かいぎ}は 会社{かいしゃ}で あります。', 'El examen es en la escuela. El concierto es en el parque. La reunión es en la empresa.', { label: 'Lleva cada evento donde se celebra' }),
  ],
  t08s1: [
    give('casa hospital estacion', { estacion: 'yo', casa: 'madre' }, '', 'クコさんは 駅{えき}へ 行{い}きます。お母{かあ}さんは 家{いえ}へ 帰{かえ}ります。', 'Cuco va a la estación. La madre vuelve a casa.', { label: TAKE }),
    give('=1 =2 =3', { '=1': 'escuela', '=2': 'super', '=3': 'casa' }, 'hospital', '学校{がっこう}へ 行{い}きました。それから、スーパーへ 行{い}きました。そして、家{いえ}へ 帰{かえ}りました。', 'Fui a la escuela. Luego fui al supermercado. Y después volví a casa.', { label: 'Pon en orden los sitios a los que fue' }),
  ],
  t08s2: [
    give('tren bici coche bus', { bici: 'yo', bus: 'madre', tren: 'padre' }, '', 'クコさんは 自転車{じてんしゃ}で 行{い}きます。お母{かあ}さんは バスで 行{い}きます。お父{とう}さんは 電車{でんしゃ}で 行{い}きます。', 'Cuco va en bicicleta. La madre va en autobús. El padre va en tren.', { label: 'Sube a cada uno a su transporte', why: 'El medio de transporte va con で.' }),
    give('bus coche tren', { coche: 'madre nino', tren: 'padre' }, '', 'お母{かあ}さんは 子{こ}どもと 車{くるま}で 行{い}きます。お父{とう}さんは 一人{ひとり}で 電車{でんしゃ}で 行{い}きます。', 'La madre va en coche con el niño. El padre va solo en tren.', { label: 'Sube a cada uno a su transporte', why: 'と es con quién y 一人{ひとり}で, solo.' }),
  ],
  t08s3: [
    give('_1 estacion _2', { _1: 'hospital', _2: 'banco' }, '', '駅{えき}の 右{みぎ}に 銀行{ぎんこう}が あります。駅{えき}の 左{ひだり}に 病院{びょういん}が あります。', 'A la derecha de la estación hay un banco. A la izquierda de la estación hay un hospital.', { label: 'Coloca los edificios en la calle' }),
    give('biblioteca _1 parque _2', { _1: 'super', _2: 'banco' }, 'hospital', 'スーパーは 図書館{としょかん}と 公園{こうえん}の 間{あいだ}に あります。銀行{ぎんこう}も 公園{こうえん}の となりに あります。', 'El supermercado está entre la biblioteca y el parque. El banco también está al lado del parque.', { label: 'Coloca los edificios en la calle', why: '間{あいだ} es «entre» y となり, «al lado».' }),
    find('parque', 'bici', '木{き}と 車{くるま}の 間{あいだ}に あります。どれですか。', 'Está entre el árbol y el coche. ¿Cuál es?', { why: 'AとBの 間{あいだ} es «entre A y B».' }),
    find('cocina', 'platano', 'テーブルの 上{うえ}に あります。りんごの 右{みぎ}に あります。どれですか。', 'Está encima de la mesa. Está a la derecha de la manzana. ¿Cuál es?', { why: '右{みぎ} es «derecha».' }),
    find('cuarto', 'paraguas', 'ベッドと ドアの 間{あいだ}に あります。どれですか。', 'Está entre la cama y la puerta. ¿Cuál es?', { why: 'AとBの 間{あいだ} es «entre A y B».' }),
  ],
  t08s4: [
    put('maleta', 'paraguas abrigo', 'gafasSol camara', '雨{あめ}ですから、かさを 持{も}って 行{い}きます。寒{さむ}いですから、コートも 持{も}って 行{い}きます。', 'Como llueve, llevo un paraguas. Como hace frío, también llevo un abrigo.', { label: 'Haz la maleta', why: 'から da la razón.' }),
    put('maleta', 'sombrero gafasSol', 'abrigo', '暑{あつ}いですから、コートは いりません。ぼうしと サングラスを 持{も}って 行{い}きます。', 'Como hace calor, no hace falta abrigo. Llevo un sombrero y gafas de sol.', { label: 'Haz la maleta', why: 'いりません es «no hace falta».' }),
  ],
  t09s1: [
    pay(350, '500 100 100 100 50 10', '三百{さんびゃく}五十円{ごじゅうえん}です。', 'Son 350 yenes.'),
    pay(1200, '1000 500 100 100 50', '千{せん}二百円{にひゃくえん}です。', 'Son 1200 yenes.'),
  ],
  t09s2: [
    put('cesta', 'manzana manzana manzana', 'manzana mandarina', 'りんごを 三{みっ}つ ください。', 'Tres manzanas, por favor.', { why: '三{みっ}つ es «tres» para contar cosas.' }),
    put('cesta', 'agua agua libro', 'agua libro', '水{みず}を 二本{にほん}と、本{ほん}を 一冊{いっさつ} ください。', 'Dos botellas de agua y un libro, por favor.', { why: '〜本{ほん} cuenta cosas alargadas, como botellas, y 〜冊{さつ}, libros.' }),
  ],
  t09s3: [
    put('cesta', 'panuelos', 'pan leche camisa', 'ティッシュを ください。', 'Pañuelos, por favor.', { label: 'Añade a la compra lo que piden' }),
    put('cesta', 'gafas agua', 'reloj zumo', '新{あたら}しい めがねが ほしいです。時計{とけい}は いりません。それから、水{みず}も ください。', 'Quiero unas gafas nuevas. No necesito reloj. Y también agua, por favor.', { label: 'Añade a la compra lo que piden', why: 'ほしいです es «quiero».' }),
  ],
  t09s4: [
    give('padre profesora madre', { madre: 'flor', profesora: 'libro' }, 'corbata', 'お母{かあ}さんに 花{はな}を あげます。先生{せんせい}に 本{ほん}を あげます。', 'Le doy una flor a mi madre. Le doy un libro a la profesora.', { label: 'Reparte los regalos', why: 'に marca a quién se le da.' }),
    give('abuela nino', { nino: 'regalo', abuela: 'carta' }, '', '子{こ}どもは おばあさんに プレゼントを もらいました。おばあさんは 子{こ}どもに 手紙{てがみ}を もらいました。', 'El niño recibió un regalo de la abuela. La abuela recibió una carta del niño.', { label: 'Da a cada uno lo que recibió', why: 'もらいました es «recibió»: con に va quien lo da.' }),
  ],
  t10s1: [
    give(`=Le_gustó =No_le_gustó`, { '=Le_gustó': 'sushi ramen', '=No_le_gustó': 'curry' }, '', 'すしは おいしかったです。カレーは おいしくなかったです。ラーメンは とても おいしかったです。', 'El sushi estaba bueno. El curry no estaba bueno. El ramen estaba muy bueno.', { label: '¿Qué le gustó?', why: 'おいしくなかったです es «no estaba bueno».' }),
    give('=昨日{きのう} =今日{きょう}', { '=昨日{きのう}': 'frio', '=今日{きょう}': 'calor' }, 'lluvia', '昨日{きのう}は 寒{さむ}かったです。今日{きょう}は 暑{あつ}いです。', 'Ayer hizo frío. Hoy hace calor.', { label: 'Pon el tiempo de cada día' }),
  ],
  t10s2: [
    put('bandeja', 'te', 'cafe zumo', 'コーヒーより お茶{ちゃ}の ほうが 好{す}きです。', 'Me gusta más el té que el café.', { label: 'Sirve lo que prefiere', why: 'El que gana lleva の ほうが y el otro, より.' }),
    give('=El_más_barato =El_del_medio =El_más_caro', { '=El_más_barato': 'manzana', '=El_del_medio': 'platano', '=El_más_caro': 'melon' }, '', 'バナナは りんごより 高{たか}いです。メロンは バナナより 高{たか}いです。', 'Los plátanos son más caros que las manzanas. El melón es más caro que los plátanos.', { label: 'Ordena por precio', why: 'AはBより 高{たか}い: A es más caro que B.' }),
  ],
  t10s3: [
    put('bandeja', 'ramen zumo', 'cerveza sushi', 'ラーメンが 食{た}べたいです。ジュースも 飲{の}みたいです。ビールは 飲{の}みたくないです。', 'Quiero comer ramen. También quiero beber zumo. No quiero beber cerveza.', { label: 'Sirve lo que quiere', why: '飲{の}みたくないです es «no quiero beber».' }),
    give('cama montana cine mar', { montana: 'yo', mar: 'madre', cama: 'padre' }, '', 'クコさんは 山{やま}に 登{のぼ}りたいです。お母{かあ}さんは 海{うみ}で 泳{およ}ぎたいです。お父{とう}さんは 寝{ね}たいです。', 'Cuco quiere subir a la montaña. La madre quiere nadar en el mar. El padre quiere dormir.', { label: 'Lleva a cada uno adonde quiere' }),
  ],
  t10s4: [
    cook('olla', 'carne patata zanahoria', 'tomate', 'まず、肉{にく}を 入{い}れます。それから、じゃがいもを 入{い}れます。そして、にんじんを 入{い}れます。', 'Primero echo la carne. Luego, las patatas. Y después, la zanahoria.', { label: 'Cocina el curry en orden', why: 'まず es «primero», それから «luego» y そして «y después».' }),
    put('bandeja', 'pan huevo', 'leche', 'パンは 食{た}べますが、牛乳{ぎゅうにゅう}は 飲{の}みません。それから、卵{たまご}も 食{た}べます。', 'Como pan, pero no bebo leche. Y también como huevo.', { label: 'Prepara el desayuno', why: 'が une dos frases con «pero».' }),
  ],
  t11s1: [
    room({ lampara: 0, ventana: 0, puerta: 0 }, { ventana: 1, lampara: 1 }, '窓{まど}を 開{あ}けて、電気{でんき}を つけて ください。', 'Abre la ventana y enciende la luz.'),
    room({ libro: 0, tele: 1, lampara: 1 }, { tele: 0, libro: 1 }, 'テレビを 消{け}して、本{ほん}を 開{あ}けて ください。', 'Apaga la tele y abre el libro.'),
  ],
  t11s2: [
    room({ puerta: 0, ventana: 0, nevera: 0 }, { ventana: 1 }, '窓{まど}を 開{あ}けて ください。', 'Abre la ventana, por favor.', { why: '窓{まど} es ventana y ドア, puerta.' }),
    room({ ventana: 1, puerta: 1, lampara: 1 }, { puerta: 0, lampara: 0 }, 'ドアを 閉{し}めて ください。電気{でんき}も 消{け}して ください。', 'Cierra la puerta. Apaga también la luz.', { why: '閉{し}めて es «cierra» y 消{け}して, «apaga».' }),
  ],
  t11s3: [
    give(`${NO} ${YES}`, { [YES]: 'agua camara', [NO]: 'hamburguesa' }, '', 'ここで 食{た}べては いけません。水{みず}は 飲{の}んでも いいです。写真{しゃしん}を 撮{と}っても いいです。', 'Aquí no se puede comer. Se puede beber agua. Se pueden hacer fotos.', { label: '¿Qué se puede hacer aquí?', why: '〜ては いけません prohíbe y 〜ても いいです da permiso.' }),
    put('bandeja', 'zumo tarta', 'cerveza vino', '子{こ}どもは お酒{さけ}を 飲{の}んでは いけません。ジュースは 飲{の}んでも いいです。ケーキも 食{た}べても いいです。', 'Los niños no pueden beber alcohol. Pueden beber zumo. También pueden comer tarta.', { label: 'Sirve al niño lo que puede tomar' }),
  ],
  t11s4: [
    cook('bol', 'fideos chashu huevo', 'nori maiz', 'ラーメンを 作{つく}りましょう。まず、めんを 入{い}れて ください。それから、チャーシューを 入{い}れて、最後{さいご}に 卵{たまご}を 入{い}れて ください。', 'Vamos a hacer ramen. Primero pon los fideos. Luego pon el cerdo y, al final, el huevo.', { label: 'Prepara el ramen en orden', why: 'まず es «primero» y 最後{さいご}に, «al final».' }),
    cook('bol', 'fideos nori cebolleta', 'huevo seta', 'めんを 入{い}れてから、のりを 入{い}れて ください。ねぎは いちばん 最後{さいご}です。', 'Pon el nori después de poner los fideos. La cebolleta es lo último.', { label: 'Prepara el ramen en orden', why: '〜てから es «después de»: primero, los fideos.' }),
  ],
  t12s1: [
    room({ lampara: 1, ventana: 0, puerta: 0 }, { lampara: 0 }, '窓{まど}を 開{あ}けないで ください。電気{でんき}を 消{け}して ください。', 'No abras la ventana. Apaga la luz.', { why: '〜ないで ください pide que no se haga.' }),
    put('maleta', 'pasaporte billete', 'camara', 'パスポートと 切符{きっぷ}を 持{も}って 行{い}かなければ なりません。カメラは 持{も}って 行{い}かなくても いいです。', 'Hay que llevar el pasaporte y el billete. No hace falta llevar la cámara.', { label: 'Mete en la maleta lo que es obligatorio', why: '〜なければ なりません es obligación y 〜なくても いいです, «no hace falta».' }),
  ],
  t12s2: [
    give('tocar piano coche', { piano: '=田中{たなか}さん', coche: '=山田{やまだ}さん' }, '', '田中{たなか}さんは ピアノを 弾{ひ}く ことが できます。山田{やまだ}さんは 車{くるま}を 運転{うんてん}する ことが できます。', 'Tanaka sabe tocar el piano. Yamada sabe conducir.', { label: 'Pon cada nombre en lo que sabe hacer' }),
    give(`${YES} ${NO}`, { [YES]: 'camara', [NO]: 'bici helado' }, '', 'ここで 写真{しゃしん}を 撮{と}る ことが できます。自転車{じてんしゃ}に 乗{の}る ことは できません。アイスを 食{た}べる ことも できません。', 'Aquí se pueden hacer fotos. No se puede ir en bicicleta. Tampoco se puede comer helado.', { label: '¿Qué se puede hacer aquí?' }),
  ],
  t12s3: [
    give('=1 =2 =3', { '=1': 'dientes', '=2': 'leer', '=3': 'dormir' }, '', '寝{ね}る 前{まえ}に、本{ほん}を 読{よ}みます。本{ほん}を 読{よ}む 前{まえ}に、歯{は}を 磨{みが}きます。', 'Antes de dormir, leo. Antes de leer, me cepillo los dientes.', { label: ORDER, why: '前{まえ}に es «antes de»: lo que va delante ocurre después.' }),
    give('=1 =2 =3', { '=1': 'manos', '=2': 'comer', '=3': 'platos' }, '', 'ご飯{はん}を 食{た}べる 前{まえ}に、手{て}を 洗{あら}います。ご飯{はん}を 食{た}べてから、お皿{さら}を 洗{あら}います。', 'Antes de comer, me lavo las manos. Después de comer, lavo los platos.', { label: ORDER }),
  ],
  t13s1: [
    give(`${YES} ${NO}`, { [YES]: 'caballo', [NO]: 'avion barco' }, '', '馬{うま}に 乗{の}った ことが あります。飛行機{ひこうき}に 乗{の}った ことは ありません。船{ふね}に 乗{の}った ことも ありません。', 'He montado a caballo. No he ido en avión. Tampoco he ido en barco.', { label: '¿Lo ha probado alguna vez?', why: '〜た ことが あります es «lo he hecho alguna vez».' }),
    give('india francia italia', { francia: 'yo', india: 'madre' }, '', 'クコさんは フランスへ 行{い}った ことが あります。お母{かあ}さんは インドへ 行{い}った ことが あります。', 'Cuco ha estado en Francia. Su madre ha estado en India.', { label: 'Lleva a cada uno al país en el que ha estado' }),
  ],
  t13s2: [
    give('=日曜日{にちようび}', { '=日曜日{にちようび}': 'leer musica' }, 'tele futbol', '日曜日{にちようび}は 本{ほん}を 読{よ}んだり、音楽{おんがく}を 聞{き}いたり します。テレビは 見{み}ません。', 'Los domingos leo, escucho música y cosas así. No veo la tele.', { label: 'Pon lo que hace los domingos', why: '〜たり 〜たり します da ejemplos de lo que se hace.' }),
    give('parque', { parque: 'correr foto' }, 'nadar dormir', '公園{こうえん}で 走{はし}ったり、写真{しゃしん}を 撮{と}ったり しました。', 'En el parque corrí, hice fotos y cosas así.', { label: 'Pon lo que hizo en el parque' }),
  ],
  t13s3: [
    room({ ventana: 1, lampara: 0, puerta: 1 }, { ventana: 0, lampara: 1 }, '寒{さむ}く なりました。窓{まど}を 閉{し}めて ください。暗{くら}く なりましたから、電気{でんき}も つけて ください。', 'Ha empezado a hacer frío. Cierra la ventana. Como ha oscurecido, enciende también la luz.', { why: '〜く なりました dice que algo ha cambiado.' }),
    give('oficinista medico profesora', { medico: '=田中{たなか}さん', profesora: '=山田{やまだ}さん' }, '', '田中{たなか}さんは 医者{いしゃ}に なりました。山田{やまだ}さんは 先生{せんせい}に なりました。', 'Tanaka se ha hecho médico. Yamada se ha hecho profesora.', { label: 'Pon cada nombre en lo que ha llegado a ser', why: '〜に なりました es «se ha hecho».' }),
  ],
  t13s4: [
    room({ ventana: 0, tele: 0, lampara: 1 }, { ventana: 1 }, '窓{まど}、開{あ}けて。テレビは つけないで。', 'Abre la ventana. No enciendas la tele.', { why: 'Entre amigos se quita ください.' }),
    put('bandeja', 'te tarta', 'cerveza', 'ビール、飲{の}む？ — ううん、飲{の}まない。お茶{ちゃ}を 飲{の}む。— ケーキは？ — うん、食{た}べる。', '¿Bebes cerveza? — No. Bebo té. — ¿Y tarta? — Sí, como.', { label: 'Sirve lo que quiere', why: 'うん es «sí» y ううん, «no».' }),
  ],
  t14s1: [
    put('cesta', 'cebolleta huevo', 'pescado tomate', 'お母{かあ}さんは ねぎを 買{か}うと 言{い}いました。お父{とう}さんは 卵{たまご}も 買{か}うと 言{い}いました。', 'La madre dijo que compraría cebolleta. El padre dijo que también compraría huevos.', { label: 'Mete en la cesta lo que han dicho', why: '〜と 言{い}いました cuenta lo que alguien dijo.' }),
    give('madre yo', { yo: 'perro', madre: 'gato' }, 'conejo', 'クコさんは 犬{いぬ}が 一番{いちばん} かわいいと 思{おも}って います。お母{かあ}さんは ねこが 一番{いちばん} かわいいと 言{い}いました。', 'Cuco cree que los perros son los más monos. La madre dijo que los más monos son los gatos.', { label: 'Da a cada uno su animal preferido', why: '〜と 思{おも}って います es lo que alguien piensa.' }),
  ],
  t14s2: [
    give('telefono leer nadar', { leer: 'te', telefono: 'agua' }, 'cerveza', '本{ほん}を 読{よ}んで いる 人{ひと}に お茶{ちゃ}を あげて ください。電話{でんわ}で 話{はな}して いる 人{ひと}に 水{みず}を あげて ください。', 'Da té a la persona que está leyendo. Da agua a la persona que está hablando por teléfono.', { why: 'La descripción va delante de 人{ひと}.' }),
    give('dormir cantar correr', { cantar: 'flor', correr: 'toalla' }, 'llave', '歌{うた}って いる 人{ひと}に 花{はな}を あげて ください。走{はし}って いる 人{ひと}に タオルを あげて ください。', 'Da una flor a la persona que está cantando. Da una toalla a la persona que está corriendo.'),
    find('cuarto', 'gato', 'ベッドの 上{うえ}で 寝{ね}て いる 動物{どうぶつ}は どれですか。', '¿Cuál es el animal que duerme encima de la cama?', { why: 'La frase que describe al animal va delante de 動物{どうぶつ}.' }),
  ],
  t14s3: [
    give('calor lluvia frio', { lluvia: 'paraguas', frio: 'abrigo', calor: 'helado' }, '', '雨{あめ}の とき、かさを 使{つか}います。寒{さむ}い とき、コートを 着{き}ます。暑{あつ}い とき、アイスを 食{た}べます。', 'Cuando llueve, uso paraguas. Cuando hace frío, me pongo un abrigo. Cuando hace calor, como helado.', { label: 'Pon cada cosa con su tiempo', why: 'とき es «cuando».' }),
    room({ ventilador: 0, puerta: 0, ventana: 0 }, { ventilador: 1 }, '暑{あつ}い ときは、扇風機{せんぷうき}を つけて ください。ドアを 開{あ}けると、虫{むし}が 入{はい}りますから、開{あ}けないで ください。', 'Cuando haga calor, enciende el ventilador. Si se abre la puerta entran bichos, así que no la abras.', { why: '〜と es «si…», con una consecuencia segura.' }),
  ],
  t14s4: [
    give('madre yo', { yo: 'tarta', madre: 'flor' }, '', 'お母{かあ}さんは クコさんに ケーキを 作{つく}って あげました。クコさんは お母{かあ}さんに 花{はな}を 買{か}って あげました。', 'La madre le hizo una tarta a Cuco. Cuco le compró una flor a su madre.', { label: 'Da a cada uno lo que recibió', why: 'に marca a quién se le hace el favor.' }),
    give('yo profesora', { yo: 'libro', profesora: 'boli' }, 'llave', 'クコさんは 先生{せんせい}に 本{ほん}を 貸{か}して もらいました。先生{せんせい}は クコさんに ペンを 貸{か}して もらいました。', 'La profesora le prestó un libro a Cuco. Cuco le prestó un boli a la profesora.', { label: 'Da a cada uno lo que recibió', why: 'Con 〜て もらいました, に marca a quien hace el favor.' }),
  ],
  t14s5: [
    room({ ventana: 1, puerta: 1, lampara: 0 }, { ventana: 0 }, '雨{あめ}が 降{ふ}ったら、窓{まど}を 閉{し}めて ください。— 今{いま}、雨{あめ}が 降{ふ}って います。', 'Si llueve, cierra la ventana. — Ahora está lloviendo.', { why: 'Como llueve, hay que hacerlo.' }),
    room({ ventana: 1, lampara: 0, tele: 0 }, { lampara: 1 }, '寒{さむ}くても、窓{まど}を 閉{し}めないで ください。暗{くら}く なったら、電気{でんき}を つけて ください。— もう 暗{くら}いです。', 'Aunque haga frío, no cierres la ventana. Si oscurece, enciende la luz. — Ya está oscuro.', { why: '〜ても es «aunque» y 〜たら, «si» o «cuando».' }),
  ],
  t15s1: [
    put('bandeja', 'te', 'cerveza hielo helado', 'のどが 痛{いた}いんです。温{あたた}かい 飲{の}み物{もの}が 飲{の}みたいんです。', 'Es que me duele la garganta. Quiero beber algo caliente.', { label: 'Dale lo que necesita', why: '温{あたた}かい 飲{の}み物{もの} es una bebida caliente. 〜んです da explicaciones.' }),
    give('madre padre yo', { yo: 'gafas', madre: 'abrigo' }, 'hielo', 'クコさんは 目{め}が 悪{わる}いんです。お母{かあ}さんは 寒{さむ}いんです。', 'Es que Cuco no ve bien. Es que la madre tiene frío.', { label: 'Da a cada uno lo que necesita', why: '目{め}が 悪{わる}い es ver mal.' }),
  ],
  t15s2: [
    room({ tele: 1, ventana: 1, puerta: 1 }, { ventana: 0, tele: 0 }, 'すみませんが、窓{まど}を 閉{し}めて いただけませんか。テレビも 消{け}して いただけませんか。', 'Perdone, ¿podría cerrar la ventana? ¿Podría apagar también la tele?', { why: '〜て いただけませんか pide un favor con mucha cortesía.' }),
    give('medico profesora padre', { profesora: 'carta', medico: 'llave' }, '', 'すみませんが、先生{せんせい}に 手紙{てがみ}を 渡{わた}して いただけませんか。医者{いしゃ}に かぎを 渡{わた}して いただけませんか。', 'Perdone, ¿podría entregarle una carta a la profesora? ¿Podría entregarle una llave al médico?', { label: 'Entrega cada cosa' }),
  ],
  t15s3: [
    give('ventana', { ventana: 'montana luna' }, 'mar', '窓{まど}から 山{やま}が 見{み}えます。月{つき}も 見{み}えます。海{うみ}は 見{み}えません。', 'Desde la ventana se ve la montaña. También se ve la luna. No se ve el mar.', { label: 'Pon lo que se ve por la ventana', why: '見{み}えます es «se ve».' }),
    put('plato', 'pescado verdura', 'carne jamon', '肉{にく}が 食{た}べられません。ハムも だめです。魚{さかな}と 野菜{やさい}は 食{た}べられます。', 'No puedo comer carne. El jamón tampoco. Sí puedo comer pescado y verdura.', { label: 'Sirve lo que puede comer', why: '食{た}べられます es «puedo comer».' }),
  ],
  t16s1: [
    give('yo', { yo: 'cafe libro' }, 'te camara', 'クコさんは コーヒーを 飲{の}みながら、本{ほん}を 読{よ}んで います。', 'Cuco lee un libro mientras bebe café.', { label: 'Dale lo que está usando', why: '〜ながら une dos cosas que se hacen a la vez.' }),
    put('cesta', 'paraguas', 'bolso zapatos', 'かばんは 高{たか}いし、重{おも}いし、買{か}いません。くつも 高{たか}いです。かさは 安{やす}いし、軽{かる}いし、買{か}います。', 'El bolso es caro y pesa: no lo compro. Los zapatos también son caros. El paraguas es barato y ligero: lo compro.', { label: 'Mete en la cesta lo que compra', why: '〜し enumera razones.' }),
  ],
  t16s2: [
    room({ ventana: 0, lampara: 1, puerta: 0 }, { ventana: 1, lampara: 0 }, '窓{まど}が 開{あ}いて います。電気{でんき}が 消{き}えて います。ドアが 閉{し}まって います。', 'La ventana está abierta. La luz está apagada. La puerta está cerrada.', { label: 'Deja la habitación como dice', why: '〜て います dice cómo está algo.' }),
    give('silla mesa pared', { mesa: 'flor', pared: 'calendario' }, 'zapatos', 'テーブルの 上{うえ}に 花{はな}が 置{お}いて あります。壁{かべ}に カレンダーが かけて あります。', 'Hay una flor puesta en la mesa. Hay un calendario colgado en la pared.', { label: 'Deja la habitación como dice', why: '〜て あります dice que alguien lo dejó así.' }),
    find('cocina', 'bolsa', 'テーブルの 下{した}に 置{お}いて あります。どれですか。', 'Está puesto debajo de la mesa. ¿Cuál es?', { why: '置{お}いて あります dice que alguien lo ha dejado ahí.' }),
  ],
  t16s3: [
    put('nevera', 'cerveza tarta', 'sombrero libro', 'パーティーの 前{まえ}に、ビールを 冷蔵庫{れいぞうこ}に 入{い}れて おいて ください。ケーキも お願{ねが}いします。', 'Antes de la fiesta, deja la cerveza en la nevera. La tarta también, por favor.', { label: 'Prepara la fiesta', why: '〜て おいて ください pide dejarlo hecho de antemano.' }),
    put('maleta', 'pasaporte mapa', 'camara', 'パスポートと 地図{ちず}を 入{い}れて おきます。カメラは 壊{こわ}れて しまいましたから、入{い}れません。', 'Dejo metidos el pasaporte y el mapa. La cámara se me ha roto, así que no la meto.', { label: 'Haz la maleta', why: '〜て しまいました es algo que ha pasado y da pena.' }),
  ],
  t17s1: [
    room({ cortina: 0, tele: 1, puerta: 0 }, { cortina: 1, tele: 0 }, 'カーテンを 開{あ}けよう。テレビを 消{け}そう。', 'Vamos a abrir la cortina. Vamos a apagar la tele.', { why: '開{あ}けよう y 消{け}そう son la forma volitiva: «vamos a…».' }),
    put('cesta', 'carne patata zanahoria', 'pescado', '今日{きょう}は カレーを 作{つく}ろうと 思{おも}って います。肉{にく}と じゃがいもと にんじんを 買{か}おう。', 'Hoy pienso hacer curry. Voy a comprar carne, patatas y zanahorias.', { label: 'Haz la compra' }),
  ],
  t17s2: [
    day(10, 4, 31, 25, '二十五日{にじゅうごにち}に 京都{きょうと}へ 行{い}く 予定{よてい}です。', 'Tengo previsto ir a Kioto el día 25.', { why: '予定{よてい} es un plan ya previsto.' }),
    give('=夏休{なつやす}み', { '=夏休{なつやす}み': 'montana acampar' }, 'mar', '夏休{なつやす}みは 山{やま}に 登{のぼ}る つもりです。キャンプも する つもりです。海{うみ}へは 行{い}かない つもりです。', 'En las vacaciones de verano pienso subir a la montaña. También pienso acampar. No pienso ir al mar.', { label: 'Pon lo que piensa hacer en verano', why: '〜ない つもりです es lo que no se piensa hacer.' }),
  ],
  t17s3: [
    put('mochila', 'paraguas', 'gafasSol camara', '明日{あした}は 雨{あめ}が 降{ふ}るでしょう。かさを 持{も}って 行{い}った ほうが いいです。サングラスは いらないでしょう。', 'Mañana seguramente llueva. Es mejor que lleves paraguas. Las gafas de sol no harán falta.', { label: 'Sigue el consejo', why: '〜た ほうが いいです aconseja.' }),
    put('bandeja', 'agua', 'cerveza helado', '熱{ねつ}が ありますから、水{みず}を 飲{の}んだ ほうが いいです。ビールは 飲{の}まない ほうが いいです。アイスも 食{た}べない ほうが いいです。', 'Como tienes fiebre, es mejor que bebas agua. Es mejor que no bebas cerveza. Tampoco comas helado.', { label: 'Sigue el consejo', why: '〜ない ほうが いいです aconseja no hacerlo.' }),
  ],
  t18s1: [
    room({ puerta: 0, ventana: 1, lampara: 1 }, { ventana: 0, lampara: 0 }, '窓{まど}を 閉{し}めろ！ 電気{でんき}を 消{け}せ！', '¡Cierra la ventana! ¡Apaga la luz!', { why: '閉{し}めろ y 消{け}せ son órdenes directas.' }),
    room({ tele: 1, puerta: 0, ventana: 0 }, { tele: 0 }, 'ドアを 開{あ}けるな！ テレビを 消{け}せ！', '¡No abras la puerta! ¡Apaga la tele!', { why: '開{あ}けるな prohíbe.' }),
  ],
  t18s2: [
    give('caja maleta', { caja: 'libro revista', maleta: 'camisa pantalon' }, '', '箱{はこ}に 「本{ほん}と 雑誌{ざっし}」と 書{か}いて あります。スーツケースに 「服{ふく}」と 書{か}いて あります。', 'En la caja pone «libros y revistas». En la maleta pone «ropa».', { label: 'Guarda cada cosa donde pone', why: '〜と 書{か}いて あります es «pone…».' }),
    give('=No_entres =Sal_por_aquí =Pide_aquí', { '=Sal_por_aquí': '=出口{でぐち}', '=No_entres': '=立入禁止{たちいりきんし}' }, '=入口{いりぐち}', '「出口{でぐち}」は ここから 出{で}ろと いう 意味{いみ}です。「立入禁止{たちいりきんし}」は 入{はい}るなと いう 意味{いみ}です。', '«出口» significa «sal por aquí». «立入禁止» significa «no entres».', { label: 'Pon cada cartel en su significado', why: '〜と いう 意味{いみ}です explica qué significa algo.' }),
  ],
  t18s3: [
    cook('bol', 'fideos huevo nori', 'maiz', '言{い}う とおりに 作{つく}って ください。めんを 入{い}れた あとで、卵{たまご}を 入{い}れます。卵{たまご}を 入{い}れた あとで、のりを 入{い}れます。', 'Prepáralo tal como te digo. Después de poner los fideos, se pone el huevo. Después de poner el huevo, se pone el nori.', { label: 'Prepara el ramen en orden', why: '〜た あとで es «después de».' }),
    give('=1 =2 =3', { '=1': 'comer', '=2': 'platos', '=3': 'dientes' }, '', '歯{は}を 磨{みが}くのは、お皿{さら}を 洗{あら}った あとです。お皿{さら}を 洗{あら}うのは、ご飯{はん}を 食{た}べた あとです。', 'Me cepillo los dientes después de lavar los platos. Lavo los platos después de comer.', { label: ORDER }),
  ],
  t19s1: [
    room({ ventana: 0, puerta: 0, tele: 0 }, { ventana: 1 }, '寒{さむ}ければ、ドアを 閉{し}めて ください。暑{あつ}ければ、窓{まど}を 開{あ}けて ください。— とても 暑{あつ}いです。', 'Si tienes frío, cierra la puerta. Si tienes calor, abre la ventana. — Tengo mucho calor.', { why: '暑{あつ}ければ es «si hace calor».' }),
    put('cesta', 'manzana te', 'platano cafe', '果物{くだもの}なら、りんごが いいです。飲{の}み物{もの}なら、お茶{ちゃ}が いいです。', 'Si es fruta, mejor manzanas. Si es bebida, mejor té.', { label: 'Compra lo que recomienda', why: 'なら es «si se trata de…».' }),
  ],
  t19s2: [
    room({ lampara: 0, ventana: 1, puerta: 1 }, { lampara: 1, ventana: 0 }, 'よく 見{み}えるように、電気{でんき}を つけて ください。雨{あめ}が 入{はい}らないように、窓{まど}を 閉{し}めて ください。', 'Enciende la luz para que se vea bien. Cierra la ventana para que no entre la lluvia.', { why: '〜ように es «para que».' }),
    put('mochila', 'mascarilla abrigo', 'gafasSol camara', '風邪{かぜ}を ひかないように、マスクと コートを 持{も}って 行{い}って ください。', 'Llévate una mascarilla y un abrigo para no resfriarte.', { label: 'Mete en la mochila lo que dice' }),
  ],
  t19s3: [
    give('piano cantar nadar', { nadar: '=田中{たなか}さん', piano: '=山田{やまだ}さん' }, '', '田中{たなか}さんは 泳{およ}げるように なりました。山田{やまだ}さんは ピアノが 弾{ひ}けるように なりました。', 'Tanaka ya sabe nadar. Yamada ya sabe tocar el piano.', { label: 'Pon cada nombre en lo que ha aprendido', why: '〜ように なりました es llegar a poder hacer algo.' }),
    put('plato', 'verdura', 'tarta chocolate caramelo', '毎日{まいにち} 野菜{やさい}を 食{た}べるように して います。甘{あま}い 物{もの}は 食{た}べないように して います。', 'Procuro comer verdura todos los días. Procuro no comer dulces.', { label: 'Sirve lo que procura comer', why: '〜ように して います es «procuro…».' }),
  ],
  t20s1: [
    give('perro conejo gato', { gato: 'pescado', perro: 'zapatos' }, '', 'ねこに 魚{さかな}を 食{た}べられました。犬{いぬ}に くつを 取{と}られました。', 'El gato se me comió el pescado. El perro me quitó los zapatos.', { label: 'Pon cada cosa con quien se la llevó', why: 'En la pasiva, に marca a quien lo hizo.' }),
    give('madre perro padre nino', { nino: 'camara', perro: 'tarta' }, '', 'お父{とう}さんは 子{こ}どもに カメラを 壊{こわ}されました。お母{かあ}さんは 犬{いぬ}に ケーキを 食{た}べられました。', 'Al padre el niño le rompió la cámara. A la madre el perro se le comió la tarta.', { label: 'Pon cada cosa con el culpable', why: 'に marca a quien lo hizo; は, a quien lo sufrió.' }),
  ],
  t20s2: [
    day(7, 4, 31, 15, 'お祭{まつ}りは 七月{しちがつ} 十五日{じゅうごにち}に 行{おこな}われます。', 'La fiesta se celebra el 15 de julio.', { why: '行{おこな}われます es «se celebra».' }),
    give('queso mermelada pan', { mermelada: 'fresa', queso: 'leche' }, 'limon', 'ジャムは いちごから 作{つく}られます。チーズは 牛乳{ぎゅうにゅう}から 作{つく}られます。', 'La mermelada se hace con fresas. El queso se hace con leche.', { label: 'Pon con qué se hace cada cosa', why: '作{つく}られます es «se hace».' }),
  ],
  t20s3: [
    give('cantar cocinar pintar', { pintar: '=田中{たなか}さん', cocinar: '=山田{やまだ}さん' }, '', '田中{たなか}さんは 絵{え}を かくのが 好{す}きです。山田{やまだ}さんは 料理{りょうり}を 作{つく}るのが 上手{じょうず}です。', 'A Tanaka le gusta dibujar. A Yamada se le da bien cocinar.', { label: 'Pon cada nombre en lo suyo', why: 'の convierte la acción en un nombre.' }),
    put('cesta', 'leche', 'huevo pan', '牛乳{ぎゅうにゅう}を 買{か}うのを 忘{わす}れました。卵{たまご}と パンは もう 買{か}いました。', 'Se me olvidó comprar leche. Los huevos y el pan ya los compré.', { label: 'Compra lo que falta', why: '〜のを 忘{わす}れました es «se me olvidó…».' }),
  ],
  t21s1: [
    room({ ventana: 0, tele: 1, lampara: 1 }, { ventana: 1, tele: 0 }, '暑{あつ}いので、窓{まど}を 開{あ}けて ください。うるさいので、テレビを 消{け}して ください。', 'Como hace calor, abre la ventana. Como hay mucho ruido, apaga la tele.', { why: '〜ので da la razón.' }),
    give('tren bici bus', { bus: 'yo' }, '', '電車{でんしゃ}が 止{と}まったので、クコさんは バスで 行{い}きます。', 'Como el tren se ha parado, Cuco va en autobús.', { label: 'Sube a Cuco a su transporte' }),
  ],
  t21s2: [
    room({ nevera: 0, caja: 0, puerta: 0 }, { nevera: 1 }, '卵{たまご}が あるか どうか、冷蔵庫{れいぞうこ}を 開{あ}けて 見{み}て ください。', 'Abre la nevera y mira si hay huevos o no.', { why: '〜か どうか es «si… o no».' }),
    clock('5:00', '8:30', '映画{えいが}が 何時{なんじ}に 始{はじ}まるか、わかりますか。— 八時半{はちじはん}です。', '¿Sabes a qué hora empieza la película? — A las ocho y media.', { label: 'Pon la hora a la que empieza' }),
  ],
  t21s3: [
    room({ ventana: 1, puerta: 1, lampara: 0 }, { ventana: 0 }, '雨{あめ}が 降{ふ}りそうです。窓{まど}を 閉{し}めて ください。ドアは 開{あ}けて おいて ください。', 'Parece que va a llover. Cierra la ventana. La puerta déjala abierta.', { why: '〜そうです es «parece que va a…».' }),
    give('=田中{たなか}さん =山田{やまだ}さん', { '=田中{たなか}さん': 'abrigo', '=山田{やまだ}さん': 'agua' }, 'llave', '田中{たなか}さんは 寒{さむ}そうです。山田{やまだ}さんは のどが かわいて いるようです。', 'Tanaka parece que tiene frío. Yamada parece que tiene sed.', { label: 'Da a cada uno lo que necesita', why: 'のどが かわく es tener sed.' }),
  ],
  t22s1: [
    give('gato yo profesora', { yo: 'libro', gato: 'pescado' }, '', '先生{せんせい}は クコさんに 本{ほん}を くださいました。クコさんは ねこに 魚{さかな}を やりました。', 'La profesora le dio un libro a Cuco. Cuco le dio pescado al gato.', { label: 'Da a cada uno lo que recibió', why: 'くださいました es «dio», con respeto, y やりました se usa con animales.' }),
    give('yo profesora', { profesora: 'flor', yo: 'carta' }, '', 'クコさんは 先生{せんせい}に 花{はな}を さしあげました。そして、先生{せんせい}に 手紙{てがみ}を いただきました。', 'Cuco le dio flores a la profesora. Y recibió una carta de ella.', { label: 'Da a cada uno lo que recibió', why: 'さしあげました es dar y いただきました, recibir de alguien a quien se respeta.' }),
  ],
  t22s2: [
    room({ ventana: 0, lampara: 1, puerta: 0 }, { ventana: 1, lampara: 0 }, 'すみませんが、窓{まど}を 開{あ}けて くださいませんか。電気{でんき}も 消{け}して くださいませんか。', 'Perdone, ¿podría abrir la ventana? ¿Podría apagar también la luz?', { why: '〜て くださいませんか pide un favor con respeto.' }),
    give('nino profesora yo', { yo: 'diccionario', nino: 'libro' }, '', '先生{せんせい}は クコさんに 辞書{じしょ}を 貸{か}して くださいました。クコさんは 子{こ}どもに 本{ほん}を 読{よ}んで やりました。', 'La profesora le prestó un diccionario a Cuco. Cuco le leyó un libro al niño.', { label: 'Pon cada cosa con quien recibió el favor' }),
  ],
  t23s1: [
    give('madre perro nino', { nino: 'verdura', perro: 'agua' }, '', 'お母{かあ}さんは 子{こ}どもに 野菜{やさい}を 食{た}べさせます。犬{いぬ}に 水{みず}を 飲{の}ませます。', 'La madre hace que el niño coma verdura. Al perro le hace beber agua.', { label: 'Da a cada uno lo que toma', why: 'En la causativa, に marca a quien hace la acción.' }),
    give('oficinista profesora estudiante', { estudiante: 'libro', oficinista: 'carta' }, '', '先生{せんせい}は 学生{がくせい}に 本{ほん}を 読{よ}ませました。社長{しゃちょう}は 会社員{かいしゃいん}に 手紙{てがみ}を 書{か}かせました。', 'La profesora hizo que la estudiante leyera un libro. El presidente hizo que el oficinista escribiera una carta.', { label: 'Da a cada uno lo que usa' }),
  ],
  t23s2: [
    give('profesora yo hombre', { hombre: 'te', profesora: 'libro' }, 'cerveza', '社長{しゃちょう}は お茶{ちゃ}を 召{め}し上{あ}がります。先生{せんせい}は 本{ほん}を お読{よ}みに なります。', 'El presidente de la empresa toma té. La profesora lee un libro.', { label: 'Da a cada uno lo suyo. El presidente es el señor del traje', why: '召{め}し上{あ}がります es «comer» o «beber», con respeto.' }),
    clock('5:00', '3:00', 'お客様{きゃくさま}は 三時{さんじ}に いらっしゃいます。', 'El cliente viene a las tres.', { label: 'Pon la hora a la que viene', why: 'いらっしゃいます es «venir», con respeto.' }),
  ],
  t23s3: [
    give('mujer yo', { yo: 'te', mujer: 'cafe' }, '', '私{わたし}は お茶{ちゃ}を いただきます。お客様{きゃくさま}には コーヒーを お出{だ}しします。', 'Yo tomo té. A la clienta le sirvo café.', { label: 'Tú eres el chico y ella, la clienta. Sirve a cada uno lo suyo', why: 'いただきます es «tomar», con humildad.' }),
    clock('5:00', '10:00', '明日{あした}の 十時{じゅうじ}に 伺{うかが}います。', 'Iré mañana a las diez.', { label: 'Pon la hora a la que irá', why: '伺{うかが}います es «ir a verle», con humildad.' }),
  ],
  // Japonés de guerrilla
  t00s1: [
    give('=朝{あさ} =昼{ひる} =夜{よる}', { '=朝{あさ}': '=おはようございます', '=昼{ひる}': '=こんにちは', '=夜{よる}': '=こんばんは' }, '', '朝{あさ}、昼{ひる}、夜{よる}の あいさつは 何{なん}ですか。', '¿Cuáles son los saludos de la mañana, de mediodía y de la noche?', { label: 'Pon cada saludo en su momento: 朝 (mañana), 昼 (mediodía) y 夜 (noche)', why: 'おはようございます es «buenos días», こんにちは es «hola» o «buenas tardes» y こんばんは, «buenas noches» al llegar.' }),
    give('=1 =2 =3', { '=1': '=はじめまして。', '=2': '=クコです。', '=3': '=どうぞ_よろしく。' }, '=さようなら。', '自己紹介{じこしょうかい}を して ください。', 'Preséntate.', { label: 'Preséntate: pon las frases en orden', why: 'Se empieza con はじめまして, se dice el nombre y se acaba con どうぞ よろしく. さようなら es «adiós».' }),
  ],
  t00s2: [
    give('manchar regalar', { regalar: '=ありがとうございます。', manchar: '=ごめんなさい。' }, '=おはようございます。', '何{なん}と 言{い}いますか。', '¿Qué se dice?', { label: SAY, why: 'ありがとうございます da las gracias y ごめんなさい pide perdón.' }),
    give('asiento regalar', { asiento: '=どうぞ。', regalar: '=ありがとうございます。' }, '=さようなら。', '何{なん}と 言{い}いますか。', '¿Qué se dice?', { label: SAY, why: 'Con どうぞ se ofrece algo, como el asiento.' }),
  ],
  t00s3: [
    give('brindis comida', { comida: '=いただきます！', brindis: '=乾杯{かんぱい}！' }, '=ただいま！', '何{なん}と 言{い}いますか。', '¿Qué se dice?', { label: SAY, why: 'いただきます se dice antes de comer y 乾杯{かんぱい}, al brindar.' }),
    give('salir dormir volver', { volver: '=ただいま！', dormir: '=おやすみなさい。', salir: '=行{い}ってきます！' }, '', '何{なん}と 言{い}いますか。', '¿Qué se dice?', { label: `${SAY}: salir de casa, dormir y volver`, why: '行{い}ってきます se dice al salir, ただいま al volver y おやすみなさい al irse a dormir.' }),
  ],
  t00s4: [
    give('picante mono rico', { mono: '=かわいい！', rico: '=おいしい！', picante: '=辛{から}い！' }, '', '何{なん}と 言{い}いますか。', '¿Qué se dice?', { label: SAY, why: 'かわいい es «qué mono», おいしい «qué rico» y 辛{から}い, «cómo pica».' }),
    give('calor frio', { frio: '=寒{さむ}い！', calor: '=暑{あつ}い！' }, '=おいしい！', '何{なん}と 言{い}いますか。', '¿Qué se dice?', { label: SAY, why: '寒{さむ}い es «qué frío» y 暑{あつ}い, «qué calor».' }),
  ],
  t00s5: [
    put('cesta', 'panuelos agua', 'pan camisa', 'すみません、ティッシュと 水{みず}を ください。', 'Perdone, pañuelos y agua, por favor.', { label: 'Añade a la compra lo que piden' }),
    pay(800, '1000 500 100 100 100 50', '八百円{はっぴゃくえん}です。', 'Son 800 yenes.'),
  ],
  t00s6: [
    put('bandeja', 'ramen cerveza', 'sushi te', 'すみません、ラーメンと ビールを ください。', 'Perdone, un ramen y una cerveza, por favor.', { label: 'Sirve lo que piden' }),
    put('bol', 'fideos nori', 'huevo', '卵{たまご}アレルギーです。めんと のりを お願{ねが}いします。', 'Tengo alergia al huevo. Fideos y nori, por favor.', { label: 'Prepara su ramen' }),
  ],
  t00s7: [
    give('taxi tren bus', { tren: 'yo' }, '', '東京{とうきょう}まで 電車{でんしゃ}で 行{い}きます。', 'Voy a Tokio en tren.', { label: 'Sube a Cuco a su transporte' }),
    clock('5:00', '9:30', '電車{でんしゃ}は 九時半{くじはん}に 来{き}ます。', 'El tren llega a las nueve y media.', { label: 'Pon la hora a la que llega el tren', why: '半{はん} es «y media».' }),
  ],
  t00s8: [
    room({ ventana: 0, tele: 0 }, { ventana: 1 }, '窓{まど}を 開{あ}けても いいですか。— はい、どうぞ。— テレビを つけても いいですか。— すみません、だめです。', '¿Puedo abrir la ventana? — Sí, adelante. — ¿Puedo encender la tele? — Lo siento, no.', { label: 'Haz solo lo que te dejan hacer', why: 'はい、どうぞ da permiso y だめです lo niega.' }),
    give(`${YES} ${NO}`, { [YES]: 'camara', [NO]: 'hamburguesa' }, '', '写真{しゃしん}を 撮{と}っても いいですか。— はい、どうぞ。— ここで 食{た}べても いいですか。— いいえ、だめです。', '¿Puedo hacer fotos? — Sí, adelante. — ¿Puedo comer aquí? — No, no se puede.', { label: '¿Qué te dejan hacer?' }),
  ],
  t00s9: [
    give('yo', { yo: 'pasaporte llave' }, 'mapa camara', 'パスポートが ありません。かぎも ありません。助{たす}けて ください。', 'No tengo el pasaporte. Tampoco la llave. Ayúdeme, por favor.', { label: 'Dale lo que ha perdido' }),
    give('hotel hospital templo', { hospital: 'yo' }, '', 'おなかが 痛{いた}いです。病院{びょういん}へ 行{い}きます。', 'Me duele la barriga. Voy al hospital.', { label: 'Lleva a Cuco adonde necesita' }),
  ],
  t00s10: [
    put('bandeja', 'hamburguesa zumo', 'cafe helado', 'ご注文{ちゅうもん}は ハンバーガーと ジュースですね。', 'Ha pedido una hamburguesa y un zumo, ¿verdad?', { label: 'Pon en la bandeja lo que te van a dar' }),
    pay(1100, '1000 500 100 100 10', '千百円{せんひゃくえん}に なります。', 'Son 1100 yenes.'),
  ],
}
