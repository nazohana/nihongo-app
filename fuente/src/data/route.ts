/**
 * La ruta del N5: cada tema es una zona del Japón feudal, inspirada en un sitio real, con su animal.
 * Mapas en public/ruta (scripts/ruta.py): uno por zona, con un río abajo, por el que se entra. Se recorren de abajo arriba: la siguiente va encima.
 */
export type Point = [number, number]
/** La estación de cada zona, por los colores de su mapa: decide qué le pasa a su torii (components/ToriiArt.tsx) */
export type Season = 'primavera' | 'verano' | 'otono' | 'invierno'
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
  season: Season
  /** Esa actividad: un tema de la misión semanal (content/cultura.txt) o, si no hay ninguno de la zona, una historieta o una canción */
  more: { mission: string } | { story: string } | { song: string }
  /** Dónde está el animal en el mapa de la zona */
  spot: Point
  /** Dónde está su torii, a cualquier lado del camino. Los dos sitios están puestos a mano: ni ellos ni su pergamino tapan casas, castillos ni pagodas */
  torii: Point
  /** Centro del camino en su mapa, de río a río, de arriba abajo, aunque se recorre al revés. Lo escribe scripts/ruta.py */
  road: Point[]
  /** Alto del mapa. Lo escribe scripts/ruta.py */
  tall: number
  /** Nombre corto de cada subtema de gramática, en orden */
  steps: string[]
}

/** Ancho de los mapas; el alto de cada uno, `tall`, depende de cuántas cartas lleva */
export const WIDE = 1024
/** Lo que se pisan dos mapas seguidos: el río es del de arriba y por debajo de su orilla asoma el de la zona anterior */
export const OVER = 200
/** Alto que ocupa una zona en el camino */
export const stepOf = (z: Zone) => z.tall - OVER
/** La Ruta va de abajo arriba: a esta altura de su mapa, en el puente del río de abajo, está el test final de la zona anterior… */
export const fromOf = (z: Zone) => z.tall - 159
/** …y a esta, en el puente del mapa de encima, el suyo */
export const TO = OVER - 159
/** Lo que hay del test de la zona anterior al omamori, si se entra por uno. Como GATE en scripts/ruta.py, que deja sitio para él en el mapa */
export const GIFT_GAP = 367
export const giftOf = (z: Zone) => fromOf(z) - GIFT_GAP
/** Lo que se quita por debajo a la primera zona: acaba en la orilla de su río, y detrás asoma el dibujo de abajo del todo (views/Route.tsx) */
export const FLOOR = 60
/** Lo que asoma, arriba del todo, de la zona que viene: su río, con el último test, y un poco más */
export const crestOf = (gift: boolean) => 159 + 330 + (gift ? GIFT_GAP : 0)

export const ZONES: Zone[] = [
  // Las rutas 1 y 2: los dos alfabetos (data/kanaRoute.ts), un mapa cada uno
  { topic: 'k01', id: 'uji', place: 'Uji, junto a Kioto', name: 'Uji', more: { song: 'usagi' }, animal: 'conejo', season: 'primavera', steps: ['De あ a こ', 'De さ a と', 'De な a ほ', 'De ま a ん', 'が, ば, ぱ…', 'きゃ, しゅ…'],
    tall: 2346, spot: [165, 1490], torii: [859, 760], road: [[512, 100], [511, 157], [491, 214], [453, 271], [420, 328], [415, 385], [443, 442], [493, 499], [550, 556], [591, 613], [603, 670], [580, 727], [532, 784], [476, 841], [430, 898], [413, 955], [429, 1012], [472, 1069], [526, 1126], [572, 1183], [594, 1240], [584, 1297], [545, 1354], [491, 1411], [442, 1468], [415, 1525], [421, 1582], [458, 1639], [515, 1696], [571, 1753], [606, 1810], [607, 1867], [578, 1924], [519, 1981], [512, 2038], [515, 2095], [511, 2152], [505, 2209]] },
  { topic: 'k02', id: 'nagasaki', place: 'Nagasaki', name: 'Nagasaki', more: { song: 'chocho' }, animal: 'elefante', season: 'verano', steps: ['De ア a コ', 'De サ a ト', 'De ナ a ホ', 'De マ a ン', 'ガ, バ, パ…', 'キャ, ファ…'],
    tall: 2346, spot: [165, 1490], torii: [859, 760], road: [[512, 100], [513, 157], [533, 214], [571, 271], [604, 328], [609, 385], [581, 442], [531, 499], [474, 556], [433, 613], [421, 670], [444, 727], [492, 784], [548, 841], [594, 898], [611, 955], [595, 1012], [552, 1069], [498, 1126], [452, 1183], [430, 1240], [438, 1297], [472, 1354], [519, 1411], [562, 1468], [585, 1525], [581, 1582], [549, 1639], [501, 1696], [454, 1753], [425, 1810], [424, 1867], [449, 1924], [500, 1981], [504, 2038], [503, 2095], [502, 2152], [518, 2209]] },
  { topic: 't01', id: 'edo', place: 'Edo, la vieja Tokio', name: 'Edo', more: { mission: 'maneki' }, animal: 'gato', season: 'primavera', steps: ['Soy, no soy…', 'También y de', 'Países y oficios', 'Saludos'],
    tall: 2052, spot: [165, 1515], torii: [859, 760], road: [[512, 100], [513, 157], [533, 214], [571, 271], [604, 328], [609, 385], [580, 442], [527, 499], [469, 556], [426, 613], [414, 670], [437, 727], [486, 784], [546, 841], [593, 898], [611, 955], [594, 1012], [548, 1069], [489, 1126], [438, 1183], [414, 1240], [423, 1297], [458, 1354], [507, 1411], [552, 1468], [577, 1525], [575, 1582], [554, 1639], [543, 1696], [518, 1753], [493, 1810], [506, 1867], [512, 1924]] },
  { topic: 't02', id: 'nikko', place: 'Nikkō', name: 'Nikkō', more: { mission: 'jinja' }, animal: 'mono', season: 'otono', steps: ['Esto, eso, aquello', 'Aquí, ahí, allí', '¿De quién es?'],
    tall: 1758, spot: [155, 1165], torii: [859, 625], road: [[512, 100], [513, 157], [529, 214], [562, 271], [589, 328], [594, 385], [571, 442], [528, 499], [482, 556], [447, 613], [437, 670], [457, 727], [501, 784], [553, 841], [595, 898], [611, 955], [595, 1012], [551, 1069], [494, 1126], [445, 1183], [422, 1240], [432, 1297], [478, 1354], [548, 1411], [515, 1468], [485, 1525], [517, 1582], [513, 1639]] },
  { topic: 't03', id: 'akita', place: 'Akita', name: 'Akita', more: { mission: 'namahage' }, animal: 'perro', season: 'otono', steps: ['Mi familia', 'Contar personas', 'Dónde vivo'],
    tall: 2043, spot: [165, 1530], torii: [859, 730], road: [[512, 100], [513, 157], [533, 214], [571, 271], [604, 328], [609, 385], [580, 442], [527, 499], [469, 556], [426, 613], [414, 670], [436, 727], [486, 784], [545, 841], [592, 898], [611, 955], [594, 1012], [548, 1069], [489, 1126], [438, 1183], [414, 1240], [420, 1297], [445, 1354], [477, 1411], [503, 1468], [512, 1525], [512, 1582], [509, 1639], [495, 1696], [516, 1753], [525, 1810], [509, 1867], [508, 1924]] },
  { topic: 't04', id: 'hokkaido', place: 'Hokkaidō', name: 'Hokkaidō', more: { story: 'frio' }, animal: 'oso', season: 'invierno', steps: ['Me gusta', 'Verbos y objeto', 'Dónde se hace', 'Frecuencia'],
    tall: 2052, spot: [152, 1335], torii: [865, 1300], road: [[512, 100], [511, 157], [493, 214], [458, 271], [428, 328], [423, 385], [450, 442], [501, 499], [558, 556], [599, 613], [611, 670], [588, 727], [541, 784], [484, 841], [439, 898], [421, 955], [437, 1012], [482, 1069], [538, 1126], [587, 1183], [610, 1240], [599, 1297], [557, 1354], [499, 1411], [445, 1468], [416, 1525], [424, 1582], [480, 1639], [573, 1696], [571, 1753], [536, 1810], [505, 1867], [503, 1924]] },
  { topic: 't05', id: 'nagano', place: 'Matsumoto, en Nagano', name: 'Nagano', more: { mission: 'onsen' }, animal: 'rana', season: 'primavera', steps: ['Hay y está', 'Posiciones', 'Adjetivos'],
    tall: 2043, spot: [165, 838], torii: [859, 1250], road: [[512, 100], [513, 157], [533, 214], [571, 271], [604, 328], [609, 385], [579, 442], [524, 499], [463, 556], [418, 613], [406, 670], [428, 727], [478, 784], [537, 841], [584, 898], [603, 955], [587, 1012], [543, 1069], [486, 1126], [437, 1183], [414, 1240], [420, 1297], [445, 1354], [477, 1411], [503, 1468], [512, 1525], [505, 1582], [489, 1639], [462, 1696], [478, 1753], [511, 1810], [520, 1867], [514, 1924]] },
  { topic: 't06', id: 'shirakawa', place: 'Shirakawa-gō, en Hida', name: 'Shirakawa-gō', more: { mission: 'taue' }, animal: 'vaca', season: 'primavera', steps: ['La hora', 'Ayer, hoy y no', 'De… a…', 'Días y fechas'],
    tall: 2052, spot: [185, 1210], torii: [165, 680], road: [[512, 100], [511, 157], [491, 214], [453, 271], [420, 328], [415, 385], [442, 442], [493, 499], [550, 556], [591, 613], [603, 670], [580, 727], [533, 784], [476, 841], [431, 898], [413, 955], [430, 1012], [476, 1069], [535, 1126], [586, 1183], [610, 1240], [599, 1297], [557, 1354], [499, 1411], [445, 1468], [416, 1525], [422, 1582], [468, 1639], [556, 1696], [542, 1753], [513, 1810], [508, 1867], [509, 1924]] },
  { topic: 't07', id: 'kioto', place: 'Kioto', name: 'Kioto', more: { mission: 'inari' }, animal: 'zorro', season: 'otono', steps: ['Aficiones', 'Invitar', 'Ir a hacer algo', 'Eventos'],
    tall: 2337, spot: [165, 1490], torii: [868, 1410], road: [[512, 100], [513, 157], [531, 214], [566, 271], [596, 328], [601, 385], [575, 442], [526, 499], [472, 556], [433, 613], [421, 670], [444, 727], [491, 784], [548, 841], [593, 898], [611, 955], [595, 1012], [553, 1069], [498, 1126], [452, 1183], [430, 1240], [439, 1297], [474, 1354], [523, 1411], [568, 1468], [593, 1525], [592, 1582], [573, 1639], [545, 1696], [522, 1753], [512, 1810], [518, 1867], [533, 1924], [577, 1981], [554, 2038], [521, 2095], [496, 2152], [514, 2209]] },
  { topic: 't08', id: 'kumano', place: 'Kumano', name: 'Kumano', more: { mission: 'tengu' }, animal: 'cuervo', season: 'verano', steps: ['Ir, venir, volver', 'Transporte', 'Situar edificios', 'Dar razones'],
    tall: 2052, spot: [165, 1190], torii: [876, 1198], road: [[512, 100], [511, 157], [498, 214], [472, 271], [450, 328], [447, 385], [472, 442], [519, 499], [570, 556], [608, 613], [619, 670], [600, 727], [560, 784], [513, 841], [475, 898], [461, 955], [475, 1012], [512, 1069], [559, 1126], [599, 1183], [619, 1240], [607, 1297], [563, 1354], [502, 1411], [447, 1468], [416, 1525], [419, 1582], [447, 1639], [472, 1696], [498, 1753], [511, 1810], [519, 1867], [516, 1924]] },
  { topic: 't09', id: 'osaka', place: 'Osaka', name: 'Osaka', more: { mission: 'yatai' }, animal: 'pulpo', season: 'otono', steps: ['Precios', 'Contadores', 'Querer y pedir', 'Dar y recibir'],
    tall: 2337, spot: [165, 1490], torii: [165, 940], road: [[512, 100], [513, 157], [531, 214], [566, 271], [596, 328], [601, 385], [574, 442], [523, 499], [466, 556], [425, 613], [414, 670], [437, 727], [486, 784], [546, 841], [593, 898], [611, 955], [596, 1012], [555, 1069], [503, 1126], [459, 1183], [438, 1240], [447, 1297], [484, 1354], [536, 1411], [583, 1468], [609, 1525], [607, 1582], [584, 1639], [552, 1696], [524, 1753], [513, 1810], [520, 1867], [541, 1924], [569, 1981], [570, 2038], [560, 2095], [550, 2152], [536, 2209]] },
  { topic: 't10', id: 'miyajima', place: 'Miyajima, en Hiroshima', name: 'Miyajima', more: { mission: 'miyajima' }, animal: 'ciervo', season: 'verano', steps: ['Cómo fue', 'Comparar', 'Lo que quiero', 'Conectores'],
    tall: 2052, spot: [165, 1490], torii: [859, 725], road: [[512, 100], [513, 157], [533, 214], [571, 271], [604, 328], [609, 385], [582, 442], [531, 499], [474, 556], [433, 613], [421, 670], [441, 727], [483, 784], [532, 841], [572, 898], [587, 955], [572, 1012], [531, 1069], [479, 1126], [435, 1183], [414, 1240], [425, 1297], [467, 1354], [525, 1411], [579, 1468], [608, 1525], [606, 1582], [581, 1639], [566, 1696], [543, 1753], [504, 1810], [514, 1867], [512, 1924]] },
  { topic: 't11', id: 'matsuyama', place: 'Matsuyama, en Shikoku', name: 'Matsuyama', more: { mission: 'tanuki' }, animal: 'tanuki', season: 'verano', steps: ['Forma て', 'Pedir, estar…', 'Permisos', 'Una tras otra'],
    tall: 2337, spot: [165, 1820], torii: [859, 800], road: [[512, 100], [511, 157], [490, 214], [448, 271], [413, 328], [407, 385], [434, 442], [485, 499], [542, 556], [583, 613], [595, 670], [574, 727], [530, 784], [478, 841], [437, 898], [421, 955], [437, 1012], [482, 1069], [538, 1126], [587, 1183], [610, 1240], [599, 1297], [557, 1354], [499, 1411], [445, 1468], [416, 1525], [417, 1582], [440, 1639], [472, 1696], [500, 1753], [512, 1810], [509, 1867], [504, 1924], [505, 1981], [495, 2038], [490, 2095], [499, 2152], [523, 2209]] },
  { topic: 't12', id: 'aso', place: 'El monte Aso, en Kumamoto', name: 'Aso', more: { mission: 'yabusame' }, animal: 'caballo', season: 'verano', steps: ['No hagas, debes', 'Poder hacer', 'Antes de'],
    tall: 1758, spot: [165, 985], torii: [859, 548], road: [[512, 100], [513, 157], [526, 214], [552, 271], [574, 328], [578, 385], [555, 442], [512, 499], [466, 556], [431, 613], [421, 670], [442, 727], [488, 784], [542, 841], [586, 898], [603, 955], [588, 1012], [545, 1069], [491, 1126], [444, 1183], [422, 1240], [436, 1297], [495, 1354], [580, 1411], [549, 1468], [523, 1525], [506, 1582], [515, 1639]] },
  { topic: 't13', id: 'okinawa', place: 'Okinawa, el reino de Ryūkyū', name: 'Okinawa', more: { mission: 'urashima' }, animal: 'tortuga', season: 'verano', steps: ['Alguna vez', 'Cosas variadas', 'Volverse', 'Estilo informal'],
    tall: 2337, spot: [165, 1283], torii: [859, 925], road: [[512, 100], [511, 157], [491, 214], [453, 271], [420, 328], [415, 385], [440, 442], [487, 499], [538, 556], [576, 613], [587, 670], [568, 727], [528, 784], [481, 841], [443, 898], [429, 955], [443, 1012], [482, 1069], [532, 1126], [574, 1183], [595, 1240], [585, 1297], [548, 1354], [496, 1411], [449, 1468], [423, 1525], [425, 1582], [445, 1639], [475, 1696], [501, 1753], [512, 1810], [516, 1867], [526, 1924], [554, 1981], [539, 2038], [523, 2095], [522, 2152], [514, 2209]] },
]

/** Temas de la misión de un sitio que ya está en la ruta, aunque no sean la actividad de su zona */
const ALSO: Record<string, string> = { gion: 'Kioto', yokai: 'Kioto', torinoichi: 'Edo' }
/** De qué zona de la ruta es un tema de la misión semanal, si es de alguna */
export const zoneOfTheme = (id: string) => ZONES.find(({ more }) => 'mission' in more && more.mission === id)?.name ?? ALSO[id]
