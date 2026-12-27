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
  /** Alto del mapa. Lo escribe scripts/ruta.py */
  tall: number
  /** Nombre corto de cada subtema de gramática, en orden */
  steps: string[]
}

/** Ancho de los mapas; el alto de cada uno, `tall`, depende de cuántas cartas lleva */
export const WIDE = 1024
/** Lo que se pisan dos mapas seguidos: el río es del de arriba y por debajo de su orilla asoma el siguiente */
export const OVER = 200
/** Alto que ocupa una zona en el camino */
export const stepOf = (z: Zone) => z.tall - OVER
/** Entre qué alturas del mapa van los puntos: por arriba está el rótulo y por abajo, en el puente, el test */
export const FROM = 495
export const toOf = (z: Zone) => z.tall - 159

export const ZONES: Zone[] = [
  { topic: 't01', id: 'edo', place: 'Edo, la vieja Tokio', name: 'Edo', more: { mission: 'maneki' }, animal: 'gato', steps: ['Soy, no soy…', 'También y de', 'Países y oficios', 'Saludos'],
    tall: 2181, spot: [165, 1320], road: [[512, 100], [512, 157], [503, 214], [484, 271], [460, 328], [435, 385], [418, 442], [413, 499], [433, 556], [481, 613], [541, 670], [589, 727], [611, 784], [600, 841], [564, 898], [517, 955], [476, 1012], [454, 1069], [460, 1126], [492, 1183], [538, 1240], [582, 1297], [608, 1354], [606, 1411], [571, 1468], [515, 1525], [458, 1582], [420, 1639], [415, 1696], [443, 1753], [517, 1810], [522, 1867], [503, 1924], [498, 1981], [512, 2038]] },
  { topic: 't02', id: 'nikko', place: 'Nikkō', name: 'Nikkō', more: { mission: 'jinja' }, animal: 'mono', steps: ['Esto, eso, aquello', 'Aquí, ahí, allí', '¿De quién es?'],
    tall: 1887, spot: [165, 1160], road: [[512, 100], [512, 157], [519, 214], [535, 271], [556, 328], [576, 385], [591, 442], [595, 499], [579, 556], [541, 613], [493, 670], [454, 727], [437, 784], [449, 841], [488, 898], [540, 955], [586, 1012], [610, 1069], [602, 1126], [562, 1183], [505, 1240], [450, 1297], [417, 1354], [418, 1411], [451, 1468], [531, 1525], [521, 1582], [494, 1639], [512, 1696], [513, 1753]] },
  { topic: 't03', id: 'akita', place: 'Akita', name: 'Akita', more: { mission: 'namahage' }, animal: 'perro', steps: ['Mi familia', 'Contar personas', 'Dónde vivo'],
    tall: 1887, spot: [165, 1320], road: [[512, 100], [512, 157], [503, 214], [484, 271], [460, 328], [435, 385], [418, 442], [413, 499], [433, 556], [481, 613], [540, 670], [589, 727], [611, 784], [597, 841], [555, 898], [499, 955], [449, 1012], [422, 1069], [430, 1126], [468, 1183], [523, 1240], [576, 1297], [607, 1354], [606, 1411], [574, 1468], [498, 1525], [505, 1582], [524, 1639], [516, 1696], [505, 1753]] },
  { topic: 't04', id: 'hokkaido', place: 'Hokkaidō', name: 'Hokkaidō', more: { story: 'frio' }, animal: 'oso', steps: ['Me gusta', 'Verbos y objeto', 'Dónde se hace', 'Frecuencia'],
    tall: 2181, spot: [165, 1440], road: [[512, 100], [512, 157], [503, 214], [484, 271], [460, 328], [435, 385], [418, 442], [413, 499], [432, 556], [479, 613], [535, 670], [582, 727], [603, 784], [590, 841], [549, 898], [495, 955], [447, 1012], [422, 1069], [430, 1126], [468, 1183], [524, 1240], [576, 1297], [607, 1354], [606, 1411], [571, 1468], [515, 1525], [458, 1582], [420, 1639], [417, 1696], [459, 1753], [554, 1810], [575, 1867], [543, 1924], [511, 1981], [501, 2038]] },
  { topic: 't05', id: 'nagano', place: 'Matsumoto, en Nagano', name: 'Nagano', more: { mission: 'onsen' }, animal: 'rana', steps: ['Hay y está', 'Posiciones', 'Adjetivos'],
    tall: 1887, spot: [165, 1320], road: [[512, 100], [512, 157], [504, 214], [487, 271], [464, 328], [441, 385], [426, 442], [421, 499], [440, 556], [487, 613], [543, 670], [590, 727], [611, 784], [597, 841], [553, 898], [494, 955], [442, 1012], [415, 1069], [422, 1126], [460, 1183], [515, 1240], [568, 1297], [599, 1354], [596, 1411], [554, 1468], [474, 1525], [466, 1582], [501, 1639], [520, 1696], [516, 1753]] },
  { topic: 't06', id: 'shirakawa', place: 'Shirakawa-gō, en Hida', name: 'Shirakawa-gō', more: { mission: 'taue' }, animal: 'vaca', steps: ['La hora', 'Ayer, hoy y no', 'De… a…', 'Días y fechas'],
    tall: 2181, spot: [185, 1320], road: [[512, 100], [512, 157], [503, 214], [484, 271], [460, 328], [435, 385], [418, 442], [413, 499], [433, 556], [481, 613], [541, 670], [589, 727], [611, 784], [597, 841], [552, 898], [494, 955], [442, 1012], [415, 1069], [422, 1126], [462, 1183], [520, 1240], [575, 1297], [607, 1354], [606, 1411], [571, 1468], [515, 1525], [458, 1582], [420, 1639], [416, 1696], [450, 1753], [536, 1810], [547, 1867], [517, 1924], [508, 1981], [508, 2038]] },
  { topic: 't07', id: 'kioto', place: 'Kioto', name: 'Kioto', more: { mission: 'inari' }, animal: 'zorro', steps: ['Aficiones', 'Invitar', 'Ir a hacer algo', 'Eventos'],
    tall: 2181, spot: [165, 1690], road: [[512, 100], [512, 157], [519, 214], [535, 271], [556, 328], [576, 385], [591, 442], [595, 499], [579, 556], [540, 613], [493, 670], [454, 727], [437, 784], [449, 841], [488, 898], [540, 955], [586, 1012], [610, 1069], [602, 1126], [562, 1183], [504, 1240], [449, 1297], [417, 1354], [418, 1411], [452, 1468], [505, 1525], [560, 1582], [596, 1639], [602, 1696], [588, 1753], [583, 1810], [569, 1867], [528, 1924], [499, 1981], [512, 2038]] },
  { topic: 't08', id: 'kumano', place: 'Kumano', name: 'Kumano', more: { mission: 'tengu' }, animal: 'cuervo', steps: ['Ir, venir, volver', 'Transporte', 'Situar edificios', 'Dar razones'],
    tall: 2181, spot: [165, 1320], road: [[512, 100], [512, 157], [505, 214], [491, 271], [472, 328], [454, 385], [441, 442], [437, 499], [453, 556], [492, 613], [539, 670], [578, 727], [595, 784], [583, 841], [546, 898], [497, 955], [453, 1012], [430, 1069], [438, 1126], [474, 1183], [527, 1240], [578, 1297], [608, 1354], [606, 1411], [571, 1468], [515, 1525], [458, 1582], [420, 1639], [415, 1696], [439, 1753], [474, 1810], [497, 1867], [509, 1924], [516, 1981], [517, 2038]] },
  { topic: 't09', id: 'osaka', place: 'Osaka', name: 'Osaka', more: { mission: 'yatai' }, animal: 'pulpo', steps: ['Precios', 'Contadores', 'Querer y pedir', 'Dar y recibir'],
    tall: 2181, spot: [165, 1320], road: [[512, 100], [512, 157], [505, 214], [489, 271], [468, 328], [448, 385], [433, 442], [429, 499], [448, 556], [492, 613], [546, 670], [591, 727], [611, 784], [600, 841], [564, 898], [517, 955], [476, 1012], [454, 1069], [460, 1126], [492, 1183], [538, 1240], [582, 1297], [608, 1354], [606, 1411], [571, 1468], [515, 1525], [458, 1582], [420, 1639], [417, 1696], [460, 1753], [547, 1810], [573, 1867], [562, 1924], [553, 1981], [542, 2038]] },
  { topic: 't10', id: 'miyajima', place: 'Miyajima, en Hiroshima', name: 'Miyajima', more: { mission: 'miyajima' }, animal: 'ciervo', steps: ['Cómo fue', 'Comparar', 'Lo que quiero', 'Conectores'],
    tall: 2181, spot: [165, 1620], road: [[512, 100], [512, 157], [521, 214], [540, 271], [564, 328], [589, 385], [606, 442], [611, 499], [592, 556], [545, 613], [489, 670], [442, 727], [421, 784], [433, 841], [472, 898], [524, 955], [570, 1012], [594, 1069], [586, 1126], [550, 1183], [497, 1240], [446, 1297], [416, 1354], [418, 1411], [453, 1468], [509, 1525], [566, 1582], [604, 1639], [609, 1696], [589, 1753], [565, 1810], [550, 1867], [510, 1924], [515, 1981], [512, 2038]] },
  { topic: 't11', id: 'matsuyama', place: 'Matsuyama, en Shikoku', name: 'Matsuyama', more: { mission: 'tanuki' }, animal: 'tanuki', steps: ['Forma て', 'Pedir, estar…', 'Permisos', 'Una tras otra'],
    tall: 2181, spot: [165, 1320], road: [[512, 100], [512, 157], [503, 214], [484, 271], [460, 328], [435, 385], [418, 442], [413, 499], [433, 556], [481, 613], [541, 670], [589, 727], [611, 784], [597, 841], [555, 898], [498, 955], [448, 1012], [422, 1069], [430, 1126], [468, 1183], [524, 1240], [576, 1297], [607, 1354], [606, 1411], [571, 1468], [515, 1525], [458, 1582], [420, 1639], [415, 1696], [437, 1753], [495, 1810], [499, 1867], [490, 1924], [490, 1981], [525, 2038]] },
  { topic: 't12', id: 'aso', place: 'El monte Aso, en Kumamoto', name: 'Aso', more: { mission: 'yabusame' }, animal: 'caballo', steps: ['No hagas, debes', 'Poder hacer', 'Antes de'],
    tall: 1887, spot: [165, 1200], road: [[512, 100], [512, 157], [519, 214], [533, 271], [552, 328], [570, 385], [583, 442], [587, 499], [569, 556], [527, 613], [475, 670], [432, 727], [413, 784], [427, 841], [471, 898], [530, 955], [582, 1012], [609, 1069], [602, 1126], [564, 1183], [509, 1240], [456, 1297], [425, 1354], [427, 1411], [468, 1468], [562, 1525], [553, 1582], [526, 1639], [509, 1696], [517, 1753]] },
  { topic: 't13', id: 'okinawa', place: 'Okinawa, el reino de Ryūkyū', name: 'Okinawa', more: { mission: 'urashima' }, animal: 'tortuga', steps: ['Alguna vez', 'Cosas variadas', 'Volverse', 'Estilo informal'],
    tall: 2181, spot: [165, 1620], road: [[512, 100], [512, 157], [517, 214], [529, 271], [543, 328], [558, 385], [568, 442], [571, 499], [555, 556], [516, 613], [469, 670], [430, 727], [413, 784], [427, 841], [469, 898], [526, 955], [576, 1012], [602, 1069], [594, 1126], [558, 1183], [505, 1240], [454, 1297], [424, 1354], [426, 1411], [460, 1468], [513, 1525], [568, 1582], [604, 1639], [610, 1696], [590, 1753], [565, 1810], [549, 1867], [526, 1924], [518, 1981], [521, 2038]] },
]

/** Temas de la misión de un sitio que ya está en la ruta, aunque no sean la actividad de su zona */
const ALSO: Record<string, string> = { gion: 'Kioto', yokai: 'Kioto', torinoichi: 'Edo' }
/** De qué zona de la ruta es un tema de la misión semanal, si es de alguna */
export const zoneOfTheme = (id: string) => ZONES.find(({ more }) => 'mission' in more && more.mission === id)?.name ?? ALSO[id]
