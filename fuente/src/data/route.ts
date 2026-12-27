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
    tall: 2232, spot: [165, 1340], road: [[512, 100], [512, 157], [503, 214], [484, 271], [460, 328], [435, 385], [418, 442], [413, 499], [432, 556], [477, 613], [535, 670], [584, 727], [610, 784], [604, 841], [574, 898], [530, 955], [487, 1012], [458, 1069], [455, 1126], [477, 1183], [517, 1240], [563, 1297], [598, 1354], [611, 1411], [594, 1468], [550, 1525], [493, 1582], [442, 1639], [415, 1696], [420, 1753], [451, 1810], [522, 1867], [519, 1924], [499, 1981], [501, 2038], [512, 2095]] },
  { topic: 't02', id: 'nikko', place: 'Nikkō', name: 'Nikkō', more: { mission: 'jinja' }, animal: 'mono', steps: ['Esto, eso, aquello', 'Aquí, ahí, allí', '¿De quién es?'],
    tall: 1926, spot: [165, 1190], road: [[512, 100], [512, 157], [519, 214], [535, 271], [556, 328], [576, 385], [591, 442], [595, 499], [580, 556], [544, 613], [498, 670], [458, 727], [438, 784], [445, 841], [478, 898], [526, 955], [574, 1012], [605, 1069], [609, 1126], [581, 1183], [530, 1240], [473, 1297], [429, 1354], [413, 1411], [429, 1468], [479, 1525], [537, 1582], [510, 1639], [484, 1696], [517, 1753], [512, 1810]] },
  { topic: 't03', id: 'akita', place: 'Akita', name: 'Akita', more: { mission: 'namahage' }, animal: 'perro', steps: ['Mi familia', 'Contar personas', 'Dónde vivo'],
    tall: 1926, spot: [165, 1340], road: [[512, 100], [512, 157], [503, 214], [484, 271], [460, 328], [435, 385], [418, 442], [413, 499], [432, 556], [478, 613], [535, 670], [584, 727], [610, 784], [603, 841], [567, 898], [514, 955], [461, 1012], [427, 1069], [423, 1126], [450, 1183], [499, 1240], [554, 1297], [596, 1354], [611, 1411], [595, 1468], [547, 1525], [492, 1582], [515, 1639], [525, 1696], [508, 1753], [509, 1810]] },
  { topic: 't04', id: 'hokkaido', place: 'Hokkaidō', name: 'Hokkaidō', more: { story: 'frio' }, animal: 'oso', steps: ['Me gusta', 'Verbos y objeto', 'Dónde se hace', 'Frecuencia'],
    tall: 2232, spot: [165, 1470], road: [[512, 100], [512, 157], [503, 214], [484, 271], [460, 328], [435, 385], [418, 442], [413, 499], [431, 556], [475, 613], [530, 670], [577, 727], [602, 784], [595, 841], [561, 898], [510, 955], [460, 1012], [427, 1069], [423, 1126], [450, 1183], [498, 1240], [553, 1297], [595, 1354], [611, 1411], [594, 1468], [550, 1525], [493, 1582], [442, 1639], [415, 1696], [424, 1753], [471, 1810], [563, 1867], [570, 1924], [539, 1981], [508, 2038], [501, 2095]] },
  { topic: 't05', id: 'nagano', place: 'Matsumoto, en Nagano', name: 'Nagano', more: { mission: 'onsen' }, animal: 'rana', steps: ['Hay y está', 'Posiciones', 'Adjetivos'],
    tall: 1926, spot: [165, 1340], road: [[512, 100], [512, 157], [504, 214], [487, 271], [464, 328], [441, 385], [426, 442], [421, 499], [439, 556], [483, 613], [538, 670], [585, 727], [610, 784], [602, 841], [565, 898], [510, 955], [455, 1012], [420, 1069], [415, 1126], [442, 1183], [491, 1240], [546, 1297], [588, 1354], [603, 1411], [582, 1468], [526, 1525], [462, 1582], [476, 1639], [512, 1696], [519, 1753], [514, 1810]] },
  { topic: 't06', id: 'shirakawa', place: 'Shirakawa-gō, en Hida', name: 'Shirakawa-gō', more: { mission: 'taue' }, animal: 'vaca', steps: ['La hora', 'Ayer, hoy y no', 'De… a…', 'Días y fechas'],
    tall: 2232, spot: [185, 1340], road: [[512, 100], [512, 157], [503, 214], [484, 271], [460, 328], [435, 385], [418, 442], [413, 499], [432, 556], [477, 613], [535, 670], [584, 727], [610, 784], [602, 841], [565, 898], [510, 955], [455, 1012], [420, 1069], [415, 1126], [443, 1183], [494, 1240], [551, 1297], [595, 1354], [611, 1411], [594, 1468], [550, 1525], [493, 1582], [442, 1639], [415, 1696], [421, 1753], [460, 1810], [543, 1867], [542, 1924], [515, 1981], [508, 2038], [508, 2095]] },
  { topic: 't07', id: 'kioto', place: 'Kioto', name: 'Kioto', more: { mission: 'inari' }, animal: 'zorro', steps: ['Aficiones', 'Invitar', 'Ir a hacer algo', 'Eventos'],
    tall: 2232, spot: [165, 1720], road: [[512, 100], [512, 157], [519, 214], [535, 271], [556, 328], [576, 385], [591, 442], [595, 499], [580, 556], [544, 613], [498, 670], [458, 727], [438, 784], [444, 841], [477, 898], [526, 955], [574, 1012], [605, 1069], [609, 1126], [581, 1183], [530, 1240], [473, 1297], [429, 1354], [413, 1411], [429, 1468], [472, 1525], [526, 1582], [575, 1639], [601, 1696], [600, 1753], [584, 1810], [582, 1867], [563, 1924], [525, 1981], [495, 2038], [514, 2095]] },
  { topic: 't08', id: 'kumano', place: 'Kumano', name: 'Kumano', more: { mission: 'tengu' }, animal: 'cuervo', steps: ['Ir, venir, volver', 'Transporte', 'Situar edificios', 'Dar razones'],
    tall: 2232, spot: [165, 1340], road: [[512, 100], [512, 157], [505, 214], [491, 271], [472, 328], [454, 385], [441, 442], [437, 499], [452, 556], [488, 613], [534, 670], [574, 727], [594, 784], [588, 841], [556, 898], [510, 955], [464, 1012], [435, 1069], [431, 1126], [456, 1183], [503, 1240], [556, 1297], [596, 1354], [611, 1411], [594, 1468], [550, 1525], [493, 1582], [442, 1639], [415, 1696], [419, 1753], [447, 1810], [480, 1867], [500, 1924], [510, 1981], [518, 2038], [517, 2095]] },
  { topic: 't09', id: 'osaka', place: 'Osaka', name: 'Osaka', more: { mission: 'yatai' }, animal: 'pulpo', steps: ['Precios', 'Contadores', 'Querer y pedir', 'Dar y recibir'],
    tall: 2232, spot: [165, 1650], road: [[512, 100], [512, 157], [519, 214], [535, 271], [556, 328], [576, 385], [591, 442], [595, 499], [578, 556], [536, 613], [483, 670], [438, 727], [414, 784], [422, 841], [459, 898], [514, 955], [569, 1012], [604, 1069], [609, 1126], [581, 1183], [530, 1240], [473, 1297], [429, 1354], [413, 1411], [428, 1468], [467, 1525], [517, 1582], [561, 1639], [585, 1696], [587, 1753], [581, 1810], [573, 1867], [572, 1924], [561, 1981], [552, 2038], [541, 2095]] },
  { topic: 't10', id: 'miyajima', place: 'Miyajima, en Hiroshima', name: 'Miyajima', more: { mission: 'miyajima' }, animal: 'ciervo', steps: ['Cómo fue', 'Comparar', 'Lo que quiero', 'Conectores'],
    tall: 2232, spot: [165, 1650], road: [[512, 100], [512, 157], [520, 214], [537, 271], [560, 328], [583, 385], [598, 442], [603, 499], [586, 556], [544, 613], [491, 670], [446, 727], [422, 784], [428, 841], [460, 898], [506, 955], [552, 1012], [581, 1069], [585, 1126], [561, 1183], [516, 1240], [466, 1297], [427, 1354], [413, 1411], [430, 1468], [474, 1525], [531, 1582], [582, 1639], [609, 1696], [606, 1753], [582, 1810], [564, 1867], [544, 1924], [507, 1981], [515, 2038], [512, 2095]] },
  { topic: 't11', id: 'matsuyama', place: 'Matsuyama, en Shikoku', name: 'Matsuyama', more: { mission: 'tanuki' }, animal: 'tanuki', steps: ['Forma て', 'Pedir, estar…', 'Permisos', 'Una tras otra'],
    tall: 2232, spot: [165, 1340], road: [[512, 100], [512, 157], [503, 214], [484, 271], [460, 328], [435, 385], [418, 442], [413, 499], [432, 556], [477, 613], [535, 670], [584, 727], [610, 784], [603, 841], [567, 898], [514, 955], [462, 1012], [428, 1069], [423, 1126], [450, 1183], [498, 1240], [553, 1297], [595, 1354], [611, 1411], [594, 1468], [550, 1525], [493, 1582], [442, 1639], [415, 1696], [418, 1753], [444, 1810], [498, 1867], [497, 1924], [490, 1981], [494, 2038], [525, 2095]] },
  { topic: 't12', id: 'aso', place: 'El monte Aso, en Kumamoto', name: 'Aso', more: { mission: 'yabusame' }, animal: 'caballo', steps: ['No hagas, debes', 'Poder hacer', 'Antes de'],
    tall: 1926, spot: [165, 1220], road: [[512, 100], [512, 157], [519, 214], [533, 271], [552, 328], [570, 385], [583, 442], [587, 499], [570, 556], [530, 613], [480, 670], [436, 727], [414, 784], [422, 841], [459, 898], [514, 955], [569, 1012], [604, 1069], [609, 1126], [582, 1183], [533, 1240], [478, 1297], [436, 1354], [421, 1411], [441, 1468], [500, 1525], [569, 1582], [541, 1639], [522, 1696], [507, 1753], [514, 1810]] },
  { topic: 't13', id: 'okinawa', place: 'Okinawa, el reino de Ryūkyū', name: 'Okinawa', more: { mission: 'urashima' }, animal: 'tortuga', steps: ['Alguna vez', 'Cosas variadas', 'Volverse', 'Estilo informal'],
    tall: 2232, spot: [165, 1650], road: [[512, 100], [512, 157], [517, 214], [529, 271], [543, 328], [558, 385], [568, 442], [571, 499], [556, 556], [520, 613], [474, 670], [434, 727], [414, 784], [421, 841], [457, 898], [510, 955], [562, 1012], [596, 1069], [601, 1126], [576, 1183], [529, 1240], [476, 1297], [436, 1354], [421, 1411], [437, 1468], [480, 1525], [534, 1582], [583, 1639], [609, 1696], [606, 1753], [584, 1810], [563, 1867], [545, 1924], [525, 1981], [520, 2038], [517, 2095]] },
]

/** Temas de la misión de un sitio que ya está en la ruta, aunque no sean la actividad de su zona */
const ALSO: Record<string, string> = { gion: 'Kioto', yokai: 'Kioto', torinoichi: 'Edo' }
/** De qué zona de la ruta es un tema de la misión semanal, si es de alguna */
export const zoneOfTheme = (id: string) => ZONES.find(({ more }) => 'mission' in more && more.mission === id)?.name ?? ALSO[id]
