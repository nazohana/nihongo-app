/**
 * La ruta del N5: cada tema es una zona del Japón feudal, inspirada en un sitio real, con su animal.
 * Mapas en public/ruta (scripts/ruta.py): uno por zona, que acaba en un río; al otro lado empieza la siguiente.
 */
export type Point = [number, number]
export interface Zone {
  /** Tema (data/topics) */
  topic: string
  /** Mapa: public/ruta/<id>-1.webp… */
  id: string
  /** Dónde está, en su rótulo */
  place: string
  /** «Conoce más de…» */
  name: string
  /** Animal de la zona: public/ruta/a-<animal>.webp. Marca la actividad de fuera del camino */
  animal: string
  /** Esa actividad: un tema de la misión semanal (content/cultura.txt) o, si no hay ninguno de la zona, una historieta o una canción */
  more: { mission: string } | { story: string } | { song: string }
  /** Dónde está el animal en el mapa de la zona */
  spot: Point
  /** Centro del camino en su mapa, de arriba abajo, de río a río. Lo escribe scripts/ruta.py */
  road: Point[]
  /** Nombre corto de cada subtema de gramática, en orden */
  steps: string[]
}

export const ZONE: Point = [1024, 1959]
/** Lo que se pisan dos mapas seguidos: el río es del de arriba y por debajo de su orilla asoma el siguiente */
export const OVER = 200
/** Alto que ocupa cada zona en el camino */
export const STEP = ZONE[1] - OVER
/** Entre qué alturas del mapa van los puntos: por arriba está el rótulo y por abajo, en el puente, el test */
export const FROM = 485, TO = 1800

export const ZONES: Zone[] = [
  { topic: 't01', id: 'edo', place: 'Edo, la vieja Tokio', name: 'Edo', more: { mission: 'maneki' }, animal: 'gato', steps: ['Soy, no soy…', 'También y de', 'Países y oficios', 'Saludos'],
    spot: [165, 1590], road: [[512, 100], [547, 144], [603, 227], [614, 308], [572, 379], [499, 439], [462, 502], [474, 577], [501, 657], [508, 738], [512, 820], [511, 899], [527, 974], [573, 1044], [590, 1113], [541, 1190], [462, 1258], [439, 1331], [499, 1406], [567, 1477], [571, 1554], [534, 1636], [496, 1714], [507, 1776], [512, 1859]] },
  { topic: 't02', id: 'nikko', place: 'Nikkō', name: 'Nikkō', more: { mission: 'jinja' }, animal: 'mono', steps: ['Esto, eso, aquello', 'Aquí, ahí, allí', '¿De quién es?'],
    spot: [165, 1590], road: [[512, 100], [446, 143], [459, 226], [535, 319], [593, 385], [592, 450], [541, 529], [496, 618], [501, 684], [512, 757], [512, 844], [515, 906], [579, 944], [602, 999], [556, 1082], [461, 1192], [414, 1268], [446, 1349], [537, 1428], [583, 1490], [565, 1573], [507, 1676], [493, 1746], [513, 1806], [512, 1859]] },
  { topic: 't03', id: 'akita', place: 'Akita', name: 'Akita', more: { mission: 'namahage' }, animal: 'perro', steps: ['Mi familia', 'Contar personas', 'Dónde vivo'],
    spot: [165, 1590], road: [[512, 100], [488, 144], [527, 225], [577, 305], [573, 377], [533, 443], [494, 504], [486, 577], [496, 654], [508, 719], [513, 796], [512, 877], [501, 953], [464, 1018], [436, 1078], [465, 1145], [543, 1222], [581, 1302], [556, 1382], [496, 1463], [467, 1544], [493, 1625], [524, 1706], [512, 1776], [512, 1859]] },
  { topic: 't04', id: 'hokkaido', place: 'Hokkaidō', name: 'Hokkaidō', more: { story: 'frio' }, animal: 'oso', steps: ['Me gusta', 'Verbos y objeto', 'Dónde se hace', 'Frecuencia'],
    spot: [165, 1590], road: [[512, 100], [550, 143], [599, 216], [572, 285], [490, 355], [448, 426], [473, 502], [525, 576], [528, 652], [518, 725], [512, 799], [511, 876], [506, 947], [517, 1012], [570, 1077], [578, 1152], [517, 1233], [438, 1310], [424, 1387], [481, 1467], [569, 1543], [588, 1622], [548, 1702], [505, 1772], [512, 1859]] },
  { topic: 't05', id: 'nagano', place: 'Matsumoto, en Nagano', name: 'Nagano', more: { mission: 'onsen' }, animal: 'rana', steps: ['Hay y está', 'Posiciones', 'Adjetivos'],
    spot: [165, 1590], road: [[512, 100], [515, 143], [560, 219], [592, 291], [572, 364], [500, 433], [440, 495], [440, 557], [487, 629], [512, 709], [512, 787], [512, 866], [511, 943], [507, 1014], [460, 1076], [426, 1145], [460, 1225], [538, 1299], [573, 1367], [549, 1442], [487, 1519], [456, 1598], [479, 1676], [519, 1752], [517, 1812], [512, 1859]] },
  { topic: 't06', id: 'shirakawa', place: 'Shirakawa-gō, en Hida', name: 'Shirakawa-gō', more: { mission: 'taue' }, animal: 'vaca', steps: ['La hora', 'Ayer, hoy y no', 'De… a…', 'Días y fechas'],
    spot: [180, 1590], road: [[512, 100], [519, 143], [588, 221], [624, 299], [598, 369], [518, 428], [456, 490], [449, 561], [479, 638], [507, 715], [512, 792], [517, 869], [557, 945], [596, 1010], [587, 1077], [531, 1151], [456, 1223], [433, 1298], [466, 1377], [542, 1455], [582, 1528], [578, 1602], [532, 1680], [508, 1752], [508, 1812], [512, 1859]] },
  { topic: 't07', id: 'kioto', place: 'Kioto', name: 'Kioto', more: { mission: 'inari' }, animal: 'zorro', steps: ['Aficiones', 'Invitar', 'Ir a hacer algo', 'Eventos'],
    spot: [165, 1590], road: [[512, 100], [585, 146], [603, 238], [556, 320], [468, 388], [429, 460], [449, 530], [501, 600], [523, 661], [516, 729], [512, 811], [520, 889], [574, 974], [604, 1063], [557, 1136], [455, 1190], [416, 1267], [446, 1352], [538, 1441], [596, 1519], [596, 1606], [549, 1673], [515, 1739], [506, 1800], [512, 1859]] },
  { topic: 't08', id: 'kumano', place: 'Kumano', name: 'Kumano', more: { mission: 'tengu' }, animal: 'cuervo', steps: ['Ir, venir, volver', 'Transporte', 'Situar edificios', 'Dar razones'],
    spot: [165, 1590], road: [[512, 100], [458, 148], [450, 220], [501, 292], [556, 369], [564, 436], [532, 499], [512, 570], [514, 654], [502, 718], [548, 795], [593, 869], [577, 934], [490, 978], [420, 1021], [427, 1095], [535, 1268], [587, 1375], [533, 1433], [448, 1504], [447, 1586], [503, 1685], [519, 1772], [512, 1859]] },
  { topic: 't09', id: 'osaka', place: 'Osaka', name: 'Osaka', more: { mission: 'yatai' }, animal: 'pulpo', steps: ['Precios', 'Contadores', 'Querer y pedir', 'Dar y recibir'],
    spot: [165, 1590], road: [[512, 100], [518, 144], [574, 227], [608, 302], [592, 373], [545, 438], [487, 496], [472, 560], [486, 632], [502, 711], [512, 795], [510, 879], [511, 956], [545, 1029], [580, 1101], [571, 1176], [503, 1249], [433, 1320], [427, 1403], [485, 1488], [554, 1567], [573, 1650], [559, 1729], [547, 1790], [512, 1859]] },
  { topic: 't10', id: 'miyajima', place: 'Miyajima, en Hiroshima', name: 'Miyajima', more: { mission: 'miyajima' }, animal: 'ciervo', steps: ['Cómo fue', 'Comparar', 'Lo que quiero', 'Conectores'],
    spot: [165, 1590], road: [[512, 100], [537, 143], [598, 224], [592, 301], [520, 367], [466, 434], [468, 505], [513, 583], [522, 659], [514, 726], [512, 802], [510, 875], [463, 939], [418, 1005], [454, 1079], [547, 1156], [571, 1233], [520, 1304], [447, 1378], [454, 1457], [538, 1541], [572, 1612], [526, 1685], [513, 1752], [512, 1812], [512, 1859]] },
  { topic: 't11', id: 'matsuyama', place: 'Matsuyama, en Shikoku', name: 'Matsuyama', more: { mission: 'tanuki' }, animal: 'tanuki', steps: ['Forma て', 'Pedir, estar…', 'Permisos', 'Una tras otra'],
    spot: [165, 1590], road: [[512, 100], [594, 144], [617, 220], [582, 291], [498, 363], [441, 427], [452, 495], [502, 565], [512, 636], [512, 721], [512, 805], [525, 882], [587, 956], [609, 1030], [554, 1101], [441, 1155], [402, 1224], [431, 1312], [522, 1398], [568, 1465], [561, 1537], [513, 1623], [490, 1705], [496, 1768], [524, 1828], [512, 1859]] },
  { topic: 't12', id: 'aso', place: 'El monte Aso, en Kumamoto', name: 'Aso', more: { mission: 'yabusame' }, animal: 'caballo', steps: ['No hagas, debes', 'Poder hacer', 'Antes de'],
    spot: [165, 1590], road: [[512, 100], [592, 145], [633, 221], [604, 289], [524, 354], [453, 416], [455, 489], [496, 559], [511, 630], [514, 717], [491, 791], [507, 863], [568, 943], [596, 1021], [572, 1099], [486, 1184], [430, 1266], [450, 1344], [540, 1416], [598, 1498], [595, 1580], [548, 1656], [519, 1740], [511, 1802], [512, 1859]] },
  { topic: 't13', id: 'okinawa', place: 'Okinawa, el reino de Ryūkyū', name: 'Okinawa', more: { mission: 'urashima' }, animal: 'tortuga', steps: ['Alguna vez', 'Cosas variadas', 'Volverse', 'Estilo informal'],
    spot: [165, 1590], road: [[512, 100], [534, 144], [601, 229], [605, 301], [556, 365], [474, 424], [446, 490], [454, 560], [496, 646], [512, 718], [512, 800], [512, 881], [552, 958], [595, 1029], [595, 1094], [542, 1172], [444, 1242], [405, 1309], [420, 1392], [499, 1469], [561, 1553], [564, 1627], [527, 1702], [520, 1768], [514, 1828], [512, 1859]] },
]

/** Temas de la misión de un sitio que ya está en la ruta, aunque no sean la actividad de su zona */
const ALSO: Record<string, string> = { gion: 'Kioto', yokai: 'Kioto', torinoichi: 'Edo' }
/** De qué zona de la ruta es un tema de la misión semanal, si es de alguna */
export const zoneOfTheme = (id: string) => ZONES.find(({ more }) => 'mission' in more && more.mission === id)?.name ?? ALSO[id]
